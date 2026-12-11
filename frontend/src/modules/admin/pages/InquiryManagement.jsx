import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
    Search, Phone, MessageCircle, Mail, XCircle, RotateCcw, Trash2, Save, CalendarClock,
    User, MapPin, Package, Clock, CheckCircle2, AlertTriangle, RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { whatsappLink, telLink } from '../../../utils/contact';

const VIEWS = [
    { id: 'all', label: 'All Inquiries' },
    { id: 'new', label: 'New Inquiries' },
    { id: 'interested', label: 'Interested Customers' },
    { id: 'not-interested', label: 'Not Interested' },
    { id: 'due', label: 'Follow-up Due' },
    { id: 'today', label: 'Follow-up Today' },
    { id: 'upcoming', label: 'Follow-up Upcoming' },
    { id: 'closed', label: 'Closed Inquiries' },
];

const REASONS = ['Price Issue', 'Product Issue', 'Other Issue'];
const CHANNELS = ['Call', 'WhatsApp', 'Email', 'Visit', 'Other'];

const STATUS_STYLE = {
    New: 'bg-blue-50 text-blue-700',
    Interested: 'bg-emerald-50 text-emerald-700',
    'Not Interested': 'bg-rose-50 text-rose-700',
    Closed: 'bg-gray-100 text-gray-600',
};

