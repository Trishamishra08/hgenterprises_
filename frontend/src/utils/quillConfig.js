// Shared rich-text editor setup for admin screens.
// Text colour + highlighter (background) let admins mark important lines.

const BRAND_COLORS = [
    '#000000', '#3F3F46', '#71717A', '#FFFFFF',
    '#8B4356', '#D39A9F', '#B8860B', '#D4AF37',
    '#DC2626', '#EA580C', '#16A34A', '#2563EB', '#7C3AED',
];

const HIGHLIGHT_COLORS = [
    false, '#FEF08A', '#FDE68A', '#BBF7D0', '#BFDBFE', '#FBCFE8', '#FED7AA', '#E9D5FF',
];

export const buildQuillModules = ({ video = false, blockquote = true, indent = true, headers = [1, 2, 3, false] } = {}) => ({
    toolbar: [
        [{ header: headers }],
        ['bold', 'italic', 'underline', 'strike', ...(blockquote ? ['blockquote'] : [])],
        [{ color: BRAND_COLORS }, { background: HIGHLIGHT_COLORS }],
        [{ list: 'ordered' }, { list: 'bullet' }, ...(indent ? [{ indent: '-1' }, { indent: '+1' }] : [])],
        [{ align: [] }],
        ['link', 'image', ...(video ? ['video'] : [])],
        ['clean'],
    ],
});

export const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike', 'blockquote',
    'color', 'background',
    'list', 'indent', 'align',
    'link', 'image', 'video',
];
