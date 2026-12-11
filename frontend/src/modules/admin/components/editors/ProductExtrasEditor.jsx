import React, { useEffect, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import api from '../../../../utils/api';

const inputCls = 'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-gray-900 bg-white disabled:bg-gray-50';
const btnCls = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-gray-300 text-xs font-medium hover:bg-gray-50 disabled:opacity-40';

// Starting rows for machines/tools, from the client's water-jet machine sample
const SPEC_TEMPLATE = ['Product Type', 'General Use', 'Material', 'Weight (kg)', 'Air Pressure', 'Power Supply', 'Dimension (L×W×H)', 'Main Domestic Market'];

/** Reorderable list of row objects with a small header. */
const RowList = ({ title, help, rows, onChange, disabled, empty, render, actions }) => {
    const move = (i, d) => {
        const next = [...rows];
        const j = i + d;
        if (j < 0 || j >= next.length) return;
        [next[i], next[j]] = [next[j], next[i]];
        onChange(next);
    };
    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">{title}</p>
                    {help && <p className="text-[11px] text-gray-400">{help}</p>}
                </div>
                {!disabled && <div className="flex gap-2">{actions}</div>}
            </div>
            {rows.length === 0 && <p className="text-xs text-gray-400 border border-dashed border-gray-200 rounded-md p-3 text-center">{empty}</p>}
            {rows.map((row, i) => (
                <div key={i} className="flex gap-2 items-start">
                    <div className="flex-1 grid gap-2">{render(row, (patch) => onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r))))}</div>
                    {!disabled && (
                        <div className="flex flex-col gap-0.5 pt-1">
                            <button type="button" title="Move up" onClick={() => move(i, -1)} className="text-gray-400 hover:text-gray-900"><ArrowUp size={13} /></button>
                            <button type="button" title="Move down" onClick={() => move(i, 1)} className="text-gray-400 hover:text-gray-900"><ArrowDown size={13} /></button>
                        </div>
                    )}
                    {!disabled && (
                        <button type="button" title="Remove" onClick={() => onChange(rows.filter((_, idx) => idx !== i))} className="pt-2 text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                    )}
                </div>
            ))}
        </div>
    );
};

/**
 * Extra product fields: custom specifications (machines/tools), Key Design Elements,
 * flexible pricing plans, stores carrying the design and the Try-at-Home flag.
 */
