const mongoose = require('mongoose');

// Upcoming / past events. "Upcoming" or "past" is decided from the date, so nothing needs moving by hand.
const eventSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    endDate: { type: Date },
    location: { type: String, trim: true, default: '' },
    details: { type: String, default: '' },
    image: { type: String, default: '' },
    images: [{ type: String }],
    link: { type: String, trim: true, default: '' },     // registration / more info
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
