const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const LOGO_PATH = path.join(__dirname, '../assets/watermark_logo.png');
const BRAND_TEXT = 'HG ENTERPRISES';

/**
 * Applies the brand watermark as one centred lock-up: the logo, with the
 * brand name directly beneath it, both upright and sharing the same centre line.
 * Earlier versions rotated the text but not the logo, so the two never lined up.
 * @param {Buffer} imageBuffer - The original uploaded image buffer.
 * @returns {Promise<Buffer>} - The watermarked image buffer (or the original on failure).
 */
async function applyWatermark(imageBuffer) {
    try {
        const mainImage = sharp(imageBuffer);
        const { width = 800, height = 800 } = await mainImage.metadata();

        // Size the lock-up from the shorter side so it fits portrait and landscape images alike.
        const base = Math.min(width, height);
        const fontSize = Math.max(14, Math.round(base * 0.06));
        const letterSpacing = Math.round(fontSize * 0.18);
        const gap = Math.round(fontSize * 0.35);

        // Logo (optional): resized first, then its real size is read back from the resized buffer.
        let logo = null;
        if (fs.existsSync(LOGO_PATH)) {
            const targetWidth = Math.round(base * 0.32);
            const { data, info } = await sharp(LOGO_PATH)
                .resize({ width: targetWidth })
                .ensureAlpha()
                .raw()
                .toBuffer({ resolveWithObject: true });
            // 50% opacity: halve every alpha value
            for (let i = 3; i < data.length; i += 4) data[i] = Math.round(data[i] * 0.5);
            const png = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
            logo = { png, width: info.width, height: info.height };
        }

        const textHeight = Math.round(fontSize * 1.3);
        const blockHeight = (logo ? logo.height + gap : 0) + textHeight;
        const blockTop = Math.max(0, Math.round((height - blockHeight) / 2));

        const composites = [];
        if (logo) {
            composites.push({
                input: logo.png,
                top: blockTop,
                left: Math.max(0, Math.round((width - logo.width) / 2)),
            });
        }

        // Text spans the full width and is centred with text-anchor="middle", so it shares the logo's centre line.
        const textTop = blockTop + (logo ? logo.height + gap : 0);
        const svgText = `
            <svg width="${width}" height="${textHeight}" xmlns="http://www.w3.org/2000/svg">
                <style>
                    .t { font-size: ${fontSize}px; font-family: 'Cinzel', 'Playfair Display', 'Georgia', serif; font-weight: 900; letter-spacing: ${letterSpacing}px; }
                </style>
                <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" class="t" fill="#000000" fill-opacity="0.18" dx="2" dy="2">${BRAND_TEXT}</text>
                <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" class="t" fill="#D4AF37" fill-opacity="0.5">${BRAND_TEXT}</text>
            </svg>`;
        composites.push({ input: Buffer.from(svgText), top: Math.min(textTop, Math.max(0, height - textHeight)), left: 0 });

        return await mainImage.composite(composites).toBuffer();
    } catch (error) {
        console.error('Error applying watermark:', error);
        // Never break the upload pipeline: fall back to the original image
        return imageBuffer;
    }
}

module.exports = { applyWatermark };