const ProductExtrasEditor = ({ formData, setFormData, disabled }) => {
    const [stores, setStores] = useState([]);
    useEffect(() => {
        api.get('/stores/admin/all').then((r) => setStores(r.data)).catch(() => setStores([]));
    }, []);

    const set = (key) => (value) => setFormData((prev) => ({ ...prev, [key]: value }));
    const isJewellery = (formData.department || 'jewellery') === 'jewellery';
    const specs = Array.isArray(formData.specifications) ? formData.specifications : [];
    const elements = formData.designElements || [];
    const plans = formData.plans || [];
    const picked = (formData.availableInStores || []).map(String);

    return (
        <div className="space-y-8">
            {!isJewellery && (
                <RowList
                    title="Product Specifications"
                    help="Shown as the “Technical Specifications” table on the product page. Add any rows you need."
                    rows={specs}
                    onChange={set('specifications')}
                    disabled={disabled}
                    empty="No specifications yet."
                    actions={(
                        <>
                            {specs.length === 0 && (
                                <button type="button" className={btnCls} onClick={() => set('specifications')(SPEC_TEMPLATE.map((label) => ({ label, value: '' })))}>
                                    Use machine template
                                </button>
                            )}
                            <button type="button" className={btnCls} onClick={() => set('specifications')([...specs, { label: '', value: '' }])}><Plus size={13} /> Add row</button>
                        </>
                    )}
                    render={(row, update) => (
                        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2">
                            <input className={inputCls} placeholder="Label (e.g. Power Supply)" value={row.label || ''} onChange={(e) => update({ label: e.target.value })} disabled={disabled} />
                            <input className={inputCls} placeholder="Value (e.g. 230V, 50Hz, 1 phase)" value={row.value || ''} onChange={(e) => update({ value: e.target.value })} disabled={disabled} />
                        </div>
                    )}
                />
            )}

            <RowList
                title="Key Design Elements"
                help="Bullet points shown under the description, e.g. “Closure Mechanics: secure hinged click-top”."
                rows={elements}
                onChange={set('designElements')}
                disabled={disabled}
                empty="No design elements yet."
                actions={<button type="button" className={btnCls} onClick={() => set('designElements')([...elements, { title: '', text: '' }])}><Plus size={13} /> Add point</button>}
                render={(row, update) => (
                    <>
                        <input className={inputCls} placeholder="Heading (e.g. Setting & Silhouette)" value={row.title || ''} onChange={(e) => update({ title: e.target.value })} disabled={disabled} />
                        <textarea className={inputCls} rows={2} placeholder="Description" value={row.text || ''} onChange={(e) => update({ text: e.target.value })} disabled={disabled} />
                    </>
                )}
            />

            <RowList
                title="Flexible Pricing / Subscription Plans"
                help="Plans customers can enquire about on the product page. Leave “Monthly amount” as 0 to calculate it from the price."
                rows={plans}
                onChange={set('plans')}
                disabled={disabled}
                empty="No plans. (Jewellery always shows the 10+1 Monthly Plan button.)"
                actions={(
                    <>
                        {plans.length === 0 && (
                            <button type="button" className={btnCls} onClick={() => set('plans')([{ name: 'Gold Mine 10+1', months: 10, monthlyAmount: 0, benefit: 'Pay 10 instalments, enjoy 100% savings on the 11th month', note: '' }])}>
                                Add 10+1 plan
                            </button>
                        )}
                        <button type="button" className={btnCls} onClick={() => set('plans')([...plans, { name: '', months: 12, monthlyAmount: 0, benefit: '', note: '' }])}><Plus size={13} /> Add plan</button>
                    </>
                )}
                render={(row, update) => (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_90px_130px] gap-2">
                            <input className={inputCls} placeholder="Plan name (e.g. 12 Month EMI)" value={row.name || ''} onChange={(e) => update({ name: e.target.value })} disabled={disabled} />
                            <input className={inputCls} type="number" min="0" placeholder="Months" title="Number of instalments" value={row.months ?? ''} onChange={(e) => update({ months: Number(e.target.value) || 0 })} disabled={disabled} />
                            <input className={inputCls} type="number" min="0" placeholder="Monthly ₹" title="Monthly amount (0 = auto)" value={row.monthlyAmount ?? ''} onChange={(e) => update({ monthlyAmount: Number(e.target.value) || 0 })} disabled={disabled} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input className={inputCls} placeholder="Benefit (e.g. 11th month free)" value={row.benefit || ''} onChange={(e) => update({ benefit: e.target.value })} disabled={disabled} />
                            <input className={inputCls} placeholder="Note (optional)" value={row.note || ''} onChange={(e) => update({ note: e.target.value })} disabled={disabled} />
                        </div>
                    </>
                )}
            />

            <div className="space-y-2">
                <p className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">Available in stores</p>
                <p className="text-[11px] text-gray-400">Tick the stores where customers can see this design. Leave all unticked to show every store that carries this department.</p>
                {stores.length === 0 ? (
                    <p className="text-xs text-gray-400">No stores yet — add them in Admin → Stores.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {stores.map((s) => {
                            const checked = picked.includes(String(s._id));
                            return (
                                <label key={s._id} className={`flex items-center gap-2 text-sm p-2 border rounded-md ${checked ? 'border-gray-900 bg-gray-50' : 'border-gray-200'} ${disabled ? 'pointer-events-none' : 'cursor-pointer'}`}>
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => set('availableInStores')(checked ? picked.filter((id) => id !== String(s._id)) : [...picked, String(s._id)])}
                                    />
                                    <span className="truncate">{s.name} <span className="text-gray-400">· {s.city}</span></span>
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>

            <label className={`flex items-center gap-3 p-3 border rounded-lg ${formData.tryAtHome ? 'border-gray-900 bg-gray-50' : 'border-gray-200'} ${disabled ? 'pointer-events-none' : 'cursor-pointer'}`}>
                <input type="checkbox" checked={Boolean(formData.tryAtHome)} onChange={(e) => set('tryAtHome')(e.target.checked)} className="w-4 h-4" />
                <span className="text-sm">
                    Available for <strong>Try at Home</strong>
                    <span className="block text-[11px] text-gray-400">Listed on the website’s “Try at Home” collection</span>
                </span>
            </label>
        </div>
    );
};

/** Drop empty rows before saving. */
export const cleanProductExtras = (data) => ({
    specifications: (Array.isArray(data.specifications) ? data.specifications : [])
        .map((s) => ({ label: String(s.label || '').trim(), value: String(s.value || '').trim() }))
        .filter((s) => s.label && s.value),
    designElements: (data.designElements || [])
        .map((e) => ({ title: String(e.title || '').trim(), text: String(e.text || '').trim() }))
        .filter((e) => e.title || e.text),
    plans: (data.plans || [])
        .filter((p) => String(p.name || '').trim())
        .map((p) => ({ ...p, name: p.name.trim(), months: Number(p.months) || 0, monthlyAmount: Number(p.monthlyAmount) || 0 })),
    availableInStores: data.availableInStores || [],
    tryAtHome: Boolean(data.tryAtHome),
});

export default ProductExtrasEditor;
