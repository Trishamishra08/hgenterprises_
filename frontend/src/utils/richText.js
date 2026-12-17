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

/**
 * Rich text (Quill HTML) as plain text for PDFs, WhatsApp messages etc.
 * Keeps paragraph / line breaks and list bullets, decodes entities like &nbsp; &amp; &rsquo;.
 */
export const htmlToPlainText = (html = '') => {
    const marked = String(html || '')
        .replace(/<\s*br\s*\/?>/gi, '\n')
        .replace(/<\s*li[^>]*>/gi, '\n• ')
        .replace(/<\/\s*(p|div|h[1-6]|li|ul|ol|tr|blockquote)\s*>/gi, '\n')
        .replace(/<[^>]*>/g, '');
    let text = marked;
    if (typeof document !== 'undefined') {
        const el = document.createElement('textarea');
        el.innerHTML = marked;
        text = el.value;
    } else {
        text = marked.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    }
    return text
        .replace(/\u00a0/g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/ *\n */g, '\n')
        .replace(/\n+• /g, '\n• ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
};
