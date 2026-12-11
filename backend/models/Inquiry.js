const mongoose = require('mongoose');

// One entry per conversation with the customer ("follow up update")
const followUpSchema = new mongoose.Schema({
    note: { type: String, trim: true, default: '' },          // what was discussed
    interest: { type: String, enum: ['Interested', 'Not Interested', ''], default: '' },
    reason: { type: String, enum: ['Price Issue', 'Product Issue', 'Other Issue', ''], default: '' },
    nextFollowUpDate: { type: Date },
    by: { type: String, default: '' },                         // admin name
    channel: { type: String, enum: ['Call', 'WhatsApp', 'Email', 'Visit', 'Other'], default: 'Call' },
}, { timestamps: true });

const inquirySchema = new mongoose.Schema({
    // Customer details
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''], default: '' },
    city: { type: String, trim: true, default: '' },

    // What they asked for
    subject: { type: String, trim: true, default: '' },
    message: { type: String, trim: true, default: '' },          // customer's requirement
    suggestion: { type: String, trim: true, default: '' },       // optional customer suggestion
    type: { type: String, enum: ['General', 'Product', 'Customised Design', 'Bulk / Dealer', 'Service'], default: 'General' },
    department: { type: String, enum: ['jewellery', 'machines', 'tools', ''], default: '' },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: { type: String, default: '' },
    customisation: { type: String, trim: true, default: '' },    // requested changes for a custom design
    source: { type: String, default: 'website' },                // contact-page, product-page, ...
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Follow-up tracking
    status: { type: String, enum: ['New', 'Interested', 'Not Interested', 'Closed'], default: 'New' },
    reason: { type: String, enum: ['Price Issue', 'Product Issue', 'Other Issue', ''], default: '' },
    nextFollowUpDate: { type: Date },
    followUps: [followUpSchema],
    closedAt: { type: Date },
    closeNote: { type: String, default: '' },
    autoReplySent: { type: Boolean, default: false },
}, { timestamps: true });

inquirySchema.index({ status: 1, nextFollowUpDate: 1 });
inquirySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
