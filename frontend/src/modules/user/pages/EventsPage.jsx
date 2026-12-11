import React, { useEffect, useState } from 'react';
import { CalendarDays, MapPin, ExternalLink } from 'lucide-react';
import api from '../../../utils/api';
import PageShell, { Tabs, EmptyState, formatDate } from '../components/PageShell';
import { cleanRichHtml } from '../../../utils/richText';

const EventsPage = () => {
    const [when, setWhen] = useState('upcoming');
    const [events, setEvents] = useState({ upcoming: [], past: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/events', { params: { when: 'upcoming' } }).then((r) => r.data).catch(() => []),
            api.get('/events', { params: { when: 'past' } }).then((r) => r.data).catch(() => []),
        ]).then(([upcoming, past]) => {
            setEvents({ upcoming, past: [...past].reverse() }); // most recent past event first
            if (upcoming.length === 0 && past.length > 0) setWhen('past');
        }).finally(() => setLoading(false));
    }, []);

    const list = events[when] || [];

    return (
        <PageShell eyebrow="Meet us" title="Events" accent="& Exhibitions" intro="Trade shows, exhibitions and launches where you can see our jewellery, machinery and tools in person.">
            <Tabs
                tabs={[{ id: 'upcoming', label: 'Upcoming events', count: events.upcoming.length }, { id: 'past', label: 'Past events', count: events.past.length }]}
                active={when}
                onChange={setWhen}
            />
            {loading ? <EmptyState>Loading events…</EmptyState> : list.length === 0 ? (
                <EmptyState>{when === 'upcoming' ? 'No upcoming events right now — check back soon.' : 'No past events yet.'}</EmptyState>
            ) : (
                <div className="grid gap-6 md:grid-cols-2">
                    {list.map((ev) => (
                        <article key={ev._id} className="border border-zinc-200 bg-white overflow-hidden flex flex-col">
                            {ev.image && <img src={ev.image} alt={ev.title} loading="lazy" className="w-full aspect-[16/9] object-cover" />}
                            <div className="p-5 space-y-2 flex-1">
                                <p className="text-[11px] font-bold uppercase tracking-widest text-[#8B4356] flex items-center gap-1.5">
                                    <CalendarDays className="w-3.5 h-3.5" />
                                    {formatDate(ev.date)}{ev.endDate ? ` – ${formatDate(ev.endDate)}` : ''}
                                </p>
                                <h2 className="font-serif text-xl text-zinc-900">{ev.title}</h2>
                                {ev.location && (
                                    <p className="text-[12px] text-zinc-500 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {ev.location}</p>
                                )}
                                {ev.details && (
                                    <div className="product-rich-text text-[13px] text-zinc-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: cleanRichHtml(ev.details) }} />
                                )}
                                {ev.images?.length > 0 && (
                                    <div className="flex gap-2 overflow-x-auto pt-2">
                                        {ev.images.map((src, i) => <img key={i} src={src} alt="" loading="lazy" className="h-20 w-28 object-cover shrink-0" />)}
                                    </div>
                                )}
                                {ev.link && (
                                    <a href={ev.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12px] font-bold text-[#2C6E9E] hover:underline pt-1">
                                        More details <ExternalLink className="w-3 h-3" />
                                    </a>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </PageShell>
    );
};

export default EventsPage;
