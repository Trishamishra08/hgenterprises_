const mongoose = require('mongoose');

const GALLERY_CATEGORIES = ['customers-clients', 'factory-manufacturing', 'exhibitions-events', 'management-team'];

const galleryItemSchema = new mongoose.Schema({
    title: { type: String, trim: true, default: '' },
    category: { type: String, enum: GALLERY_CATEGORIES, required: true },
    image: { type: String, required: true },
    date: { type: Date },
    details: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('GalleryItem', galleryItemSchema);
module.exports.GALLERY_CATEGORIES = GALLERY_CATEGORIES;
