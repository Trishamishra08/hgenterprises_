const Inquiry = require('../models/Inquiry');
const Product = require('../models/Product');
const Settings = require('../models/Settings');
const User = require('../models/User');
const { sendMail, escapeHtml } = require('../utils/mailer');

const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const endOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; };

const OPEN = { $nin: ['Closed'] };

/** Filters used by the admin dashboard tabs. */
function filterFor(view) {
    const today = new Date();
    switch (view) {
        case 'new': return { status: 'New' };
        case 'interested': return { status: 'Interested' };
        case 'not-interested': return { status: 'Not Interested' };
        case 'closed': return { status: 'Closed' };
        // Overdue: follow-up date already passed
        case 'due': return { status: OPEN, nextFollowUpDate: { $lt: startOfDay(today) } };
        case 'today': return { status: OPEN, nextFollowUpDate: { $gte: startOfDay(today), $lte: endOfDay(today) } };
        case 'upcoming': return { status: OPEN, nextFollowUpDate: { $gt: endOfDay(today) } };
        default: return {};
    }
}

async function notifyAdmins(req, inquiry) {
    try {
        const admins = await User.find({ role: 'admin', isBlocked: { $ne: true } });
        await Promise.all(admins.map((admin) => {
            admin.notifications.unshift({
                title: `New ${inquiry.type === 'General' ? '' : `${inquiry.type} `}inquiry`,
                message: `${inquiry.name}${inquiry.productName ? ` asked about ${inquiry.productName}` : ' sent an inquiry'}.`,
                type: 'inquiry',
                link: `/admin/inquiries?id=${inquiry._id}`,
                read: false,
                createdAt: new Date(),
            });
            if (admin.notifications.length > 50) admin.notifications = admin.notifications.slice(0, 50);
            return admin.save();
        }));
        const io = req.app.get('io');
        if (io) io.to('admins').emit('inquiry:new', { id: inquiry._id, name: inquiry.name, type: inquiry.type });
    } catch (err) {
        console.error('[INQUIRY] admin notify failed:', err.message);
    }
}

async function sendAutoReply(inquiry) {
    if (!inquiry.email) return false;
    const settings = await Settings.findOne().lean();
    const body = settings?.inquiryAutoReply
        || 'Thank you for contacting HG Enterprises. We have received your inquiry and our team will get back to you within 24 hours.';
    const whatsapp = settings?.whatsappNumber || '';
    const about = inquiry.productName ? `Product: ${inquiry.productName}\n` : '';
    const text = `Dear ${inquiry.name},\n\n${body}\n\n${about}Your message: ${inquiry.message || '-'}\n\n${whatsapp ? `WhatsApp us: ${whatsapp}\n` : ''}Team HG Enterprises`;
    const html = `
        <div style="font-family:Georgia,serif;color:#222;max-width:560px">
            <h2 style="color:#8B4356;font-weight:normal">HG Enterprises</h2>
            <p>Dear ${escapeHtml(inquiry.name)},</p>
            <p>${escapeHtml(body)}</p>
            ${inquiry.productName ? `<p><b>Product:</b> ${escapeHtml(inquiry.productName)}</p>` : ''}
            <p style="background:#FDF5F6;padding:12px;border-left:3px solid #8B4356"><b>Your message:</b><br>${escapeHtml(inquiry.message || '-')}</p>
            ${whatsapp ? `<p>WhatsApp us: <b>${escapeHtml(whatsapp)}</b></p>` : ''}
            <p>Team HG Enterprises</p>
        </div>`;
    return sendMail({ to: inquiry.email, subject: 'We received your inquiry – HG Enterprises', text, html });
}

