const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },        // e.g. "Vashi – Inorbit Mall"
    address: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    state: { type: String, trim: true, default: '' },
    pincode: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    whatsapp: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    timings: { type: String, trim: true, default: '' },        // e.g. "10:30 AM – 9:30 PM"
    mapLink: { type: String, trim: true, default: '' },        // Google Maps link
    image: { type: String, default: '' },
    departments: [{ type: String, enum: ['jewellery', 'machines', 'tools'] }],
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

storeSchema.index({ pincode: 1 });
storeSchema.index({ city: 1 });

module.exports = mongoose.model('Store', storeSchema);
