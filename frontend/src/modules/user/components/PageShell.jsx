import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/** Shared header + container for the content pages (events, gallery, catalogue, ...). */
const PageShell = ({ eyebrow, title, accent, intro, children, wide = false }) => {
    const navigate = useNavigate();
    return (
        <div className="bg-white min-h-screen">
            <div className={`${wide ? 'max-w-7xl' : 'max-w-5xl'} mx-auto px-4 md:px-8 py-8 md:py-14`}>
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-black hover:text-[#8B4356] transition-all group font-bold uppercase tracking-widest text-[10px] mb-8">
                    <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> Back
                </button>
                <header className="text-center mb-10 md:mb-14">
                    {eyebrow && <span className="text-[#D39A9F] text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] mb-3 block">{eyebrow}</span>}
                    <h1 className="text-3xl md:text-5xl font-serif text-black tracking-tight font-normal">
                        {title} {accent && <span className="italic text-[#8B4356]">{accent}</span>}
                    </h1>
                    <div className="w-16 h-[1px] bg-[#EBCDD0] mx-auto my-4" />
                    {intro && <p className="text-zinc-500 text-sm font-serif italic max-w-2xl mx-auto">{intro}</p>}
                </header>
                {children}
            </div>
        </div>
    );
};

export const Tabs = ({ tabs, active, onChange }) => (
    <div className="flex flex-wrap justify-center gap-2 mb-8" role="tablist">
        {tabs.map((t) => (
            <button
                key={t.id}
                role="tab"
                aria-selected={active === t.id}
                onClick={() => onChange(t.id)}
                className={`px-4 py-2 text-[11px] font-bold uppercase tracking-widest border transition-colors ${active === t.id ? 'bg-[#8B4356] text-white border-[#8B4356]' : 'bg-white text-zinc-600 border-zinc-200 hover:border-[#8B4356]'}`}
            >
                {t.label}{typeof t.count === 'number' ? ` (${t.count})` : ''}
            </button>
        ))}
    </div>
);

export const EmptyState = ({ children }) => (
    <p className="text-center text-sm text-zinc-400 py-16 border border-dashed border-zinc-200">{children}</p>
);

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export default PageShell;
