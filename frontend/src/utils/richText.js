/**
 * Prepare admin-authored rich text (Quill HTML) for display.
 * Text pasted from Word/PDF arrives full of non-breaking spaces, which stop
 * lines from wrapping and push paragraphs past their container.
 */
export const cleanRichHtml = (html = '') =>
    String(html || '')
        .replace(/&nbsp;/g, ' ')
        .replace(/\u00a0/g, ' ');

/** True when the HTML has visible text or media (Quill leaves "<p><br></p>" when empty). */
export const hasRichContent = (html = '') =>
    /<(img|iframe|video)\b/i.test(html || '') ||
    String(html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;|\s/g, '').length > 0;
