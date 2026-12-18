import React from 'react';
import ContentCrudPage from '../components/ContentCrudPage';

const DEPARTMENTS = [
    { value: 'jewellery', label: 'Jewellery' },
    { value: 'machines', label: 'Machines' },
    { value: 'tools', label: 'Tools' },
];

/**
 * Admin → Testimonials: customer feedback for the home page "Customer Testimonials" section.
 * Product reviews (Admin → Reviews) are shown on the product pages, not here.
 */
const TestimonialManagement = () => (
    <ContentCrudPage
        title="Testimonials"
        description="Customer feedback shown in the home page “Customer Testimonials” section. Only entries switched on here are shown (product reviews appear on the product pages). Entries marked “Sample” are examples and start hidden: replace the name and text with a real customer's words, then show them."
        endpoint="/testimonials"
        publicLink="/"
        searchKeys={['name', 'text']}
        defaults={{ order: 0 }}
        filterTabs={[
            { value: 'shown', label: 'On website', match: (t) => t.isActive !== false },
            { value: 'hidden', label: 'Hidden', match: (t) => t.isActive === false },
            { value: 'sample', label: 'Samples', match: (t) => t.isSample },
        ]}
        fields={[
            { name: 'name', label: 'Customer name', required: true },
            { name: 'department', label: 'Bought from', type: 'select', options: DEPARTMENTS },
            { name: 'text', label: 'What the customer said', type: 'textarea', required: true },
            { name: 'image', label: 'Photo', type: 'image', help: 'Customer or product photo (square works best). Optional.' },
            { name: 'order', label: 'Order', type: 'number', help: 'Lower numbers show first' },
        ]}
        columns={[
            { label: 'Customer', render: (t) => (
                <div className="flex items-center gap-3">
                    {t.image && <img src={t.image} alt="" className="w-10 h-10 object-cover rounded border" />}
                    <span className="font-medium text-gray-900">{t.name}</span>
                    {t.isSample && <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">Sample</span>}
                </div>
            ) },
            { label: 'Testimonial', render: (t) => <span className="line-clamp-2 max-w-md text-gray-600">{t.text}</span> },
            { label: 'Bought from', render: (t) => DEPARTMENTS.find((d) => d.value === t.department)?.label || '—' },
            { label: 'Status', render: (t) => (t.isActive === false ? 'Hidden' : 'On website') },
        ]}
    />
);

export default TestimonialManagement;
