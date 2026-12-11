import React from 'react';
import { Facebook, Twitter, Instagram, Youtube, Linkedin, MessageCircle, Send, Globe } from 'lucide-react';

// lucide-react has no Pinterest mark, so it is drawn here (same props as a lucide icon)
const PINTEREST_PATH = 'M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z';

export const PinterestIcon = ({ className = 'w-4 h-4', size, ...props }) =>
    React.createElement(
        'svg',
        { viewBox: '0 0 24 24', fill: 'currentColor', className, width: size, height: size, 'aria-hidden': 'true', ...props },
        React.createElement('path', { d: PINTEREST_PATH }),
    );

// Add a platform here and it becomes selectable in Admin → Social Media and renders in the footer.
export const SOCIAL_PLATFORMS = {
    instagram: { label: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/yourpage' },
    facebook: { label: 'Facebook', icon: Facebook, placeholder: 'https://facebook.com/yourpage' },
    youtube: { label: 'YouTube', icon: Youtube, placeholder: 'https://youtube.com/@yourchannel' },
    pinterest: { label: 'Pinterest', icon: PinterestIcon, placeholder: 'https://pinterest.com/yourpage' },
    twitter: { label: 'X / Twitter', icon: Twitter, placeholder: 'https://x.com/yourhandle' },
    linkedin: { label: 'LinkedIn', icon: Linkedin, placeholder: 'https://linkedin.com/company/yourpage' },
    whatsapp: { label: 'WhatsApp', icon: MessageCircle, placeholder: 'https://wa.me/918779007979' },
    telegram: { label: 'Telegram', icon: Send, placeholder: 'https://t.me/yourchannel' },
    other: { label: 'Other', icon: Globe, placeholder: 'https://...' },
};
