import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Target, MapPin, Building2, Phone, Clock, Navigation } from 'lucide-react';
import api from '../../../utils/api';
import { whatsappLink, telLink } from '../../../utils/contact';

/** Store Locator: real stores from Admin → Stores, searchable by pincode or city. */
const StoreLocator = () => {
    const [query, setQuery] = useState('');
    const [cities, setCities] = useState([]);
    const [stores, setStores] = useState([]);
    const [activeCity, setActiveCity] = useState('');
    const [searchInfo, setSearchInfo] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/stores/cities').then((r) => r.data).catch(() => []),
            api.get('/stores').then((r) => r.data).catch(() => []),
        ]).then(([c, s]) => { setCities(c); setStores(s); }).finally(() => setLoading(false));
    }, []);

    const [results, setResults] = useState(null); // null = not searched

    const search = async (e) => {
        e?.preventDefault();
        const q = query.trim();
        if (!q) { setResults(null); setActiveCity(''); setSearchInfo(''); return; }
        const isPin = /^\d{6}$/.test(q);
        const { data } = await api.get('/stores/nearby', { params: isPin ? { pincode: q } : { city: q } }).catch(() => ({ data: { stores: [] } }));
        let list = data.stores || [];
        if (!isPin) list = list.filter((s) => `${s.city} ${s.name} ${s.address}`.toLowerCase().includes(q.toLowerCase()));
        setActiveCity('');
        setResults(list);
        setSearchInfo(list.length === 0
            ? `No store found for "${q}" yet.`
            : isPin && !data.exact ? `No store in ${q} yet — showing the nearest options.` : `${list.length} store${list.length > 1 ? 's' : ''} found`);
    };

    const showAllStores = () => {
        setQuery('');
        setResults(stores);
        setActiveCity('');
        setSearchInfo('Showing all stores');
    };

    const shown = useMemo(() => {
        if (activeCity) return stores.filter((s) => s.city === activeCity);
        return results;
    }, [activeCity, stores, results]);

    return (
        <div className="min-h-screen bg-white">
            <section className="relative py-8 md:py-12 bg-[#FFF5F6] border-b border-pink-100/50">
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4A1015 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
                <div className="container mx-auto px-4 text-center relative z-10">
                    <h1 className="font-serif text-xl md:text-3xl text-dark mb-1 tracking-tight">Find a store near you</h1>
                    <p className="text-zinc-500 font-serif italic text-[10px] md:text-xs mb-6 max-w-md mx-auto opacity-70 leading-tight">
                        Find a Harshad Gauri store in your locality
                    </p>
                    <form onSubmit={search} className="max-w-sm mx-auto">
                        <div className="flex items-center bg-white border border-pink-100 rounded-lg shadow-sm px-3 h-10">
                            <Target className="w-3.5 h-3.5 text-primary opacity-40" />
                            <input
                                type="text"
                                placeholder="Enter Pincode or City"
                                aria-label="Pincode or city"
                                className="flex-1 bg-transparent border-none focus:ring-0 focus:outline-none text-xs font-medium px-2 text-zinc-700 placeholder:text-zinc-300"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                            <button type="submit" className="text-[9px] font-black tracking-widest text-primary uppercase border-l border-pink-50 pl-3 hover:text-dark transition-colors shrink-0">
                                Search
                            </button>
                        </div>
                    </form>
                    <button type="button" onClick={showAllStores} className="mt-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-primary inline-flex items-center gap-1">
                        <Navigation className="w-3 h-3" /> View all stores
                    </button>
                </div>
            </section>

            <section className="py-8 md:py-12">
                <div className="container mx-auto px-4 max-w-5xl">
                    {loading ? (
                        <p className="text-center text-xs text-zinc-400">Loading stores…</p>
                    ) : cities.length === 0 ? (
                        <p className="text-center text-sm font-serif italic text-zinc-400">Our stores will be listed here soon.</p>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                            {cities.map((city, i) => (
                                <motion.button
                                    type="button"
                                    key={city.city}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.03 }}
                                    viewport={{ once: true }}
                                    onClick={() => { setActiveCity(city.city === activeCity ? '' : city.city); setSearchInfo(''); }}
                                    className={`group text-center rounded-xl p-4 border shadow-sm hover:shadow-lg transition-all ${activeCity === city.city ? 'bg-white border-primary' : 'bg-[#FFF5F6] border-pink-100/50'}`}
                                >
                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 border border-zinc-100/50">
                                        <Building2 strokeWidth={1} className="w-5 h-5 md:w-6 md:h-6 text-dark/50 group-hover:text-primary transition-colors" />
                                    </div>
                                    <h3 className="text-xs md:text-sm font-serif text-dark mb-0.5">{city.city}</h3>
                                    <p className="text-[8px] md:text-[9px] uppercase tracking-[0.15em] font-black text-zinc-400 group-hover:text-primary">
                                        {city.count} {city.count === 1 ? 'Store' : 'Stores'}
                                    </p>
                                </motion.button>
                            ))}
                        </div>
                    )}

                    {searchInfo && <p className="text-center text-[12px] text-zinc-500 mt-8">{searchInfo}</p>}

                    {shown && shown.length > 0 && (
                        <div className="grid gap-4 md:grid-cols-2 mt-6">
                            {shown.map((s) => (
                                <article key={s._id} className="border border-zinc-200 bg-white overflow-hidden flex">
                                    {s.image && <img src={s.image} alt={s.name} loading="lazy" className="w-28 md:w-36 object-cover shrink-0" />}
                                    <div className="p-4 space-y-1.5 min-w-0">
                                        <h3 className="font-serif text-lg text-zinc-900">{s.name}</h3>
                                        <p className="text-[12px] text-zinc-500 flex gap-1.5"><MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />{[s.address, s.city, s.state, s.pincode].filter(Boolean).join(', ')}</p>
                                        {s.timings && <p className="text-[12px] text-zinc-500 flex gap-1.5"><Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" />{s.timings}</p>}
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[12px] font-semibold">
                                            {s.phone && <a href={telLink(s.phone)} className="text-zinc-700 hover:text-primary inline-flex items-center gap-1"><Phone className="w-3 h-3" />{s.phone}</a>}
                                            {(s.whatsapp || s.phone) && <a href={whatsappLink(s.whatsapp || s.phone, `Hi, I would like to visit your ${s.name} store.`)} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">WhatsApp</a>}
                                            {s.mapLink && <a href={s.mapLink} target="_blank" rel="noopener noreferrer" className="text-[#2C6E9E] hover:underline">Directions</a>}
                                            <Link to={`/shop?store=${s._id}`} className="text-[#8B4356] hover:underline">View designs</Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default StoreLocator;