// POST /api/inquiries (public)
exports.createInquiry = async (req, res) => {
    try {
        const b = req.body || {};
        const name = String(b.name || '').trim();
        const email = String(b.email || '').trim();
        const phone = String(b.phone || '').replace(/[^\d+]/g, '');
        if (!name) return res.status(400).json({ message: 'Please enter your name' });
        if (!email && !phone) return res.status(400).json({ message: 'Please enter your email or mobile number' });
        if (email && !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email' });

        let productName = '';
        let department = ['jewellery', 'machines', 'tools'].includes(b.department) ? b.department : '';
        let product;
        if (b.product) {
            product = await Product.findById(b.product).select('name department').lean().catch(() => null);
            if (product) {
                productName = product.name;
                department = department || product.department || '';
            }
        }

        const inquiry = await Inquiry.create({
            name,
            email,
            phone,
            gender: ['Male', 'Female', 'Other'].includes(b.gender) ? b.gender : '',
            city: b.city || '',
            subject: b.subject || '',
            message: b.message || '',
            suggestion: b.suggestion || '',
            type: ['General', 'Product', 'Customised Design', 'Bulk / Dealer', 'Service'].includes(b.type) ? b.type : (product ? 'Product' : 'General'),
            department,
            product: product?._id,
            productName,
            customisation: b.customisation || '',
            source: b.source || 'website',
            userId: req.user?.id,
        });

        // Respond first; the auto reply and admin alert must not slow the customer down
        res.status(201).json({ message: 'Inquiry received', id: inquiry._id });

        notifyAdmins(req, inquiry);
        sendAutoReply(inquiry).then((sent) => {
            if (sent) Inquiry.updateOne({ _id: inquiry._id }, { autoReplySent: true }).catch(() => {});
        });
    } catch (error) {
        res.status(500).json({ message: 'Could not submit inquiry', error: error.message });
    }
};

// GET /api/inquiries/admin?view=&q=&department=&type=
exports.listInquiries = async (req, res) => {
    try {
        const { view = 'all', q, department, type } = req.query;
        const filter = filterFor(view);
        if (department) filter.department = department;
        if (type) filter.type = type;
        if (q) {
            const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { productName: rx }, { message: rx }];
        }
        const sort = ['due', 'today', 'upcoming'].includes(view) ? { nextFollowUpDate: 1 } : { createdAt: -1 };
        const items = await Inquiry.find(filter).sort(sort).limit(500).lean();

        // Counts for every tab, so the dashboard filters can show badges
        const views = ['all', 'new', 'interested', 'not-interested', 'due', 'today', 'upcoming', 'closed'];
        const countsArr = await Promise.all(views.map((v) => Inquiry.countDocuments(filterFor(v))));
        const counts = Object.fromEntries(views.map((v, i) => [v, countsArr[i]]));

        res.json({ items, counts });
    } catch (error) {
        res.status(500).json({ message: 'Could not load inquiries', error: error.message });
    }
};

exports.getInquiry = async (req, res) => {
    try {
        const inquiry = await Inquiry.findById(req.params.id).populate('product', 'name image images price department').lean();
        if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
        res.json(inquiry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// POST /api/inquiries/admin/:id/follow-ups  — "Save follow up"
exports.addFollowUp = async (req, res) => {
    try {
        const inquiry = await Inquiry.findById(req.params.id);
        if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
        const { note = '', interest = '', reason = '', nextFollowUpDate, channel = 'Call' } = req.body || {};
        if (!note.trim() && !interest && !nextFollowUpDate) {
            return res.status(400).json({ message: 'Add notes, interest status or a next follow-up date' });
        }
        const admin = await User.findById(req.user.id).select('name').lean();
        const next = nextFollowUpDate ? new Date(nextFollowUpDate) : undefined;

        inquiry.followUps.push({ note: note.trim(), interest, reason: interest === 'Not Interested' ? reason : '', nextFollowUpDate: next, channel, by: admin?.name || 'Admin' });
        if (interest) inquiry.status = interest;
        if (interest === 'Not Interested') inquiry.reason = reason || inquiry.reason;
        if (interest === 'Interested') inquiry.reason = '';
        inquiry.nextFollowUpDate = next || (interest === 'Not Interested' ? undefined : inquiry.nextFollowUpDate);
        if (inquiry.status === 'Closed') { inquiry.status = interest || 'Interested'; inquiry.closedAt = undefined; }
        await inquiry.save();
        res.json(inquiry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PATCH /api/inquiries/admin/:id  — status / close / reopen / next date
exports.updateInquiry = async (req, res) => {
    try {
        const inquiry = await Inquiry.findById(req.params.id);
        if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
        const { status, nextFollowUpDate, closeNote, reason } = req.body || {};
        if (status) {
            inquiry.status = status;
            if (status === 'Closed') {
                inquiry.closedAt = new Date();
                inquiry.closeNote = closeNote || inquiry.closeNote;
                inquiry.nextFollowUpDate = undefined;
            } else {
                inquiry.closedAt = undefined;
            }
        }
        if (reason !== undefined) inquiry.reason = reason;
        if (nextFollowUpDate !== undefined) inquiry.nextFollowUpDate = nextFollowUpDate ? new Date(nextFollowUpDate) : undefined;
        await inquiry.save();
        res.json(inquiry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteInquiry = async (req, res) => {
    try {
        const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
        if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
        res.json({ message: 'Deleted' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
