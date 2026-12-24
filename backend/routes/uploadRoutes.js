const express = require('express');
const router = express.Router();
const { upload, uploadToCloudinary, uploadDocument, uploadFileToCloudinary, signVideoUpload } = require('../config/cloudinary');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const { applyWatermark } = require('../utils/watermark');
const { prepareCatalogImage } = require('../utils/bgRemove');

router.post('/image', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const skipBg = req.query.removeBg === 'false';
        const catalogBuffer = skipBg
            ? req.file.buffer
            : await prepareCatalogImage(req.file.buffer);

        const watermarkedBuffer = await applyWatermark(catalogBuffer);
        const result = await uploadToCloudinary(watermarkedBuffer, 'HGEnterprises/products');

        res.json({ url: result.secure_url, imageUrl: result.secure_url });
    } catch (error) {
        console.error('Upload route image processing failed:', error);
        res.status(500).json({ message: error.message });
    }
});

// Product videos go straight from the admin's browser to Cloudinary using this short-lived signature
router.get('/video-signature', authMiddleware, adminMiddleware, (req, res) => {
    try {
        res.json(signVideoUpload());
    } catch (error) {
        console.error('Video signature failed:', error);
        res.status(500).json({ message: error.message });
    }
});

// Catalogue books, company documents, event & gallery photos: kept exactly as uploaded
router.post('/file', authMiddleware, adminMiddleware, (req, res) => {
    uploadDocument.single('file')(req, res, async (err) => {
        if (err) return res.status(400).json({ message: err.message });
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
        try {
            const isPdf = req.file.mimetype === 'application/pdf';
            const result = await uploadFileToCloudinary(req.file.buffer, {
                folder: isPdf ? 'HGEnterprises/documents' : 'HGEnterprises/gallery',
                isPdf,
                originalName: req.file.originalname,
            });
            res.json({ url: result.secure_url, fileType: isPdf ? 'pdf' : 'image', name: req.file.originalname });
        } catch (error) {
            console.error('File upload failed:', error);
            res.status(500).json({ message: error.message });
        }
    });
});

module.exports = router;
