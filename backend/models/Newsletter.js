const mongoose = require('mongoose');

// Email sign-ups from the footer "Subscribe" box
const newsletterSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    source: { type: String, default: 'footer' },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Newsletter', newsletterSchema);
