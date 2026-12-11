const express = require('express');
const Newsletter = require('../models/Newsletter');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Footer "Enter email — Subscribe"
router.post('/', async (req, res) => {
    try {
        const email = String(req.body?.email || '').trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email' });
        await Newsletter.updateOne(
            { email },
            { $set: { isActive: true }, $setOnInsert: { email, source: req.body?.source || 'footer' } },
            { upsert: true },
        );
        res.status(201).json({ message: 'Subscribed! You will hear about new designs and offers first.' });
    } catch (error) {
        res.status(500).json({ message: 'Could not subscribe right now', error: error.message });
    }
});

router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res) => {
    res.json(await Newsletter.find().sort({ createdAt: -1 }).lean());
});

router.delete('/admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
    await Newsletter.findByIdAndDelete(req.params.id);
    res.json({ message: 'Removed' });
});

module.exports = router;
