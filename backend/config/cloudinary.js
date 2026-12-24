const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const cloudinary = require('cloudinary').v2;
const multer = require('multer');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Use memory storage so we can manipulate the image buffer using Sharp before uploading
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

/**
 * Uploads an image buffer directly to Cloudinary using a stream.
 * @param {Buffer} fileBuffer - The image buffer to upload.
 * @param {string} folder - The destination folder on Cloudinary.
 * @returns {Promise<object>} - The Cloudinary upload result object.
 */
const uploadToCloudinary = (fileBuffer, folder = 'HGEnterprises/products') => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: folder,
                allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
                transformation: [
                    { quality: 'auto:good', fetch_format: 'auto' } // Auto-optimize image delivery quality/format
                ]
            },
            (error, result) => {
                if (error) {
                    console.error("Cloudinary upload stream error:", error);
                    return reject(error);
                }
                resolve(result);
            }
        );
        uploadStream.end(fileBuffer);
    });
};

// Documents (catalogue PDFs, certificates) and plain gallery photos
const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const uploadDocument = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 }, // 25MB: catalogue books can be large
    fileFilter: (req, file, cb) => {
        if (DOC_TYPES.includes(file.mimetype)) return cb(null, true);
        cb(new Error('Only PDF, JPG, PNG or WEBP files are allowed'));
    },
});

/**
 * Uploads a PDF or image without watermark/background processing.
 * PDFs go up as "raw" files so they download as-is on every Cloudinary plan.
 */
const uploadFileToCloudinary = (fileBuffer, { folder = 'HGEnterprises/documents', isPdf = false, originalName = '' } = {}) => new Promise((resolve, reject) => {
    const baseName = originalName.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '_').slice(0, 60) || 'file';
    const options = isPdf
        ? { folder, resource_type: 'raw', public_id: `${baseName}_${Date.now()}.pdf` }
        : { folder, resource_type: 'image', transformation: [{ quality: 'auto:good', fetch_format: 'auto' }] };
    cloudinary.uploader.upload_stream(options, (error, result) => (error ? reject(error) : resolve(result))).end(fileBuffer);
});

/**
 * Signs a direct browser -> Cloudinary video upload, so large videos never pass
 * through this server (Nginx body limit, memory). The API secret stays here.
 */
const signVideoUpload = () => {
    const params = {
        allowed_formats: 'mp4,mov,webm',
        folder: 'HGEnterprises/videos',
        timestamp: Math.round(Date.now() / 1000),
    };
    const { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret } = cloudinary.config();
    return {
        uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
        fields: { ...params, api_key: apiKey, signature: cloudinary.utils.api_sign_request(params, apiSecret) },
    };
};

module.exports = { signVideoUpload, cloudinary, upload, uploadToCloudinary, uploadDocument, uploadFileToCloudinary };
