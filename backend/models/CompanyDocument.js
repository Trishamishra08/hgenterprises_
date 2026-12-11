const mongoose = require('mongoose');

// Catalogue books and company documents share one model, split by group + section.
const SECTIONS = {
    catalogue: ['jewellery-collection', 'jewellery-machinery', 'tools-accessories'],
    company: ['certificates-documents', 'legal-compliance', 'brand-certifications'],
};

const companyDocumentSchema = new mongoose.Schema({
    group: { type: String, enum: Object.keys(SECTIONS), required: true },
    section: {
        type: String,
        required: true,
        validate: {
            validator(v) { return (SECTIONS[this.group] || []).includes(v); },
            message: 'Section does not belong to this group',
        },
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    fileUrl: { type: String, required: true },     // PDF or image
    fileType: { type: String, default: '' },       // pdf | image
    thumbnail: { type: String, default: '' },
    date: { type: Date },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('CompanyDocument', companyDocumentSchema);
module.exports.SECTIONS = SECTIONS;
