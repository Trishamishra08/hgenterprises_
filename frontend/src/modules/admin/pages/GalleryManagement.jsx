import React from 'react';
import ContentCrudPage, { formatAdminDate } from '../components/ContentCrudPage';
import { GALLERY_CATEGORIES } from '../../user/pages/GalleryPage';

const OPTIONS = GALLERY_CATEGORIES.map((c) => ({ value: c.id, label: c.label }));
const labelOf = (id) => OPTIONS.find((o) => o.value === id)?.label || id;

/** Admin → Gallery: customers & clients, factory, exhibitions, management & team. */
const GalleryManagement = () => (
    <ContentCrudPage
        title="Gallery"
        description="Photos are shown on the Gallery page, grouped by category."
        endpoint="/gallery"
        publicLink="/gallery"
        searchKeys={['title', 'details']}
        defaults={{ category: OPTIONS[0].value, order: 0 }}
        filterTabs={OPTIONS.map((o) => ({ value: o.value, label: o.label, match: (g) => g.category === o.value }))}
        fields={[
            { name: 'image', label: 'Photo', type: 'image', required: true },
            { name: 'category', label: 'Category', type: 'select', required: true, options: OPTIONS },
            { name: 'title', label: 'Title' },
            { name: 'date', label: 'Date', type: 'date' },
            { name: 'details', label: 'Details', type: 'textarea', rows: 3 },
            { name: 'order', label: 'Display order', type: 'number' },
        ]}
        columns={[
            { label: 'Photo', render: (g) => <img src={g.image} alt="" className="w-14 h-14 object-cover rounded-lg border" /> },
            { label: 'Title', render: (g) => g.title || '—' },
            { label: 'Category', render: (g) => labelOf(g.category) },
            { label: 'Date', render: (g) => formatAdminDate(g.date) },
        ]}
    />
);

export default GalleryManagement;
