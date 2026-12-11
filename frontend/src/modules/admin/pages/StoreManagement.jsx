import React from 'react';
import ContentCrudPage from '../components/ContentCrudPage';

const DEPARTMENTS = [
    { value: 'jewellery', label: 'Jewellery' },
    { value: 'machines', label: 'Machines' },
    { value: 'tools', label: 'Tools' },
];

/** Admin → Stores: powers the Store Locator and "Available in stores near you" on product pages. */
const StoreManagement = () => (
    <ContentCrudPage
        title="Stores"
        description="Stores appear in the Store Locator and under “Available in stores near you” on product pages (matched by pincode)."
        endpoint="/stores"
        publicLink="/stores"
        searchKeys={['name', 'city', 'pincode', 'address']}
        defaults={{ departments: [], order: 0 }}
        fields={[
            { name: 'name', label: 'Store name', required: true, placeholder: 'Vashi – Inorbit Mall' },
            { name: 'city', label: 'City', required: true, placeholder: 'Navi Mumbai' },
            { name: 'address', label: 'Address', type: 'textarea', rows: 2, full: true },
            { name: 'state', label: 'State', placeholder: 'Maharashtra' },
            { name: 'pincode', label: 'Pincode', required: true, placeholder: '400703', help: 'Used to find the nearest store for customers' },
            { name: 'phone', label: 'Phone number' },
            { name: 'whatsapp', label: 'WhatsApp number', help: 'Leave empty to use the phone number' },
            { name: 'email', label: 'Email' },
            { name: 'timings', label: 'Timings', placeholder: '10:30 AM – 9:30 PM, all days' },
            { name: 'mapLink', label: 'Google Maps link', type: 'url', full: true },
            { name: 'departments', label: 'Products on display', type: 'multiselect', options: DEPARTMENTS, help: 'Leave all unticked if the store carries everything' },
            { name: 'image', label: 'Store photo', type: 'image' },
            { name: 'order', label: 'Display order', type: 'number' },
        ]}
        columns={[
            { label: 'Store', render: (s) => <div><p className="font-medium text-gray-900">{s.name}</p><p className="text-xs text-gray-500">{s.address}</p></div> },
            { label: 'City / Pincode', render: (s) => `${s.city}${s.pincode ? ` – ${s.pincode}` : ''}` },
            { label: 'Contact', render: (s) => <span className="text-xs">{s.phone || '—'}{s.whatsapp ? ` · WA ${s.whatsapp}` : ''}</span> },
            { label: 'Products', render: (s) => (s.departments?.length ? s.departments.join(', ') : 'All') },
        ]}
    />
);

export default StoreManagement;
