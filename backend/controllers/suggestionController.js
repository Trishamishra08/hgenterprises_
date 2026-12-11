const Suggestion = require('../models/Suggestion');

exports.addSuggestion = async (req, res) => {
    try {
        const { name, email, message, userId, phone, source } = req.body;

        if (!name || !message || (!email && source !== 'welcome-popup')) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const suggestion = await Suggestion.create({
            name,
            email,
            message,
            phone: phone || '',
            source: source === 'welcome-popup' ? 'welcome-popup' : 'suggestion',
            userId: userId || null
        });

        res.status(201).json({ message: 'Suggestion submitted successfully!', suggestion });
    } catch (error) {
        console.error('[ADD SUGGESTION ERROR]', error);
        res.status(500).json({ message: 'Failed to submit suggestion', error: error.message });
    }
};

exports.getSuggestions = async (req, res) => {
    try {
        const suggestions = await Suggestion.find().sort({ createdAt: -1 });
        res.status(200).json(suggestions);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch suggestions', error: error.message });
    }
};

exports.updateSuggestionStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const suggestion = await Suggestion.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!suggestion) return res.status(404).json({ message: 'Suggestion not found' });
        res.status(200).json({ message: 'Status updated', suggestion });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update suggestion', error: error.message });
    }
};

exports.deleteSuggestion = async (req, res) => {
    try {
        const suggestion = await Suggestion.findByIdAndDelete(req.params.id);
        if (!suggestion) return res.status(404).json({ message: 'Suggestion not found' });
        res.status(200).json({ message: 'Suggestion deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete suggestion', error: error.message });
    }
};

// Public Suggestions Board: only what the admin has published, newest first
exports.getPublishedSuggestions = async (req, res) => {
    try {
        const items = await Suggestion.find({ isPublished: true })
            .select('name message adminReply createdAt')
            .sort({ createdAt: -1 })
            .limit(60)
            .lean();
        // First name only on the public board
        res.json(items.map((s) => ({ ...s, name: String(s.name || '').trim().split(/\s+/)[0] || 'Customer' })));
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch suggestions', error: error.message });
    }
};

// Feedback moderation: publish/unpublish and reply
exports.moderateSuggestion = async (req, res) => {
    try {
        const patch = {};
        if (typeof req.body.isPublished === 'boolean') patch.isPublished = req.body.isPublished;
        if (typeof req.body.adminReply === 'string') patch.adminReply = req.body.adminReply.trim();
        const suggestion = await Suggestion.findByIdAndUpdate(req.params.id, patch, { new: true });
        if (!suggestion) return res.status(404).json({ message: 'Suggestion not found' });
        res.json({ message: 'Updated', suggestion });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update suggestion', error: error.message });
    }
};
