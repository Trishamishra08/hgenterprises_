/**
 * Optional email sender. Configure in backend/.env:
 *   SMTP_HOST, SMTP_PORT (465 = SSL, 587 = STARTTLS), SMTP_USER, SMTP_PASS, MAIL_FROM
 * For Gmail use an App Password (Google Account → Security → App passwords).
 * When not configured, sendMail() resolves to false and nothing breaks.
 */
const nodemailer = require('nodemailer');

let transporter = null;

const isMailConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

function getTransporter() {
    if (!transporter && isMailConfigured()) {
        const port = Number(process.env.SMTP_PORT || 465);
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
    }
    return transporter;
}

const escapeHtml = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Returns true when the mail was handed to the SMTP server. Never throws. */
async function sendMail({ to, subject, text, html }) {
    const t = getTransporter();
    if (!t || !to) return false;
    try {
        await t.sendMail({
            from: process.env.MAIL_FROM || `HG Enterprises <${process.env.SMTP_USER}>`,
            to,
            subject,
            text,
            html,
        });
        return true;
    } catch (err) {
        console.error('[MAIL] send failed:', err.message);
        return false;
    }
}

module.exports = { sendMail, isMailConfigured, escapeHtml };
