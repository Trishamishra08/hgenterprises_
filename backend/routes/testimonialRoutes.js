const express = require('express');
const Testimonial = require('../models/Testimonial');
const Settings = require('../models/Settings');
const crudRouter = require('../utils/crudRouter');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// Example entries so the admin page is not empty. They start hidden: they are not real customers.
const SAMPLES = [
    { name: 'Akanksha Khanna', department: 'jewellery', text: 'I was looking for a ring that was simple yet elegant. The team at HG Enterprises helped me find the perfect design — and the proposal moment was absolutely magical.' },
    { name: 'Priya Mehta', department: 'jewellery', text: 'From bridal sets to daily wear, every piece feels thoughtfully crafted. The quality and finishing truly match what you see on the website.' },
    { name: 'Rahul Sharma', department: 'jewellery', text: 'Bought matching bands for our anniversary. Smooth checkout, timely delivery, and the gold purity certificate gave us complete peace of mind.' },
    { name: 'Sneha Reddy', department: 'jewellery', text: 'The silver pendant I gifted my sister was beautifully packed and looked even better in person. HG Enterprises is now my go-to for gifting.' },
    { name: 'Ananya Iyer', department: 'jewellery', text: 'Love how easy it is to browse collections online and book a video call for custom sizing. Felt personal, not like a typical online purchase.' },
    { name: 'Vikram Patel', department: 'jewellery', text: 'Heritage-inspired designs with modern polish — exactly what we wanted for our family celebration. Exceptional craftsmanship throughout.' },
];

// Runs once ever: the flag is claimed atomically, so deleted samples never come back
async function addSamplesOnce() {
    const claimed = await Settings.findOneAndUpdate(
        { testimonialSamplesAdded: { $ne: true } },
        { $set: { testimonialSamplesAdded: true } },
    );
    if (!claimed) return;
    await Testimonial.insertMany(SAMPLES.map((s, i) => ({ ...s, order: i + 1, isSample: true, isActive: false })));
}

const router = express.Router();

router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res, next) => {
    try {
        await addSamplesOnce();
    } catch (err) {
        console.error('[TESTIMONIALS] could not add samples:', err.message);
    }
    next(); // the shared list route below answers
});

// GET /api/testimonials (public, active only)  ·  admin: /admin/all, POST, PUT /:id, DELETE /:id
router.use(crudRouter(Testimonial, { sort: { order: 1, createdAt: -1 } }));

module.exports = router;
