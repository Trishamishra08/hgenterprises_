const mongoose = require('mongoose');

// Marketing / "New design + offer" banners: the image carousel on the home, shop and product pages.
// Admin can add jewellery, machine and tool banners; the website falls back to built-in offers when none exist.
const marketingBannerSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },          // used as the image alt text
    image: { type: String, required: true },
    link: { type: String, trim: true, default: '' },              // where a click goes, e.g. /shop?department=machines
    department: { type: String, enum: ['all', 'jewellery', 'machines', 'tools'], default: 'all' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('MarketingBanner', marketingBannerSchema);
