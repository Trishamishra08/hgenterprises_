import React from 'react';
import ContentCrudPage from '../components/ContentCrudPage';

const DEPARTMENTS = [
    { value: 'all', label: 'All products' },
    { value: 'jewellery', label: 'Jewellery' },
    { value: 'machines', label: 'Machines' },
    { value: 'tools', label: 'Tools' },
];
const deptLabel = (v) => DEPARTMENTS.find((d) => d.value === v)?.label || 'All products';

/**
 * Admin → Marketing Banners: the "New designs & offers" image carousel shown on the
 * home page, shop page and every product page. Product pages show their own department's
 * banners first. Until at least one banner is added, the built-in jewellery offers are shown.
 */
const MarketingBannerManagement = () => (
    <ContentCrudPage
        title="Marketing Banners"
        description="Image carousel for new designs and offers, shown on the home page, shop page and every product page. Use landscape images (about 1200 × 500 px). Until you add one, the built-in offers are shown."
        endpoint="/marketing-banners"
        publicLink="/shop"
        searchKeys={['title', 'link']}
        defaults={{ department: 'all', order: 0 }}
        filterTabs={DEPARTMENTS.slice(1).map((d) => ({ value: d.value, label: d.label, match: (b) => b.department === d.value || b.department === 'all' }))}
        fields={[
            { name: 'title', label: 'Banner name', required: true, full: true, help: 'Shown to screen readers and search engines, e.g. "New laser welding machine – 10% off"' },
            { name: 'image', label: 'Banner image', type: 'image', required: true },
            { name: 'department', label: 'For', type: 'select', required: true, options: DEPARTMENTS },
            { name: 'link', label: 'Link when clicked', full: true, placeholder: '/shop?department=machines', help: 'A page on this website (starts with /) or a full https:// link. Leave empty for the Offers page.' },
            { name: 'order', label: 'Order', type: 'number', help: 'Lower numbers show first' },
        ]}
        columns={[
            { label: 'Banner', render: (b) => (
                <div className="flex items-center gap-3">
                    {b.image && <img src={b.image} alt="" className="w-24 h-10 object-cover rounded border" />}
                    <span className="font-medium text-gray-900">{b.title}</span>
                </div>
            ) },
            { label: 'For', render: (b) => deptLabel(b.department) },
            { label: 'Link', render: (b) => b.link || 'Offers page' },
            { label: 'Order', render: (b) => b.order ?? 0 },
        ]}
    />
);

export default MarketingBannerManagement;
