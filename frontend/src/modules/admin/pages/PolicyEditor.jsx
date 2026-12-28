import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { ExternalLink, Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import { buildQuillModules, quillFormats } from '../../../utils/quillConfig';
import { hasRichContent } from '../../../utils/richText';
import { uploadEmbeddedImages, saveErrorMessage } from '../../../utils/editorImages';
import { getYouTubeId } from '../../../utils/youtube';
import api from '../../../utils/api';

const HUB_PATH = '/admin/pages';
const EMPTY = { title: '', content: '', youtubeUrl: '', order: 0, isActive: true };
const labelCls = 'block text-xs font-bold text-gray-700 mb-1';
const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:border-[#3E2723]';

/** Admin → Policies & Pages → Add New Policy / Edit. For policies the admin creates; built-in pages use DynamicPageEditor. */
const PolicyEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [policy, setPolicy] = useState(EMPTY);
    const [status, setStatus] = useState(id ? 'loading' : 'ready');
    const [saving, setSaving] = useState(false);
    const modules = useMemo(() => buildQuillModules({ video: true }), []);
    const set = (patch) => setPolicy((prev) => ({ ...prev, ...patch }));

    useEffect(() => {
        let cancelled = false;
        if (!id) {
            setPolicy(EMPTY);
            setStatus('ready');
            return undefined;
        }
        setStatus('loading');
        api.get('/policies', { params: { all: true } })
            .then(({ data }) => {
                if (cancelled) return;
                const found = data.find((p) => p._id === id);
                if (found) setPolicy({ ...EMPTY, ...found });
                setStatus(found ? 'ready' : 'missing');
            })
            .catch(() => { if (!cancelled) setStatus('error'); });
        return () => { cancelled = true; };
    }, [id]);

    const save = async () => {
        const title = policy.title.trim();
        const youtubeUrl = (policy.youtubeUrl || '').trim();
        if (!title) return toast.error('Please enter the policy name');
        if (youtubeUrl && !getYouTubeId(youtubeUrl)) return toast.error('Please enter a valid YouTube link');
        if (!hasRichContent(policy.content) && !youtubeUrl) return toast.error('Please write the policy content');

        setSaving(true);
        try {
            const content = await uploadEmbeddedImages(policy.content);
            const payload = { title, youtubeUrl, content, order: Number(policy.order) || 0, isActive: policy.isActive };
            if (id) await api.put(`/policies/${id}`, payload);
            else await api.post('/policies', payload);
            toast.success(payload.isActive ? 'Policy saved and live on the website' : 'Policy saved (hidden from the website)');
            navigate(HUB_PATH);
        } catch (error) {
            toast.error(saveErrorMessage(error, 'Could not save the policy'));
        } finally {
            setSaving(false);
        }
    };

    if (status === 'loading') {
        return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-[#3E2723]" /></div>;
    }
    if (status !== 'ready') {
        return (
            <div className="max-w-[1200px] mx-auto">
                <PageHeader title="Edit Policy" backPath={HUB_PATH} />
                <p className="text-sm text-gray-600">{status === 'missing' ? 'This policy no longer exists.' : 'Could not load this policy. Please refresh and try again.'}</p>
            </div>
        );
    }

    return (
        <div className="max-w-[1200px] mx-auto pb-20">
            <PageHeader
                title={id ? 'Edit Policy' : 'Add New Policy'}
                subtitle="Shown in the Policies column of the website footer"
                backPath={HUB_PATH}
            />
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-3">
                        <label htmlFor="policy-title" className={labelCls}>Policy name</label>
                        <input id="policy-title" value={policy.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Lifetime Buyback Policy" className={inputCls} />
                    </div>
                    <div>
                        <label htmlFor="policy-order" className={labelCls}>Display order</label>
                        <input id="policy-order" type="number" value={policy.order} onChange={(e) => set({ order: e.target.value })} className={inputCls} />
                    </div>
                </div>

                <div>
                    <span className={labelCls}>Policy content</span>
                    <ReactQuill theme="snow" value={policy.content} onChange={(content) => set({ content })} modules={modules} formats={quillFormats} className="policy-quill" />
                </div>

                <div>
                    <label htmlFor="policy-video" className={labelCls}>YouTube link (optional)</label>
                    <input id="policy-video" value={policy.youtubeUrl || ''} onChange={(e) => set({ youtubeUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className={inputCls} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input type="checkbox" checked={policy.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
                        Show on website
                    </label>
                    <div className="flex items-center gap-2">
                        {id && policy.isActive && (
                            <a href={`/policies/${policy.slug}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50">
                                <ExternalLink className="w-4 h-4" /> View
                            </a>
                        )}
                        <button type="button" onClick={save} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#3E2723] text-white text-sm font-bold hover:bg-[#5D4037] disabled:opacity-60">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {saving ? 'Saving…' : 'Save Policy'}
                        </button>
                    </div>
                </div>
            </div>
            <style>{'.policy-quill .ql-editor { min-height: 320px; font-size: 1rem; }'}</style>
        </div>
    );
};

export default PolicyEditor;
