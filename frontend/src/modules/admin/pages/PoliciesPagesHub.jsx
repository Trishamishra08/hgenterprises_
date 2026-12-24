import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, ExternalLink, Pencil, Loader2, ScrollText, CheckCircle2, Clock, Eye, EyeOff, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { DEFAULT_PAGE_CONTENT } from '../../../data/defaultPageContent';
import api from '../../../utils/api';

const GROUPS = [
    { key: 'policy', title: 'Store Policies', hint: 'Legal and order policies shown in the website footer.' },
    { key: 'info', title: 'Information Pages', hint: 'Care, craftsmanship and customisation pages.' },
];

const formatDateTime = (value) => {
    if (!value) return '';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

const StatusBadge = ({ saved }) => saved ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full bg-green-50 text-green-700">
        <CheckCircle2 className="w-3 h-3" /> Edited
    </span>
) : (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-600">
        <Clock className="w-3 h-3" /> Default text
    </span>
);

/**
 * Admin → Policies & Pages: one place to see and edit every policy / information page.
 * Whatever is saved here is what customers see on the matching website page.
 */
const PoliciesPagesHub = () => {
    const navigate = useNavigate();
    const [savedPages, setSavedPages] = useState({});
    const [customPolicies, setCustomPolicies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const [pagesRes, policiesRes] = await Promise.allSettled([
                api.get('/pages'),
                api.get('/policies', { params: { all: true } }),
            ]);
            if (pagesRes.status === 'fulfilled' && Array.isArray(pagesRes.value.data)) {
                setSavedPages(Object.fromEntries(pagesRes.value.data.map((p) => [p.id, p])));
            }
            if (policiesRes.status === 'fulfilled') {
                const data = policiesRes.value.data;
                setCustomPolicies(Array.isArray(data) ? data : []);
            } else {
                toast.error('Could not load your added policies. Please refresh.');
            }
            setLoading(false);
        };
        load();
    }, []);

    const toggleVisible = async (policy) => {
        try {
            const { data } = await api.put(`/policies/${policy._id}`, { isActive: !policy.isActive });
            setCustomPolicies((prev) => prev.map((p) => (p._id === data._id ? data : p)));
            toast.success(data.isActive ? 'Policy is now on the website' : 'Policy hidden from the website');
        } catch {
            toast.error('Could not update the policy');
        }
    };

    const removePolicy = async (policy) => {
        if (!window.confirm(`Delete "${policy.title}"? This cannot be undone.`)) return;
        try {
            await api.delete(`/policies/${policy._id}`);
            setCustomPolicies((prev) => prev.filter((p) => p._id !== policy._id));
            toast.success('Policy deleted');
        } catch {
            toast.error('Could not delete the policy');
        }
    };

    const pages = Object.entries(DEFAULT_PAGE_CONTENT).map(([id, page]) => ({ id, ...page, saved: savedPages[id] }));

    return (
        <div className="max-w-[1200px] mx-auto space-y-8 pb-20">
            <PageHeader
                title="Policies & Pages"
                subtitle="Add, edit, hide or delete policies. Changes appear on the website straight away."
                action={{ label: 'Add New Policy', onClick: () => navigate('/admin/pages/new') }}
            />

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-[#3E2723]" /></div>
            ) : (
                <>
                    {GROUPS.map((group) => (
                        <section key={group.key} className="space-y-3">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">{group.title}</h2>
                                <p className="text-xs text-gray-500">{group.hint}</p>
                            </div>
                            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
                                {pages.filter((p) => p.group === group.key).map((page) => (
                                    <div key={page.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <div className="p-2 bg-gray-50 rounded-lg text-[#3E2723]"><FileText className="w-4 h-4" /></div>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="font-bold text-gray-900 truncate">{page.saved?.title || page.title}</p>
                                                    <StatusBadge saved={!!page.saved} />
                                                </div>
                                                <p className="text-xs text-gray-500">
                                                    {page.path}
                                                    {page.saved && <> · Last saved {formatDateTime(page.saved.updatedAt)}{page.saved.lastUpdatedBy?.name ? ` by ${page.saved.lastUpdatedBy.name}` : ''}</>}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <a href={page.path} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-3 py-2 text-xs font-bold border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50">
                                                <ExternalLink className="w-3.5 h-3.5" /> View
                                            </a>
                                            <Link to={`/admin/pages/${page.id}`} className="flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg bg-[#3E2723] text-white hover:bg-[#5D4037]">
                                                <Pencil className="w-3.5 h-3.5" /> Edit
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                                {group.key === 'policy' && customPolicies.map((policy) => (
                                    <div key={policy._id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <div className="p-2 bg-gray-50 rounded-lg text-[#3E2723]"><ScrollText className="w-4 h-4" /></div>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="font-bold text-gray-900 truncate">{policy.title}</p>
                                                    <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-blue-50 text-blue-700">Added by you</span>
                                                    {!policy.isActive && <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-red-50 text-red-600">Hidden</span>}
                                                </div>
                                                <p className="text-xs text-gray-500">/policies/{policy.slug}{policy.updatedAt && <> · Last saved {formatDateTime(policy.updatedAt)}</>}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button type="button" onClick={() => removePolicy(policy)} title="Delete" aria-label={`Delete ${policy.title}`} className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                            <button type="button" onClick={() => toggleVisible(policy)} title={policy.isActive ? 'Hide from website' : 'Show on website'} aria-label={`${policy.isActive ? 'Hide' : 'Show'} ${policy.title}`} className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-50">
                                                {policy.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                            </button>
                                            {policy.isActive && (
                                                <a href={`/policies/${policy.slug}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-3 py-2 text-xs font-bold border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50">
                                                    <ExternalLink className="w-3.5 h-3.5" /> View
                                                </a>
                                            )}
                                            <Link to={`/admin/pages/custom/${policy._id}`} className="flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg bg-[#3E2723] text-white hover:bg-[#5D4037]">
                                                <Pencil className="w-3.5 h-3.5" /> Edit
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}

                </>
            )}
        </div>
    );
};

export default PoliciesPagesHub;
