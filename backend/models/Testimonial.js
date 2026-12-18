const mongoose = require('mongoose');

// Customer testimonials added by the admin (home page "Customer Testimonials").
// Approved product reviews are shown in the same section and stay in the Review collection.
const testimonialSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    department: { type: String, enum: ['', 'jewellery', 'machines', 'tools'], default: '' },
    order: { type: Number, default: 0 },
    isSample: { type: Boolean, default: false }, // example text, not a real customer
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Once the admin replaces the example with a customer's own words it is no longer a sample
testimonialSchema.pre('save', async function () {
    if (!this.isNew && this.isSample && this.isModified('name') && this.isModified('text')) this.isSample = false;
});

module.exports = mongoose.model('Testimonial', testimonialSchema);