const fmt = (d, withTime = false) => (d ? new Date(d).toLocaleString('en-IN', withTime
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

const followUpState = (inq) => {
    if (!inq.nextFollowUpDate || inq.status === 'Closed') return null;
    const d = new Date(inq.nextFollowUpDate); d.setHours(0, 0, 0, 0);
    const t = new Date(); t.setHours(0, 0, 0, 0);
    if (d < t) return { label: 'Overdue', cls: 'text-rose-600' };
    if (d.getTime() === t.getTime()) return { label: 'Today', cls: 'text-amber-600' };
    return { label: fmt(inq.nextFollowUpDate), cls: 'text-gray-500' };
};

const emptyFollowUp = { note: '', interest: '', reason: '', nextFollowUpDate: '', channel: 'Call' };

const InquiryManagement = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const params = new URLSearchParams(location.search);
    const selectedId = params.get('id');

    const [view, setView] = useState(params.get('view') || 'all');
    const [q, setQ] = useState('');
    const [department, setDepartment] = useState('');
    const [items, setItems] = useState([]);
    const [counts, setCounts] = useState({});
    const [loading, setLoading] = useState(true);
    const [detail, setDetail] = useState(null);
    const [fu, setFu] = useState(emptyFollowUp);
    const [saving, setSaving] = useState(false);

    const loadList = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/inquiries/admin', { params: { view, q: q || undefined, department: department || undefined } });
            setItems(data.items);
            setCounts(data.counts);
        } catch {
            toast.error('Could not load inquiries');
        } finally {
            setLoading(false);
        }
    }, [view, q, department]);

    useEffect(() => {
        const t = setTimeout(loadList, q ? 300 : 0);
        return () => clearTimeout(t);
    }, [loadList, q]);

    const loadDetail = useCallback(async (id) => {
        if (!id) { setDetail(null); return; }
        try {
            const { data } = await api.get(`/inquiries/admin/${id}`);
            setDetail(data);
            setFu({ ...emptyFollowUp, interest: data.status === 'Interested' || data.status === 'Not Interested' ? data.status : '', reason: data.reason || '' });
        } catch {
            toast.error('Inquiry not found');
            setDetail(null);
        }
    }, []);

    useEffect(() => { loadDetail(selectedId); }, [selectedId, loadDetail]);

    const select = (id) => {
        const next = new URLSearchParams(location.search);
        if (id) next.set('id', id); else next.delete('id');
        navigate({ search: next.toString() }, { replace: true });
    };

    const refreshAll = async () => {
        await Promise.all([loadList(), detail && loadDetail(detail._id)]);
    };

    const saveFollowUp = async (e) => {
        e.preventDefault();
        if (!fu.note.trim() && !fu.interest && !fu.nextFollowUpDate) {
            return toast.error('Add notes, interest status or a next follow-up date');
        }
        if (fu.interest === 'Not Interested' && !fu.reason) return toast.error('Pick a reason');
        setSaving(true);
        try {
            await api.post(`/inquiries/admin/${detail._id}/follow-ups`, fu);
            toast.success('Follow-up saved');
            await refreshAll();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const setStatus = async (status) => {
        let closeNote;
        if (status === 'Closed') {
            closeNote = window.prompt('Closing note (optional):', '') ?? null;
            if (closeNote === null) return;
        }
        try {
            await api.patch(`/inquiries/admin/${detail._id}`, { status, closeNote });
            toast.success(status === 'Closed' ? 'Inquiry closed' : 'Inquiry reopened');
            await refreshAll();
        } catch {
            toast.error('Update failed');
        }
    };

    const remove = async () => {
        if (!window.confirm('Delete this inquiry and its follow-up history?')) return;
        try {
            await api.delete(`/inquiries/admin/${detail._id}`);
            toast.success('Deleted');
            select(null);
            loadList();
        } catch {
            toast.error('Delete failed');
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Inquiries & Follow-ups</h1>
                    <p className="text-sm text-gray-500 mt-1">Every website inquiry, its customer response and the next follow-up date.</p>
                </div>
                <button onClick={refreshAll} className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-sm font-medium hover:bg-gray-50">
                    <RefreshCw size={15} /> Refresh
                </button>
            </div>

            {/* Dashboard filters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
                {VIEWS.map((v) => (
                    <button
                        key={v.id}
                        onClick={() => setView(v.id)}
                        className={`text-left rounded-xl border p-3 transition-colors ${view === v.id ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-200 hover:border-gray-400'}`}
                    >
                        <p className={`text-xl font-semibold ${view === v.id ? 'text-white' : v.id === 'due' && counts.due ? 'text-rose-600' : 'text-gray-900'}`}>{counts[v.id] ?? '–'}</p>
                        <p className={`text-[11px] leading-tight mt-0.5 ${view === v.id ? 'text-white/80' : 'text-gray-500'}`}>{v.label}</p>
                    </button>
                ))}
            </div>

            <div className="flex flex-wrap gap-3">
                <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, email, product…" className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white w-72" />
                </div>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                    <option value="">All departments</option>
                    <option value="jewellery">Jewellery</option>
                    <option value="machines">Machines</option>
                    <option value="tools">Tools</option>
                </select>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-4 items-start">
                {/* List */}
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    {loading ? (
                        <p className="p-10 text-center text-sm text-gray-400">Loading…</p>
                    ) : items.length === 0 ? (
                        <p className="p-10 text-center text-sm text-gray-400">No inquiries in this view.</p>
                    ) : (
                        <ul className="divide-y divide-gray-100 max-h-[70vh] overflow-y-auto">
                            {items.map((inq) => {
                                const fus = followUpState(inq);
                                return (
                                    <li key={inq._id}>
                                        <button
                                            onClick={() => select(inq._id)}
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${selectedId === inq._id ? 'bg-gray-50 border-l-4 border-gray-900' : ''}`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-medium text-gray-900 truncate">{inq.name}</p>
                                                    <p className="text-xs text-gray-500 truncate">{[inq.phone, inq.email].filter(Boolean).join(' · ')}</p>
                                                </div>
                                                <span className={`shrink-0 text-[11px] px-2 py-0.5 rounded-full ${STATUS_STYLE[inq.status]}`}>{inq.status}</span>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1 line-clamp-1">
                                                <span className="font-medium">{inq.type}</span>
                                                {inq.productName ? ` · ${inq.productName}` : ''}
                                                {inq.message ? ` — ${inq.message}` : ''}
                                            </p>
                                            <div className="flex items-center justify-between mt-1 text-[11px]">
                                                <span className="text-gray-400">{fmt(inq.createdAt)}</span>
                                                {fus && <span className={`inline-flex items-center gap-1 ${fus.cls}`}><CalendarClock size={11} /> {fus.label}</span>}
                                            </div>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {/* Detail */}
                <div className="bg-white border border-gray-200 rounded-xl">
                    {!detail ? (
                        <p className="p-10 text-center text-sm text-gray-400">Select an inquiry to see details and add a follow-up.</p>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {/* Customer */}
                            <div className="p-5 space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">{detail.name}</h2>
                                        <p className="text-xs text-gray-500">Received {fmt(detail.createdAt, true)} · via {detail.source}</p>
                                    </div>
                                    <span className={`text-xs px-2.5 py-1 rounded-full ${STATUS_STYLE[detail.status]}`}>{detail.status}{detail.reason ? ` · ${detail.reason}` : ''}</span>
                                </div>
                                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                    <Info icon={Phone} label="Mobile" value={detail.phone} />
                                    <Info icon={Mail} label="Email" value={detail.email} />
                                    <Info icon={User} label="Gender" value={detail.gender} />
                                    <Info icon={MapPin} label="City" value={detail.city} />
                                    <Info icon={Package} label="Inquiry type" value={`${detail.type}${detail.department ? ` · ${detail.department}` : ''}`} />
                                    <Info icon={Clock} label="Next follow-up" value={detail.nextFollowUpDate ? fmt(detail.nextFollowUpDate) : 'Not set'} />
                                </dl>
                                {detail.product && (
                                    <Link to={`/product/${detail.product._id}`} target="_blank" className="flex items-center gap-3 p-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                                        {detail.product.image && <img src={detail.product.image} alt="" className="w-12 h-12 object-cover rounded" />}
                                        <span className="text-sm font-medium text-gray-900">{detail.product.name}</span>
                                    </Link>
                                )}
                                {detail.message && <Block title="Customer requirement / conversation" text={detail.message} />}
                                {detail.customisation && <Block title="Customisation requested" text={detail.customisation} />}
                                {detail.suggestion && <Block title="Customer suggestion" text={detail.suggestion} />}
                                <p className="text-[11px] text-gray-400">
                                    Auto reply: {detail.autoReplySent ? 'sent by email' : detail.email ? 'not sent (email not configured on server)' : 'no email given'}
                                </p>
                            </div>

                            {/* Quick actions */}
                            <div className="p-5">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Quick actions</p>
                                <div className="flex flex-wrap gap-2">
                                    {detail.phone && (
                                        <>
                                            <a href={telLink(detail.phone)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 text-sm hover:bg-gray-50"><Phone size={14} /> Call</a>
                                            <a href={whatsappLink(detail.phone, `Hello ${detail.name}, this is HG Enterprises regarding your inquiry${detail.productName ? ` about ${detail.productName}` : ''}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 text-emerald-700 text-sm hover:bg-emerald-50"><MessageCircle size={14} /> WhatsApp</a>
                                        </>
                                    )}
                                    {detail.email && <a href={`mailto:${detail.email}?subject=${encodeURIComponent('Your inquiry with HG Enterprises')}`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 text-sm hover:bg-gray-50"><Mail size={14} /> Email</a>}
                                    {detail.status === 'Closed'
                                        ? <button onClick={() => setStatus('Interested')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 text-sm hover:bg-gray-50"><RotateCcw size={14} /> Reopen</button>
                                        : <button onClick={() => setStatus('Closed')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-900 text-white text-sm"><XCircle size={14} /> Close inquiry</button>}
                                    <button onClick={remove} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 ml-auto"><Trash2 size={14} /> Delete</button>
                                </div>
                            </div>

                            {/* Follow-up update */}
                            {detail.status !== 'Closed' && (
                                <form onSubmit={saveFollowUp} className="p-5 space-y-3">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Follow-up update</p>
                                    <textarea
                                        value={fu.note}
                                        onChange={(e) => setFu((p) => ({ ...p, note: e.target.value }))}
                                        rows={3}
                                        placeholder="Follow-up notes — what did you discuss with the customer?"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                    />
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-xs text-gray-600 mb-1">Customer response</p>
                                            <div className="flex gap-2">
                                                {['Interested', 'Not Interested'].map((s) => (
                                                    <button
                                                        type="button"
                                                        key={s}
                                                        onClick={() => setFu((p) => ({ ...p, interest: p.interest === s ? '' : s, reason: s === 'Interested' ? '' : p.reason }))}
                                                        className={`flex-1 px-3 py-2 rounded-lg border text-sm ${fu.interest === s ? (s === 'Interested' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-rose-600 border-rose-600 text-white') : 'border-gray-300'}`}
                                                    >
                                                        {s === 'Interested' ? <CheckCircle2 size={14} className="inline mr-1" /> : <AlertTriangle size={14} className="inline mr-1" />}{s}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-600 mb-1 block" htmlFor="fu-channel">Spoke via</label>
                                            <select id="fu-channel" value={fu.channel} onChange={(e) => setFu((p) => ({ ...p, channel: e.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                                {CHANNELS.map((c) => <option key={c}>{c}</option>)}
                                            </select>
                                        </div>
                                        {fu.interest === 'Not Interested' && (
                                            <div>
                                                <label className="text-xs text-gray-600 mb-1 block" htmlFor="fu-reason">Reason</label>
                                                <select id="fu-reason" value={fu.reason} onChange={(e) => setFu((p) => ({ ...p, reason: e.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                                    <option value="">Select reason</option>
                                                    {REASONS.map((r) => <option key={r}>{r}</option>)}
                                                </select>
                                            </div>
                                        )}
                                        <div>
                                            <label className="text-xs text-gray-600 mb-1 block" htmlFor="fu-date">Next follow-up date</label>
                                            <input id="fu-date" type="date" min={toDateInput(new Date())} value={fu.nextFollowUpDate} onChange={(e) => setFu((p) => ({ ...p, nextFollowUpDate: e.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                                        </div>
                                    </div>
                                    <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium disabled:opacity-50">
                                        <Save size={15} /> {saving ? 'Saving…' : 'Save follow-up'}
                                    </button>
                                </form>
                            )}

                            {/* History */}
                            <div className="p-5">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">Follow-up history ({detail.followUps?.length || 0})</p>
                                {!detail.followUps?.length ? (
                                    <p className="text-sm text-gray-400">No follow-ups yet.</p>
                                ) : (
                                    <ol className="space-y-3">
                                        {[...detail.followUps].reverse().map((f) => (
                                            <li key={f._id} className="border-l-2 border-gray-200 pl-3">
                                                <p className="text-[11px] text-gray-400">{fmt(f.createdAt, true)} · {f.channel} · {f.by}</p>
                                                {(f.interest || f.reason) && (
                                                    <p className="text-xs mt-0.5">
                                                        {f.interest && <span className={`px-1.5 py-0.5 rounded ${STATUS_STYLE[f.interest]}`}>{f.interest}</span>}
                                                        {f.reason && <span className="text-gray-600"> · {f.reason}</span>}
                                                    </p>
                                                )}
                                                {f.note && <p className="text-sm text-gray-700 mt-1 whitespace-pre-line">{f.note}</p>}
                                                {f.nextFollowUpDate && <p className="text-[11px] text-gray-500 mt-1">Next follow-up: {fmt(f.nextFollowUpDate)}</p>}
                                            </li>
                                        ))}
                                    </ol>
                                )}
                                {detail.status === 'Closed' && (
                                    <p className="text-xs text-gray-500 mt-3">Closed on {fmt(detail.closedAt, true)}{detail.closeNote ? ` — ${detail.closeNote}` : ''}</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Info = ({ icon: Icon, label, value }) => (
    <div className="min-w-0">
        <dt className="text-[11px] text-gray-400 flex items-center gap-1"><Icon size={11} /> {label}</dt>
        <dd className="text-gray-800 truncate">{value || '—'}</dd>
    </div>
);

const Block = ({ title, text }) => (
    <div className="bg-gray-50 rounded-lg p-3">
        <p className="text-[11px] font-semibold text-gray-500 mb-1">{title}</p>
        <p className="text-sm text-gray-800 whitespace-pre-line">{text}</p>
    </div>
);

export default InquiryManagement;
