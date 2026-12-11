import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, X, Save, Search, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';

/**
 * Generic admin list + form for simple content collections (stores, events, gallery, documents).
 *
 * field types: text | textarea | number | date | select | multiselect | image | file | images | url
 * field: { name, label, type, required, options:[{value,label}], placeholder, help, full, accept }
 */
const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-900 bg-white';

const toDateInput = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '');

async function uploadFile(file) {
    const fd = new FormData();
    fd.append('file', file);
    const { data } = await api.post('/upload/file', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data; // { url, fileType }
}

const Field = ({ field, value, onChange, setMany }) => {
    const [uploading, setUploading] = useState(false);
    const common = { id: field.name, className: inputCls, placeholder: field.placeholder || '' };

    const handleUpload = async (e, multiple = false) => {
        const files = Array.from(e.target.files || []);
        e.target.value = '';
        if (!files.length) return;
        setUploading(true);
        try {
            const results = [];
            for (const f of files) results.push(await uploadFile(f));
            if (multiple) onChange([...(value || []), ...results.map((r) => r.url)]);
            else {
                onChange(results[0].url);
                if (field.typeField) setMany({ [field.typeField]: results[0].fileType });
            }
            toast.success('Uploaded');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    switch (field.type) {
        case 'textarea':
            return <textarea {...common} rows={field.rows || 4} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
        case 'number':
            return <input {...common} type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />;
        case 'date':
            return <input {...common} type="date" value={toDateInput(value)} onChange={(e) => onChange(e.target.value || null)} />;
        case 'select':
            return (
                <select {...common} value={value || ''} onChange={(e) => onChange(e.target.value)}>
                    {!field.required && <option value="">—</option>}
                    {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            );
        case 'multiselect':
            return (
                <div className="flex flex-wrap gap-3 pt-1">
                    {field.options.map((o) => {
                        const checked = (value || []).includes(o.value);
                        return (
                            <label key={o.value} className="inline-flex items-center gap-2 text-sm">
                                <input type="checkbox" checked={checked} onChange={() => onChange(checked ? value.filter((v) => v !== o.value) : [...(value || []), o.value])} />
                                {o.label}
                            </label>
                        );
                    })}
                </div>
            );
        case 'image':
        case 'file': {
            const isPdf = /\.pdf($|\?)/i.test(value || '');
            return (
                <div className="flex items-center gap-3">
                    {value ? (
                        <div className="relative">
                            {field.type === 'image' || !isPdf
                                ? <img src={value} alt="" className="w-20 h-20 object-cover rounded-lg border" />
                                : <a href={value} target="_blank" rel="noopener noreferrer" className="w-20 h-20 rounded-lg border flex flex-col items-center justify-center text-[10px] text-gray-500"><FileText size={22} />PDF</a>}
                            <button type="button" onClick={() => onChange('')} className="absolute -top-2 -right-2 bg-white border rounded-full p-0.5 text-gray-500 hover:text-red-600"><X size={12} /></button>
                        </div>
                    ) : null}
                    <label className="inline-flex items-center gap-2 px-3 py-2 border border-dashed border-gray-300 rounded-lg text-sm cursor-pointer hover:bg-gray-50">
                        <Upload size={15} /> {uploading ? 'Uploading…' : value ? 'Replace' : 'Upload'}
                        <input type="file" className="hidden" accept={field.accept || (field.type === 'image' ? 'image/*' : 'application/pdf,image/*')} onChange={(e) => handleUpload(e)} disabled={uploading} />
                    </label>
                </div>
            );
        }
        case 'images':
            return (
                <div className="flex flex-wrap gap-2 items-center">
                    {(value || []).map((src, i) => (
                        <div key={i} className="relative">
                            <img src={src} alt="" className="w-16 h-16 object-cover rounded-lg border" />
                            <button type="button" onClick={() => onChange(value.filter((_, idx) => idx !== i))} className="absolute -top-2 -right-2 bg-white border rounded-full p-0.5 text-gray-500 hover:text-red-600"><X size={12} /></button>
                        </div>
                    ))}
                    <label className="w-16 h-16 border border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-50 text-gray-400">
                        {uploading ? '…' : <Plus size={18} />}
                        <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleUpload(e, true)} disabled={uploading} />
                    </label>
                </div>
            );
        default:
            return <input {...common} type={field.type === 'url' ? 'url' : 'text'} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    }
};

const ContentCrudPage = ({
    title,
    description,
    endpoint,               // e.g. '/stores'
    fields,
    defaults = {},
    columns,                // [{ label, render(item) }]
    searchKeys = ['title'],
    filterTabs,             // optional [{ value, label, match(item) }]
    publicLink,
    listParams,             // optional query for the admin list, e.g. { group: 'catalogue' }
}) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null); // null | {} (new) | item
    const [saving, setSaving] = useState(false);
    const [q, setQ] = useState('');
    const [tab, setTab] = useState('all');

    const load = () => {
        setLoading(true);
        api.get(`${endpoint}/admin/all`, { params: listParams })
            .then((r) => setItems(r.data))
            .catch(() => toast.error('Could not load'))
            .finally(() => setLoading(false));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(load, [endpoint, JSON.stringify(listParams || {})]);

    const visible = useMemo(() => {
        const needle = q.trim().toLowerCase();
        const activeTab = filterTabs?.find((t) => t.value === tab);
        return items.filter((it) => (!activeTab || activeTab.match(it))
            && (!needle || searchKeys.some((k) => String(it[k] || '').toLowerCase().includes(needle))));
    }, [items, q, tab, filterTabs, searchKeys]);

    const save = async (e) => {
        e.preventDefault();
        const missing = fields.find((f) => f.required && (editing[f.name] === undefined || editing[f.name] === '' || editing[f.name] === null));
        if (missing) return toast.error(`${missing.label} is required`);
        setSaving(true);
        try {
            if (editing._id) await api.put(`${endpoint}/${editing._id}`, editing);
            else await api.post(endpoint, editing);
            toast.success('Saved');
            setEditing(null);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const remove = async (item) => {
        if (!window.confirm('Delete this item? This cannot be undone.')) return;
        try {
            await api.delete(`${endpoint}/${item._id}`);
            toast.success('Deleted');
            load();
        } catch {
            toast.error('Delete failed');
        }
    };

    const toggleActive = async (item) => {
        try {
            await api.put(`${endpoint}/${item._id}`, { isActive: !item.isActive });
            load();
        } catch {
            toast.error('Update failed');
        }
    };

    return (
        <div className="space-y-5 max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
                    {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
                </div>
                <div className="flex gap-2">
                    {publicLink && (
                        <a href={publicLink} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-sm font-medium hover:bg-gray-50">
                            View on website
                        </a>
                    )}
                    <button onClick={() => setEditing({ isActive: true, ...defaults })} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium">
                        <Plus size={16} /> Add new
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white w-64" />
                </div>
                {filterTabs && (
                    <div className="flex flex-wrap gap-1">
                        {[{ value: 'all', label: 'All' }, ...filterTabs].map((t) => (
                            <button key={t.value} onClick={() => setTab(t.value)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${tab === t.value ? 'bg-gray-900 text-white border-gray-900' : 'bg-white border-gray-300 text-gray-600'}`}>
                                {t.label} ({t.value === 'all' ? items.length : items.filter(t.match).length})
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                        <tr>
                            {columns.map((c) => <th key={c.label} className="px-4 py-3 font-medium">{c.label}</th>)}
                            <th className="px-4 py-3 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-gray-400">Loading…</td></tr>
                        ) : visible.length === 0 ? (
                            <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-gray-400">Nothing here yet. Click “Add new”.</td></tr>
                        ) : visible.map((item) => (
                            <tr key={item._id} className={`border-t border-gray-100 ${item.isActive === false ? 'opacity-50' : ''}`}>
                                {columns.map((c) => <td key={c.label} className="px-4 py-3 align-middle">{c.render(item)}</td>)}
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <button title={item.isActive === false ? 'Hidden — click to show' : 'Visible — click to hide'} onClick={() => toggleActive(item)} className="p-2 text-gray-500 hover:text-gray-900">
                                        {item.isActive === false ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                    <button title="Edit" onClick={() => setEditing({ ...item })} className="p-2 text-gray-500 hover:text-gray-900"><Pencil size={16} /></button>
                                    <button title="Delete" onClick={() => remove(item)} className="p-2 text-gray-400 hover:text-red-600"><Trash2 size={16} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {editing && (
                <div className="fixed inset-0 z-[200] bg-black/40 flex items-start justify-center overflow-y-auto p-4" onClick={() => setEditing(null)}>
                    <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="bg-white rounded-xl w-full max-w-2xl my-8 p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold">{editing._id ? 'Edit' : 'Add new'}</h2>
                            <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-900"><X size={20} /></button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {fields.map((f) => (
                                <div key={f.name} className={f.full || ['textarea', 'images', 'multiselect'].includes(f.type) ? 'md:col-span-2' : ''}>
                                    <label htmlFor={f.name} className="block text-xs font-medium text-gray-600 mb-1">
                                        {f.label}{f.required && <span className="text-red-500"> *</span>}
                                    </label>
                                    <Field
                                        field={f}
                                        value={editing[f.name]}
                                        onChange={(v) => setEditing((prev) => ({ ...prev, [f.name]: v }))}
                                        setMany={(patch) => setEditing((prev) => ({ ...prev, ...patch }))}
                                    />
                                    {f.help && <p className="text-[11px] text-gray-400 mt-1">{f.help}</p>}
                                </div>
                            ))}
                        </div>
                        <label className="inline-flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={editing.isActive !== false} onChange={(e) => setEditing((p) => ({ ...p, isActive: e.target.checked }))} />
                            Show on website
                        </label>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-lg border border-gray-300 text-sm">Cancel</button>
                            <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium disabled:opacity-50">
                                <Save size={15} /> {saving ? 'Saving…' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export const formatAdminDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export default ContentCrudPage;
