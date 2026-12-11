import React from 'react';
import ContentCrudPage, { formatAdminDate } from '../components/ContentCrudPage';
import { DOCUMENT_GROUPS } from '../../user/pages/DocumentsPage';

/** Admin → Catalogue Book / Company Documents (PDF or image uploads). */
const DocumentManagement = ({ group = 'catalogue' }) => {
    const config = DOCUMENT_GROUPS[group];
    const options = config.sections.map((s) => ({ value: s.id, label: s.label }));
    const labelOf = (id) => options.find((o) => o.value === id)?.label || id;
    const isCatalogue = group === 'catalogue';

    return (
        <ContentCrudPage
            key={group}
            title={isCatalogue ? 'Catalogue Book' : 'Company Documents & Certifications'}
            description={isCatalogue
                ? 'Upload catalogue PDFs for jewellery, machinery and tools. Customers can view and download them.'
                : 'Upload certificates, legal & compliance documents and brand certifications (PDF or image).'}
            endpoint="/documents"
            listParams={{ group }}
            publicLink={isCatalogue ? '/catalogue' : '/company-documents'}
            searchKeys={['title', 'description']}
            defaults={{ group, section: options[0].value, order: 0 }}
            filterTabs={[
                ...options.map((o) => ({ value: o.value, label: o.label, match: (d) => d.section === o.value })),
            ]}
            fields={[
                { name: 'title', label: 'Title', required: true, full: true },
                { name: 'section', label: 'Section', type: 'select', required: true, options },
                { name: 'date', label: 'Date', type: 'date' },
                { name: 'fileUrl', label: 'File (PDF or image, max 25 MB)', type: 'file', required: true, typeField: 'fileType' },
                { name: 'thumbnail', label: 'Cover image (optional)', type: 'image' },
                { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
                { name: 'order', label: 'Display order', type: 'number' },
            ]}
            columns={[
                { label: 'Title', render: (d) => <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-gray-900 hover:underline">{d.title}</a> },
                { label: 'Section', render: (d) => labelOf(d.section) },
                { label: 'Type', render: (d) => (d.fileType || (/\.pdf/i.test(d.fileUrl) ? 'pdf' : 'image')).toUpperCase() },
                { label: 'Date', render: (d) => formatAdminDate(d.date) },
            ]}
        />
    );
};

export default DocumentManagement;
