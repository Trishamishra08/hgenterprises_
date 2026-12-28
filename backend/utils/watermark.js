const sharp = require('sharp');
const path = require('path');

// The brand name as a ready-made transparent PNG, so it looks the same on every
// server whatever fonts are installed there.
const NAME_PATH = path.join(__dirname, '../assets/watermark_name.png');

/**
 * Stamps "HG ENTERPRISES" (name only, no logo) straight across the centre of an image.
 * @param {Buffer} imageBuffer - The original uploaded image buffer.
 * @returns {Promise<Buffer>} - The watermarked image buffer (or the original on failure).
 */
async function applyWatermark(imageBuffer) {
    try {
        const image = sharp(imageBuffer);
        const { width, height } = await image.metadata();
        // Sized from the shorter side so it fits portrait and landscape photos alike
        const name = await sharp(NAME_PATH)
            .resize({ width: Math.max(1, Math.round(Math.min(width, height) * 0.7)) })
            .toBuffer();
        return await image.composite([{ input: name, gravity: 'centre' }]).toBuffer();
    } catch (error) {
        console.error('Error applying watermark:', error);
        // Never break the upload pipeline: fall back to the original image
        return imageBuffer;
    }
}

module.exports = { applyWatermark };
