import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../../utils/api';
import PageShell, { Tabs, EmptyState, formatDate } from '../components/PageShell';

export const GALLERY_CATEGORIES = [
    { id: 'customers-clients', label: 'Customers & Clients' },
    { id: 'factory-manufacturing', label: 'Factory & Manufacturing' },
    { id: 'exhibitions-events', label: 'Exhibitions & Events' },
    { id: 'management-team', label: 'Management & Team' },
];

const GalleryPage = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('all');
    const [open, setOpen] = useState(-1);

    useEffect(() => {
        api.get('/gallery').then((r) => setItems(r.data)).catch(() => setItems([])).finally(() => setLoading(false));
    }, []);

    const visible = tab === 'all' ? items : items.filter((i) => i.category === tab);
    const tabs = [
        { id: 'all', label: 'All', count: items.length },
        ...GALLERY_CATEGORIES.map((c) => ({ ...c, count: items.filter((i) => i.category === c.id).length })),
    ];
    const current = open >= 0 ? visible[open] : null;

    useEffect(() => {
        if (!current) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') setOpen(-1);
            if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % visible.length);
            if (e.key === 'ArrowLeft') setOpen((i) => (i - 1 + visible.length) % visible.length);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [current, visible.length]);

    return (
        <PageShell wide eyebrow="Inside HG Enterprises" title="Our" accent="Gallery" intro="Our customers, our factory, our exhibitions and the team behind every piece.">
            <Tabs tabs={tabs} active={tab} onChange={(t) => { setTab(t); setOpen(-1); }} />
            {loading ? <EmptyState>Loading gallery…</EmptyState> : visible.length === 0 ? <EmptyState>No photos here yet.</EmptyState> : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {visible.map((item, idx) => (
                        <button key={item._id} onClick={() => setOpen(idx)} className="group text-left bg-white border border-zinc-100 overflow-hidden">
                            <img src={item.image} alt={item.title || 'Gallery photo'} loading="lazy" className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500" />
                            {(item.title || item.date) && (
                                <div className="p-2.5">
                                    {item.title && <p className="text-[12px] font-semibold text-zinc-800 truncate">{item.title}</p>}
                                    {item.date && <p className="text-[10.5px] text-zinc-400">{formatDate(item.date)}</p>}
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            )}

            {current && (
                <div className="fixed inset-0 z-[300] bg-black/90 flex items-center justify-center p-4" onClick={() => setOpen(-1)} role="dialog" aria-modal="true">
                    <button className="absolute top-4 right-4 text-white/80 hover:text-white" aria-label="Close"><X className="w-7 h-7" /></button>
                    {visible.length > 1 && (
                        <>
                            <button className="absolute left-2 md:left-6 text-white/70 hover:text-white" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i - 1 + visible.length) % visible.length); }}><ChevronLeft className="w-9 h-9" /></button>
                            <button className="absolute right-2 md:right-6 text-white/70 hover:text-white" aria-label="Next" onClick={(e) => { e.stopPropagation(); setOpen((i) => (i + 1) % visible.length); }}><ChevronRight className="w-9 h-9" /></button>
                        </>
                    )}
                    <figure className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
                        <img src={current.image} alt={current.title || ''} className="max-h-[75vh] w-auto mx-auto object-contain" />
                        <figcaption className="text-center text-white mt-3 space-y-1">
                            {current.title && <p className="font-serif text-lg">{current.title}</p>}
                            <p className="text-[11px] text-white/60">
                                {[GALLERY_CATEGORIES.find((c) => c.id === current.category)?.label, formatDate(current.date)].filter(Boolean).join(' · ')}
                            </p>
                            {current.details && <p className="text-[13px] text-white/80 max-w-2xl mx-auto">{current.details}</p>}
                        </figcaption>
                    </figure>
                </div>
            )}
        </PageShell>
    );
};

export default GalleryPage;
