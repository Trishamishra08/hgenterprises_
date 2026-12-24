import { getYouTubeId } from './youtube';

/** Every distinct photo of a product, main photo first. Older products only have image + hoverImage. */
export const getProductImages = (product) => {
    const gallery = (product?.images || []).filter(Boolean);
    const list = gallery.length ? gallery : [product?.image, product?.hoverImage].filter(Boolean);
    return [...new Set(list)];
};

const isCloudinaryVideo = (url) => /res\.cloudinary\.com\/.+\/video\/upload\//.test(url);

/** Turns a saved video link into something playable, or null when it is not a supported video. */
export const getProductVideo = (url) => {
    const src = String(url || '').trim();
    if (!src) return null;
    const youtubeId = getYouTubeId(src);
    if (youtubeId) {
        return {
            type: 'youtube',
            src: `https://www.youtube.com/embed/${youtubeId}?rel=0`,
            poster: `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`,
        };
    }
    if (isCloudinaryVideo(src)) {
        // Deliver as H.264 MP4 so iPhone .mov uploads also play in Chrome and on Android
        return {
            type: 'file',
            src: src.replace('/video/upload/', '/video/upload/f_mp4,vc_h264,q_auto/'),
            poster: src.replace('/video/upload/', '/video/upload/so_0,w_600/').replace(/\.[a-z0-9]+$/i, '.jpg'),
        };
    }
    if (/^https:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(src)) return { type: 'file', src, poster: '' };
    return null;
};

/** Photos uploaded through the admin already carry the HG watermark; stamping again doubles the logo. */
export const hasBuiltInWatermark = (url) => /\/HGEnterprises\/products\//.test(String(url || ''));
