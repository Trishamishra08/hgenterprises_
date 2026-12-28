// Vite replaces import.meta.env values at build time.
const MAIN_SERVER = 'https://hgenterprises.in';

// The old Render backend is outdated (no gallery, events, documents; 100kb save limit).
// Hosting settings may still point at it, so treat that address as "not set".
const configured = (url) => (url && !/\/\/hgenterprises\.onrender\.com/i.test(url) ? url.replace(/\/$/, '') : '');

export const API_BASE_URL = configured(import.meta.env.VITE_API_URL)
    || (import.meta.env.PROD ? `${MAIN_SERVER}/api` : 'http://localhost:5001/api');

/** Socket.IO attaches to the same host as the API (without /api). */
export const SOCKET_URL = configured(import.meta.env.VITE_SOCKET_URL)
    || API_BASE_URL.replace(/\/api$/, '');
