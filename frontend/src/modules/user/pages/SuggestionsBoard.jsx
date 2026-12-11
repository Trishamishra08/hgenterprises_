import React, { useEffect, useState } from 'react';
import { MessageSquareQuote, CornerDownRight } from 'lucide-react';
import api from '../../../utils/api';
import PageShell, { EmptyState, formatDate } from '../components/PageShell';
import ChitChatSection from '../components/ChitChatSection';

/** Public board of customer suggestions the admin has chosen to publish, with replies. */
const SuggestionsBoard = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/suggestions/board').then((r) => setItems(r.data)).catch(() => setItems([])).finally(() => setLoading(false));
    }, []);

    return (
        <PageShell eyebrow="You said, we listened" title="Suggestions" accent="Board" intro="Ideas from our customers — and what we are doing about them. Share yours below.">
            {loading ? <EmptyState>Loading…</EmptyState> : items.length === 0 ? <EmptyState>Be the first to share a suggestion!</EmptyState> : (
                <div className="grid gap-4 md:grid-cols-2 mb-12">
                    {items.map((s) => (
                        <article key={s._id} className="border border-zinc-200 bg-white p-5 space-y-3">
                            <MessageSquareQuote className="w-5 h-5 text-[#D39A9F]" />
                            <p className="text-[14px] text-zinc-700 font-serif leading-relaxed">“{s.message}”</p>
                            <p className="text-[11px] text-zinc-400 font-bold uppercase tracking-widest">— {s.name}, {formatDate(s.createdAt)}</p>
                            {s.adminReply && (
                                <div className="flex gap-2 bg-[#FDF5F6] p-3 text-[12.5px] text-zinc-700">
                                    <CornerDownRight className="w-4 h-4 text-[#8B4356] shrink-0 mt-0.5" />
                                    <p><span className="font-bold text-[#8B4356]">HG Enterprises: </span>{s.adminReply}</p>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
            <div className="mt-10">
                <ChitChatSection />
            </div>
        </PageShell>
    );
};

export default SuggestionsBoard;
