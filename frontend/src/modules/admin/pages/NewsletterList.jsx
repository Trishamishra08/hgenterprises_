import React, { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';

/** Admin → Newsletter: emails collected from the footer "Subscribe" box. */
const NewsletterList = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = () => api.get('/newsletter/admin/all').then((r) => setItems(r.data)).catch(() => toast.error('Could not load')).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const exportCsv = () => {
        const rows = [['Email', 'Subscribed on', 'Source'], ...items.map((i) => [i.email, new Date(i.createdAt).toLocaleString('en-IN'), i.source])];
        const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    const remove = async (id) => {
        if (!window.confirm('Remove this subscriber?')) return;
        await api.delete(`/newsletter/admin/${id}`).catch(() => toast.error('Delete failed'));
        load();
    };

    return (
        <div className="space-y-5 max-w-4xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Newsletter subscribers</h1>
                    <p className="text-sm text-gray-500 mt-1">{items.length} email{items.length === 1 ? '' : 's'} from the website footer.</p>
                </div>
                <button onClick={exportCsv} disabled={!items.length} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium disabled:opacity-50">
                    <Download size={16} /> Export CSV
                </button>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                        <tr><th className="px-4 py-3">Email</th><th className="px-4 py-3">Subscribed on</th><th className="px-4 py-3" /></tr>
                    </thead>
                    <tbody>
                        {loading ? <tr><td colSpan={3} className="px-4 py-10 text-center text-gray-400">Loading…</td></tr>
                            : items.length === 0 ? <tr><td colSpan={3} className="px-4 py-10 text-center text-gray-400">No subscribers yet.</td></tr>
                                : items.map((i) => (
                                    <tr key={i._id} className="border-t border-gray-100">
                                        <td className="px-4 py-3">{i.email}</td>
                                        <td className="px-4 py-3 text-gray-500">{new Date(i.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                                        <td className="px-4 py-3 text-right"><button onClick={() => remove(i._id)} className="p-2 text-gray-400 hover:text-red-600" title="Remove"><Trash2 size={16} /></button></td>
                                    </tr>
                                ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default NewsletterList;
