const express = require('express');
const Testimonial = require('../models/Testimonial');
const Settings = require('../models/Settings');
const crudRouter = require('../utils/crudRouter');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// Example entries shown on the home page until the admin replaces, hides or deletes them.
const SAMPLES = [
    { name: 'Akanksha Khanna', department: 'jewellery', text: 'I was looking for a ring that was simple yet elegant. The team at HG Enterprises helped me find the perfect design — and the proposal moment was absolutely magical.' },
    { name: 'Priya Mehta', department: 'jewellery', text: 'From bridal sets to daily wear, every piece feels thoughtfully crafted. The quality and finishing truly match what you see on the website.' },
    { name: 'Rahul Sharma', department: 'jewellery', text: 'Bought matching bands for our anniversary. Smooth checkout, timely delivery, and the gold purity certificate gave us complete peace of mind.' },
    { name: 'Sneha Reddy', department: 'jewellery', text: 'The silver pendant I gifted my sister was beautifully packed and looked even better in person. HG Enterprises is now my go-to for gifting.' },
    { name: 'Ananya Iyer', department: 'jewellery', text: 'Love how easy it is to browse collections online and book a video call for custom sizing. Felt personal, not like a typical online purchase.' },
    { name: 'Vikram Patel', department: 'jewellery', text: 'Heritage-inspired designs with modern polish — exactly what we wanted for our family celebration. Exceptional craftsmanship throughout.' },
];

// Each step runs once ever (the flag is claimed atomically), so a sample the admin deletes or hides stays that way
let samplesReady = false;
async function ensureSamples() {
    if (samplesReady) return;
    const add = await Settings.findOneAndUpdate(
        { testimonialSamplesAdded: { $ne: true } },
        { $set: { testimonialSamplesAdded: true, testimonialSamplesShown: true } },
    );
    if (add) await Testimonial.insertMany(SAMPLES.map((x, i) => ({ ...x, order: i + 1, isSample: true, isActive: true })));
    // Samples created by the earlier version started hidden: switch them on once
    const show = await Settings.findOneAndUpdate(
        { testimonialSamplesShown: { $ne: true } },
        { $set: { testimonialSamplesShown: true } },
    );
    if (show) await Testimonial.updateMany({ isSample: true }, { $set: { isActive: true } });
    samplesReady = Boolean(await Settings.exists({ testimonialSamplesAdded: true, testimonialSamplesShown: true }));
}

const router = express.Router();

// Make sure the samples exist before either list (home page or admin) is read
const withSamples = async (req, res, next) => {
    try {
        await ensureSamples();
    } catch (err) {
        console.error('[TESTIMONIALS] could not prepare samples:', err.message);
    }
    next(); // the shared list routes below answer
};
router.get('/', withSamples);
router.get('/admin/all', withSamples);

// GET /api/testimonials (public, active only)  ·  admin: /admin/all, POST, PUT /:id, DELETE /:id
router.use(crudRouter(Testimonial, { sort: { order: 1, createdAt: -1 } }));

module.exports = router;
