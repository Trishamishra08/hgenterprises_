import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, Send } from 'lucide-react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';

const inputCls = 'w-full border border-zinc-200 px-3 py-2.5 text-[13px] focus:outline-none focus:border-[#8B4356] bg-white';

/**
 * Inquiry form used on the Contact page and on product pages
 * ("Enquire", "Customise this design", plan enquiries). Saves to Admin → Inquiries,
 * which sends the customer an automatic acknowledgement.
 */
export const InquiryForm = ({
    product = null,             // { id, name, department }
    type = 'General',           // General | Product | Customised Design | Bulk / Dealer | Service
    source = 'website',
    defaultMessage = '',
    showCustomisation = false,
    onDone,
    compact = false,
}) => {
    const { user } = useAuth() || {};
    const [form, setForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        gender: user?.gender || '',
        city: '',
        message: defaultMessage,
        customisation: '',
        suggestion: '',
    });
    const [status, setStatus] = useState('idle'); // idle | sending | sent
    const [error, setError] = useState('');

    const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.name.trim()) return setError('Please enter your name');
        if (!form.email.trim() && !form.phone.trim()) return setError('Please enter your email or mobile number');
        if (form.phone && form.phone.replace(/\D/g, '').length < 10) return setError('Please enter a valid 10-digit mobile number');
        setStatus('sending');
        try {
            await api.post('/inquiries', {
                ...form,
                type,
                source,
                product: product?.id || product?._id,
                department: product?.department,
            });
            setStatus('sent');
        } catch (err) {
            setStatus('idle');
            setError(err.response?.data?.message || 'Could not send your inquiry. Please try again.');
        }
    };

    if (status === 'sent') {
        return (
            <div className="text-center py-8 px-4 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="font-serif text-xl text-zinc-900">Thank you, {form.name.split(' ')[0]}!</h4>
                <p className="text-[13px] text-zinc-600 leading-relaxed max-w-sm mx-auto">
                    We have received your inquiry. Our team will get back to you within 24 hours
                    {form.email ? ' — a confirmation has been sent to your email.' : '.'}
                </p>
                {onDone && (
                    <button onClick={onDone} className="mt-2 px-6 py-2.5 bg-[#8B4356] text-white text-[11px] font-bold uppercase tracking-widest">
                        Close
                    </button>
                )}
            </div>
        );
    }

    return (
        <form onSubmit={submit} className="space-y-3" noValidate>
            {product?.name && (
                <p className="text-[12px] text-zinc-500">
                    About: <span className="font-semibold text-zinc-800">{product.name}</span>
                </p>
            )}
            <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                <input className={inputCls} placeholder="Full name *" value={form.name} onChange={set('name')} autoComplete="name" />
                <input className={inputCls} placeholder="Mobile number *" value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" />
                <input className={inputCls} placeholder="Email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
                <select className={inputCls} value={form.gender} onChange={set('gender')} aria-label="Gender">
                    <option value="">Gender (optional)</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                </select>
                <input className={`${inputCls} ${compact ? '' : 'sm:col-span-2'}`} placeholder="City" value={form.city} onChange={set('city')} autoComplete="address-level2" />
            </div>
            {showCustomisation && (
                <textarea
                    className={`${inputCls} min-h-[80px]`}
                    placeholder="What would you like customised? (size, metal, capacity, voltage, finish…)"
                    value={form.customisation}
                    onChange={set('customisation')}
                />
            )}
            <textarea className={`${inputCls} min-h-[90px]`} placeholder="Your requirement / inquiry" value={form.message} onChange={set('message')} />
            <textarea className={`${inputCls} min-h-[60px]`} placeholder="Any suggestion for us? (optional)" value={form.suggestion} onChange={set('suggestion')} />
            {error && <p className="text-[12px] text-rose-600">{error}</p>}
            <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full h-11 bg-[#8B4356] hover:bg-[#7a394b] text-white text-[11px] font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
                <Send className="w-3.5 h-3.5" /> {status === 'sending' ? 'Sending…' : 'Send inquiry'}
            </button>
        </form>
    );
};

/** Modal wrapper around InquiryForm. */
const InquiryModal = ({ open, onClose, title = 'Send an inquiry', subtitle = '', ...formProps }) => (
    <AnimatePresence>
        {open && (
            <motion.div
                className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
            >
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label={title}
                    className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto p-5 sm:p-6"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <div>
                            <h3 className="font-serif text-xl text-zinc-900">{title}</h3>
                            {subtitle && <p className="text-[12px] text-zinc-500 mt-1">{subtitle}</p>}
                        </div>
                        <button onClick={onClose} aria-label="Close" className="p-1 text-zinc-400 hover:text-zinc-800">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <InquiryForm {...formProps} onDone={onClose} />
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
);

export default InquiryModal;
