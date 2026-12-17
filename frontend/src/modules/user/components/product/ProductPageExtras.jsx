import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, BookOpen, ChevronRight } from 'lucide-react';
import api from '../../../../utils/api';
import { useShop } from '../../../../context/ShopContext';
import { SOCIAL_PLATFORMS } from '../../../../utils/socialPlatforms';
import { DESIGN_CRAFTSMANSHIP } from '../../data/departmentTrust';
import ProductCard from '../ProductCard';

const SectionTitle = ({ children }) => (
    <h3 className="text-[11px] font-black uppercase tracking-[.4em] text-zinc-500 mb-5 flex items-center gap-3 px-1">
        {children} <div className="h-[1px] flex-grow bg-zinc-200"></div>
    </h3>
);

/** "Design & Craftsmanship" (jewellery) / build-quality note (machines, tools). */
export const DesignCraftsmanship = ({ department = 'jewellery' }) => {
    const block = DESIGN_CRAFTSMANSHIP[department] || DESIGN_CRAFTSMANSHIP.jewellery;
    return (
        <div className="bg-[#FDF5F6] border border-[#F3E1E4] p-5 md:p-6">
            <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.15em] text-[#4A1015] mb-2">
                <Sparkles className="w-4 h-4 text-[#8B4356]" /> {block.title}
            </h4>
            <p className="text-[12.5px] leading-relaxed text-zinc-600">{block.text}</p>
        </div>
    );
};

/** Machine / tool guidelines (Admin → Resource Centre → Guidelines), listed under the product. */
export const ProductGuidelines = ({ department }) => {
    const [guides, setGuides] = useState([]);
    useEffect(() => {
        if (department !== 'machines' && department !== 'tools') return undefined;
        let cancelled = false;
        api.get('/guidelines', { params: { department } })
            .then((res) => { if (!cancelled) setGuides(Array.isArray(res.data) ? res.data : []); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, [department]);

    if (!guides.length) return null;
    return (
        <div className="mt-8 px-4 lg:px-0">
            <SectionTitle>{department === 'machines' ? 'Machine Guidelines' : 'Tool Guidelines'}</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 px-1">
                {guides.slice(0, 6).map((g) => (
                    <Link
                        key={g._id || g.slug}
                        to={`/guidelines/${department}/${g.slug}`}
                        className="flex items-center gap-3 p-4 bg-white border border-zinc-200 hover:border-[#8B4356] transition-colors group"
                    >
                        <BookOpen className="w-4 h-4 text-[#8B4356] shrink-0" />
                        <span className="text-sm text-zinc-700 flex-1 line-clamp-2">{g.title}</span>
                        <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                ))}
            </div>
            {guides.length > 6 && (
                <Link to={`/guidelines/${department}`} className="inline-block mt-3 px-1 text-xs font-bold uppercase tracking-widest text-[#8B4356] hover:underline">
                    View all guidelines →
                </Link>
            )}
        </div>
    );
};

/** Products this customer opened recently (stored in the browser), excluding the current one. */
export const RecentlyViewedStrip = ({ currentId }) => {
    const { getRecentlyViewed } = useShop();
    const items = (getRecentlyViewed?.() || []).filter((p) => (p.id || p._id) !== currentId).slice(0, 10);
    if (!items.length) return null;
    return (
        <div className="mt-8 px-4 lg:px-0 mb-8">
            <SectionTitle>Recently Viewed</SectionTitle>
            <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide px-1">
                {items.map((p) => (
                    <div key={p.id || p._id} className="shrink-0 w-[160px] md:w-[240px]">
                        <ProductCard product={p} />
                    </div>
                ))}
            </div>
        </div>
    );
};

/** "Follow us on social media" — the same pages as the footer (Admin → Social Media). */
export const FollowUs = () => {
    const { settings } = useShop();
    const pages = (settings?.socialPages || []).filter((p) => p.isActive !== false && p.url);
    if (!pages.length) return null;
    return (
        <div className="border border-zinc-200 bg-white p-5">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-700 mb-3">Follow us on social media</h4>
            <div className="flex flex-wrap gap-2">
                {pages.map((p, i) => {
                    const meta = SOCIAL_PLATFORMS[p.platform] || SOCIAL_PLATFORMS.other;
                    const Icon = meta.icon;
                    return (
                        <a
                            key={i}
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={p.label || meta.label}
                            aria-label={p.label || meta.label}
                            className="w-10 h-10 border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-white hover:bg-[#8B4356] hover:border-[#8B4356] transition-colors"
                        >
                            <Icon className="w-4 h-4" />
                        </a>
                    );
                })}
            </div>
        </div>
    );
};
