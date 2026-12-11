import React, { useEffect, useState } from 'react';
import { FileText, Download, Eye } from 'lucide-react';
import api from '../../../utils/api';
import PageShell, { Tabs, EmptyState, formatDate } from '../components/PageShell';

export const DOCUMENT_GROUPS = {
    catalogue: {
        eyebrow: 'Browse & download',
        title: 'Catalogue',
        accent: 'Book',
        intro: 'Download our latest catalogues for jewellery, jewellery machinery, and tools & accessories.',
        sections: [
            { id: 'jewellery-collection', label: 'Jewellery Collection' },
            { id: 'jewellery-machinery', label: 'Jewellery Machinery' },
            { id: 'tools-accessories', label: 'Jewellery Tools & Accessories' },
        ],
    },
    company: {
        eyebrow: 'Trust & transparency',
        title: 'Company Documents',
        accent: '& Certifications',
        intro: 'Our certificates, legal & compliance documents and brand certifications.',
        sections: [
            { id: 'certificates-documents', label: 'Certificates & Documents' },
            { id: 'legal-compliance', label: 'Legal & Compliance Documents' },
            { id: 'brand-certifications', label: 'Company & Brand Certificates' },
        ],
    },
};

/** Shared page for /catalogue and /company-documents. */
const DocumentsPage = ({ group = 'catalogue' }) => {
    const config = DOCUMENT_GROUPS[group];
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(config.sections[0].id);

    useEffect(() => {
        setLoading(true);
        setTab(config.sections[0].id);
        api.get('/documents', { params: { group } })
            .then((r) => setDocs(r.data))
            .catch(() => setDocs([]))
            .finally(() => setLoading(false));
    }, [group, config.sections]);

    const visible = docs.filter((d) => d.section === tab);
    const tabs = config.sections.map((s) => ({ ...s, count: docs.filter((d) => d.section === s.id).length }));

    return (
        <PageShell eyebrow={config.eyebrow} title={config.title} accent={config.accent} intro={config.intro}>
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
            {loading ? <EmptyState>Loading…</EmptyState> : visible.length === 0 ? <EmptyState>Documents for this section will be added soon.</EmptyState> : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map((doc) => {
                        const isPdf = doc.fileType === 'pdf' || /\.pdf($|\?)/i.test(doc.fileUrl);
                        const preview = doc.thumbnail || (!isPdf ? doc.fileUrl : '');
                        return (
                            <article key={doc._id} className="border border-zinc-200 bg-white flex flex-col">
                                <div className="aspect-[4/3] bg-[#FDF5F6] flex items-center justify-center overflow-hidden">
                                    {preview
                                        ? <img src={preview} alt={doc.title} loading="lazy" className="w-full h-full object-cover" />
                                        : <FileText className="w-14 h-14 text-[#8B4356]/40" strokeWidth={1.2} />}
                                </div>
                                <div className="p-4 flex-1 flex flex-col gap-1.5">
                                    <h2 className="font-serif text-lg text-zinc-900 leading-snug">{doc.title}</h2>
                                    {doc.date && <p className="text-[11px] text-zinc-400">{formatDate(doc.date)}</p>}
                                    {doc.description && <p className="text-[12.5px] text-zinc-600 leading-relaxed">{doc.description}</p>}
                                    <div className="flex gap-2 pt-3 mt-auto">
                                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 border border-zinc-300 text-[10.5px] font-bold uppercase tracking-widest text-zinc-700 hover:border-[#8B4356]">
                                            <Eye className="w-3.5 h-3.5" /> View
                                        </a>
                                        <a href={doc.fileUrl} download target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 bg-[#8B4356] text-white text-[10.5px] font-bold uppercase tracking-widest hover:bg-[#7a394b]">
                                            <Download className="w-3.5 h-3.5" /> Download
                                        </a>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </PageShell>
    );
};

export default DocumentsPage;
