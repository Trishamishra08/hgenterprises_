import api from './api';

const EMBEDDED_IMAGE = /data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/gi;

const toFile = (dataUrl, index) => {
    const [head, base64] = dataUrl.split(',');
    const type = head.slice(5, head.indexOf(';')).toLowerCase();
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return new File([bytes], `editor-image-${index + 1}.${type.split('/')[1]}`, { type });
};

/**
 * The rich-text editor keeps pasted / inserted images inside the text itself, which makes
 * the save too large after a few photos. Uploads each one and swaps in its link.
 */
export const uploadEmbeddedImages = async (html = '') => {
    const text = String(html || '');
    const images = [...new Set(text.match(EMBEDDED_IMAGE) || [])];
    const links = new Map();
    for (const [i, image] of images.entries()) {
        try {
            const body = new FormData();
            body.append('file', toFile(image, i));
            const { data } = await api.post('/upload/file', body, { headers: { 'Content-Type': 'multipart/form-data' } });
            links.set(image, data.url);
        } catch (error) {
            const reason = error.response?.data?.message || 'please try again';
            throw new Error(`Image ${i + 1} of ${images.length} could not be uploaded: ${reason}`, { cause: error });
        }
    }
    return links.size ? text.replace(EMBEDDED_IMAGE, (image) => links.get(image)) : text;
};

/** Message to show the admin when saving fails. */
export const saveErrorMessage = (error, fallback) =>
    error.response?.data?.message || (error.cause ? error.message : fallback);
