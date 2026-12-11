/**
 * Built-in text for the admin-editable pages (Admin → Policies & Pages).
 * The website shows this until the admin saves the page for the first time,
 * and the admin editor opens with exactly this text — so what admin edits is what customers see.
 *
 * `path` is the public URL of the page, `group` is how the admin list groups them.
 */
export const DEFAULT_PAGE_CONTENT = {
    'privacy-policy': {
        title: 'Privacy Policy',
        path: '/privacy',
        group: 'policy',
        sections: [
            { title: 'Data We Collect', content: 'We collect personal information such as name, email, phone number, and shipping address to process your orders and provide a personalized luxury experience.' },
            { title: 'Secure Payments', content: 'Your payment details are encrypted and processed by Razorpay. HG Enterprises does not store your credit card or bank credentials on our servers.' },
        ],
    },
    'terms-conditions': {
        title: 'Terms & Conditions',
        path: '/terms',
        group: 'policy',
        sections: [
            { title: '1. Acceptance of Terms', content: 'By accessing and using HG Enterprises, you agree to be bound by these Terms and Conditions. Our services are provided to you subject to your compliance with these terms.' },
            { title: '2. Product Information', content: 'We strive to display products as accurately as possible. However, due to the nature of jewelry (lighting, screen resolution), actual colors and sizes may vary slightly.' },
        ],
    },
    'return-refund-policy': {
        title: 'Return & Refund Policy',
        path: '/returns',
        group: 'policy',
        sections: [
            { title: '7-Day Window', content: 'We offer a seven-day return window for all standard products from the date of delivery.' },
            { title: 'Full Refund', content: 'Once approved, a full refund of the product value will be credited to your original payment method.' },
        ],
    },
    'shipping-policy': {
        title: 'Shipping Policy',
        path: '/shipping-policy',
        group: 'policy',
        sections: [
            { title: 'Pan India Delivery', content: 'We provide safe, express delivery across all India-based pincodes through our premium delivery partners.' },
            { title: 'Real-time Tracking', content: 'Once dispatched, you will receive a tracking link via SMS and Email to monitor your handcrafted pieces.' },
        ],
    },
    'cancellation-policy': {
        title: 'Cancellation Policy',
        path: '/cancellation-policy',
        group: 'policy',
        sections: [
            { title: 'Cancellation Window', content: 'Orders can be cancelled within 12 hours of placement. Since our pieces are handcrafted with precision.' },
            { title: 'Refund Process', content: 'Once a cancellation is approved, the refund will be initiated to your original payment method.' },
        ],
    },
    'warranty-info': {
        title: 'Warranty Information',
        path: '/warranty-info',
        group: 'policy',
        sections: [
            { title: 'Authenticity Guarantee', content: 'Every HG piece comes with a certificate of authenticity, ensuring the purity of metals and quality of stones.' },
            { title: 'Lifetime Plating', content: 'We offer lifetime plating support for our 18k gold-toned pieces to maintain their original brilliance.' },
        ],
    },
    'jewelry-care': {
        title: 'Jewellery Care Guide',
        path: '/care-guide',
        group: 'info',
        sections: [
            { title: 'Store Separately', content: 'Store your ornaments in independent pouches or boxes. Contact between hardware can cause micro-scratches.' },
            { title: 'Avoid Moisture', content: 'Remove jewellery before bathing, swimming, or intense workouts. Chlorine and salt water accelerate tarnishing.' },
        ],
    },
    'our-craftsmanship': {
        title: 'Our Craftsmanship',
        path: '/craft',
        group: 'info',
        sections: [
            { title: 'Traditional Forging', content: 'We use ancient techniques handed down through generations, ensuring each piece is as unique as the artisan who crafted it.' },
            { title: 'Ethical Sourcing', content: 'Every diamond and gemstone in our collection is conflict-free and sourced with respect for nature.' },
        ],
    },
    customization: {
        title: 'Customization Services',
        path: '/customization',
        group: 'info',
        sections: [
            { title: 'Bespoke Design', content: 'Collaborate with our master designers to create a piece that is uniquely yours, from initial sketch to final masterpiece.' },
            { title: 'Custom Engraving', content: 'Personalize your jewelry with meaningful dates, names, or messages using our precision laser engraving service.' },
        ],
    },
};

const escapeHtml = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** The built-in text as editor HTML (one heading + paragraph per point). */
export const defaultPageHtml = (pageId) => {
    const page = DEFAULT_PAGE_CONTENT[pageId];
    if (!page) return '';
    return page.sections.map((s) => `<h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(s.content)}</p>`).join('');
};
