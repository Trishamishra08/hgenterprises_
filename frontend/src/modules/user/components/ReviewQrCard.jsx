import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Share2, Copy, Check, ExternalLink } from 'lucide-react';
import { useShop } from '../../../context/ShopContext';

const DEFAULT_LINK = 'https://nfcplus.reviewpads.com/www.hgenterprises.in';

/**
 * Separate "scan / share" block: QR code + link + share button.
 * The link is set in Admin → Platform Settings (Review / QR link).
 */
const ReviewQrCard = ({ title = 'Scan, Review & Share', subtitle = 'Scan the QR or share the link with friends and family.', className = '' }) => {
    const { settings } = useShop();
    const link = (settings?.reviewLink || DEFAULT_LINK).trim();
    const [qr, setQr] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        QRCode.toDataURL(link, { width: 320, margin: 1, color: { dark: '#1a1a1a', light: '#ffffff' } })
            .then(setQr)
            .catch(() => setQr(''));
    }, [link]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { /* clipboard blocked: the link is still visible to copy by hand */ }
    };

    const share = async () => {
        if (navigator.share) {
            try {
                await navigator.share({ title: 'HG Enterprises', text: 'Have a look at HG Enterprises', url: link });
                return;
            } catch { /* user cancelled */ return; }
        }
        copy();
    };

    return (
        <section className={`bg-white border border-zinc-200 p-5 flex flex-col sm:flex-row items-center gap-5 ${className}`}>
            {qr ? (
                <img src={qr} alt="QR code for HG Enterprises" className="w-36 h-36 shrink-0 border border-zinc-100 p-1" />
            ) : (
                <div className="w-36 h-36 shrink-0 bg-zinc-50" />
            )}
            <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                <h3 className="font-serif text-lg text-zinc-900">{title}</h3>
                <p className="text-[12px] text-zinc-500">{subtitle}</p>
                <a href={link} target="_blank" rel="noopener noreferrer" className="block text-[11px] text-[#2C6E9E] hover:underline break-all">
                    {link}
                </a>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
                    <button onClick={share} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B4356] text-white text-[10.5px] font-bold uppercase tracking-widest">
                        <Share2 className="w-3.5 h-3.5" /> Share
                    </button>
                    <button onClick={copy} className="inline-flex items-center gap-1.5 px-4 py-2 border border-zinc-300 text-zinc-700 text-[10.5px] font-bold uppercase tracking-widest">
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy link'}
                    </button>
                    <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 border border-zinc-300 text-zinc-700 text-[10.5px] font-bold uppercase tracking-widest">
                        <ExternalLink className="w-3.5 h-3.5" /> Open
                    </a>
                </div>
            </div>
        </section>
    );
};

export default ReviewQrCard;
