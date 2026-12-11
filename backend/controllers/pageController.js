const Page = require('../models/Page');

exports.getPage = async (req, res) => {
    try {
        const page = await Page.findOne({ id: req.params.pageId });
        if (!page) {
            return res.status(404).json({ message: 'Page not found' });
        }
        res.status(200).json(page);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching page', error: error.message });
    }
};

exports.updatePage = async (req, res) => {
    try {
        const title = String(req.body.title || '').trim();
        const content = String(req.body.content || '');
        if (!title) return res.status(400).json({ message: 'Page title is required' });
        if (!content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() && !/<(img|iframe|video)/i.test(content)) {
            return res.status(400).json({ message: 'Page content cannot be empty' });
        }
        const page = await Page.findOneAndUpdate(
            { id: req.params.pageId },
            { title, content, lastUpdatedBy: req.user?._id },
            { new: true, upsert: true }
        );
        res.status(200).json(page);
    } catch (error) {
        res.status(500).json({ message: 'Error updating page', error: error.message });
    }
};

// Admin: every saved page (no content) so the Policies & Pages screen can show status / last edit
exports.listPages = async (req, res) => {
    try {
        const pages = await Page.find({}, 'id title updatedAt lastUpdatedBy')
            .populate('lastUpdatedBy', 'name email')
            .sort({ updatedAt: -1 });
        res.status(200).json(pages);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching pages', error: error.message });
    }
};

// Admin: remove the saved version so the website goes back to its built-in text
exports.resetPage = async (req, res) => {
    try {
        await Page.deleteOne({ id: req.params.pageId });
        res.status(200).json({ message: 'Page reset to default content' });
    } catch (error) {
        res.status(500).json({ message: 'Error resetting page', error: error.message });
    }
};
