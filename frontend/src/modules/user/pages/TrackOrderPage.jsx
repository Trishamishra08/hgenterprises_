import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import PageShell from '../components/PageShell';
import { useAuth } from '../../../context/AuthContext';

/** Footer "Track order": enter the order ID and jump to its tracking page. */
const TrackOrderPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth() || {};
    const [orderId, setOrderId] = useState('');
    const [error, setError] = useState('');

    const submit = (e) => {
        e.preventDefault();
        const id = orderId.trim().replace(/^#/, '').replace(/^ORD-/i, '');
        if (!id) return setError('Please enter your order ID');
        if (!user) {
            navigate('/login', { state: { from: `/order-tracking/${id}` } });
            return;
        }
        navigate(`/order-tracking/${id}`);
    };

    return (
        <PageShell eyebrow="Where is my order?" title="Track" accent="Order" intro="Enter the order ID from your confirmation email or SMS.">
            <form onSubmit={submit} className="max-w-md mx-auto border border-zinc-200 p-6 space-y-4 bg-white">
                <PackageSearch className="w-10 h-10 text-[#8B4356] mx-auto" strokeWidth={1.3} />
                <input
                    value={orderId}
                    onChange={(e) => { setOrderId(e.target.value); setError(''); }}
                    placeholder="Order ID (e.g. ORD-12345)"
                    aria-label="Order ID"
                    className="w-full border border-zinc-200 px-3 py-3 text-[14px] focus:outline-none focus:border-[#8B4356]"
                />
                {error && <p className="text-[12px] text-rose-600">{error}</p>}
                <button type="submit" className="w-full h-11 bg-[#8B4356] text-white text-[11px] font-bold uppercase tracking-widest">Track</button>
                {!user && <p className="text-[11px] text-zinc-500 text-center">You will be asked to log in with the account you ordered from.</p>}
                {user && (
                    <p className="text-[12px] text-center">
                        <Link to="/profile/orders" className="text-[#2C6E9E] hover:underline">See all my orders</Link>
                    </p>
                )}
            </form>
        </PageShell>
    );
};

export default TrackOrderPage;
