// One place for the business WhatsApp number (Admin → Platform Settings → WhatsApp number).
export const DEFAULT_WHATSAPP = '+91 87790 07979';

export const getWhatsAppNumber = (settings) => (settings?.whatsappNumber || DEFAULT_WHATSAPP).trim();

/** Digits only, with India's 91 prefix added to a bare 10-digit number. */
export const toWaDigits = (number = '') => {
    const digits = String(number).replace(/\D/g, '');
    return digits.length === 10 ? `91${digits}` : digits;
};

export const whatsappLink = (number, text = '') =>
    `https://wa.me/${toWaDigits(number)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const telLink = (number = '') => `tel:+${toWaDigits(number)}`;

// Placeholder that shipped as the Settings default; never show it to customers
const PLACEHOLDER_PHONE = '+91 91234 56789';
/** Main call number: admin "Phone number" setting, else the WhatsApp number. */
export const getPhoneNumber = (settings) => {
    const phone = (settings?.phone || '').trim();
    return phone && phone !== PLACEHOLDER_PHONE ? phone : getWhatsAppNumber(settings);
};
export const DEFAULT_EMAIL = 'hgenterprises@gmail.com';
/** Main contact email from admin settings. */
export const getContactEmail = (settings) => (settings?.email || DEFAULT_EMAIL).trim();
