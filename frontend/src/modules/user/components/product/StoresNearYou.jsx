import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Store as StoreIcon, ChevronRight } from 'lucide-react';
import api from '../../../../utils/api';
import { whatsappLink, telLink } from '../../../../utils/contact';

const PIN_KEY = 'hg_pincode';

/**
 * "Available in stores near you" — customer enters a pincode, we list the nearest
 * stores that carry this design, with call / WhatsApp / directions and "view all designs".
 */
const StoresNearYou = ({ productId, productName = '', initialPincode = '' }) => {
    const [pincode, setPincode] = useState(() => initialPincode || localStorage.getItem(PIN_KEY) || '');
    const [stores, setStores] = useState([]);
    const [exact, setExact] = useState(false);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [showAll, setShowAll] = useState(false);

    const load = async (pin) => {
        setLoading(true);
        try {
            const { data } = await api.get('/stores/nearby', { params: { product: productId, pincode: pin || undefined } });
            setStores(data.stores || []);
            setExact(Boolean(data.exact && pin));
            setTotal(data.total || 0);
        } catch {
            setStores([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (productId) load(pincode.length === 6 ? pincode : '');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [productId]);

    useEffect(() => {
        if (initialPincode && initialPincode.length === 6 && initialPincode !== pincode) {
            setPincode(initialPincode);
            load(initialPincode);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialPincode]);

    const submit = (e) => {
        e.preventDefault();
        if (pincode.length !== 6) return;
        localStorage.setItem(PIN_KEY, pincode);
        setShowAll(false);
        load(pincode);
    };

    // No stores configured yet: keep the product page clean
    if (!loading && total === 0) return null;

    const nearest = stores[0];
    const others = stores.slice(1, showAll ? stores.length : 3);

    return (
        <section className="border border-zinc-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#333] flex items-center gap-2">
                    <StoreIcon className="w-4 h-4 text-[#8B4356]" /> Available in stores near you
                </h4>
                <form onSubmit={submit} className="flex items-center border-b border-zinc-300">
                    <input
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        inputMode="numeric"
                        placeholder="Enter pincode"
                        aria-label="Pincode"
                        className="w-28 py-1 text-[12px] bg-transparent focus:outline-none"
                    />
                    <button type="submit" disabled={pincode.length !== 6} className="text-[11px] font-bold text-[#2C6E9E] px-2 disabled:opacity-40">
                        Find
                    </button>
                </form>
            </div>

            {loading && <p className="text-[11px] text-zinc-400">Finding stores…</p>}

            {!loading && nearest && (
                <>
                    <p className="text-[11px] text-zinc-500">
                        {exact ? 'Your closest store:' : pincode.length === 6 ? 'No store in your area yet. Nearest options:' : 'See this design in person at:'}
                    </p>
                    <StoreCard store={nearest} productName={productName} highlight />
                    {others.map((s) => <StoreCard key={s._id} store={s} productName={productName} />)}
                    <div className="flex items-center justify-between pt-1">
                        {stores.length > 3 && (
                            <button type="button" onClick={() => setShowAll((v) => !v)} className="text-[11px] font-bold text-[#2C6E9E] hover:underline">
                                {showAll ? 'Show fewer stores' : `View all ${stores.length} stores`}
                            </button>
                        )}
                        <Link to="/stores" className="ml-auto text-[11px] font-bold text-[#8B4356] hover:underline inline-flex items-center gap-1">
                            Store locator <ChevronRight className="w-3 h-3" />
                        </Link>
                    </div>
                </>
            )}
        </section>
    );
};

const StoreCard = ({ store, productName, highlight = false }) => {
    const wa = store.whatsapp || store.phone;
    return (
        <div className={`p-3 border ${highlight ? 'border-[#8B4356]/40 bg-[#FDF5F6]' : 'border-zinc-100'} space-y-1.5`}>
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="text-[12.5px] font-bold text-zinc-800">{store.name}</p>
                    <p className="text-[11px] text-zinc-500 leading-snug">
                        {[store.address, store.city, store.pincode].filter(Boolean).join(', ')}
                    </p>
                    {store.timings && <p className="text-[10.5px] text-zinc-400 mt-0.5">{store.timings}</p>}
                </div>
                {store.mapLink && (
                    <a href={store.mapLink} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[10.5px] font-bold text-[#2C6E9E] inline-flex items-center gap-1 hover:underline">
                        <MapPin className="w-3 h-3" /> Directions
                    </a>
                )}
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                {store.phone && (
                    <a href={telLink(store.phone)} className="inline-flex items-center gap-1 text-zinc-700 hover:text-[#8B4356]">
                        <Phone className="w-3 h-3" /> {store.phone}
                    </a>
                )}
                {wa && (
                    <a
                        href={whatsappLink(wa, `Hi, is "${productName}" available at your ${store.name} store?`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-600 hover:underline"
                    >
                        WhatsApp
                    </a>
                )}
                <Link to={`/shop?store=${store._id}`} className="inline-flex items-center gap-1 text-[#2C6E9E] hover:underline">
                    View all designs in this store
                </Link>
            </div>
        </div>
    );
};

export default StoresNearYou;
