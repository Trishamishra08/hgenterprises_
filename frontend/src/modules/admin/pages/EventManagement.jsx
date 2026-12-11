import React from 'react';
import ContentCrudPage, { formatAdminDate } from '../components/ContentCrudPage';

const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const isUpcoming = (e) => new Date(e.endDate || e.date) >= today();

/** Admin → Events. Upcoming / past is worked out from the date automatically. */
const EventManagement = () => (
    <ContentCrudPage
        title="Events"
        description="Events move from “Upcoming” to “Past” on the website automatically once their date has passed."
        endpoint="/events"
        publicLink="/events"
        searchKeys={['title', 'location']}
        filterTabs={[
            { value: 'upcoming', label: 'Upcoming', match: isUpcoming },
            { value: 'past', label: 'Past', match: (e) => !isUpcoming(e) },
        ]}
        fields={[
            { name: 'title', label: 'Event name', required: true, full: true },
            { name: 'date', label: 'Start date', type: 'date', required: true },
            { name: 'endDate', label: 'End date', type: 'date', help: 'Optional, for multi-day events' },
            { name: 'location', label: 'Venue / location', full: true },
            { name: 'details', label: 'Details', type: 'textarea', rows: 5 },
            { name: 'link', label: 'Registration / more info link', type: 'url', full: true },
            { name: 'image', label: 'Cover photo', type: 'image' },
            { name: 'images', label: 'More photos', type: 'images' },
        ]}
        columns={[
            { label: 'Event', render: (e) => <span className="font-medium text-gray-900">{e.title}</span> },
            { label: 'Date', render: (e) => `${formatAdminDate(e.date)}${e.endDate ? ` – ${formatAdminDate(e.endDate)}` : ''}` },
            { label: 'Location', render: (e) => e.location || '—' },
            { label: 'Status', render: (e) => <span className={`text-xs px-2 py-0.5 rounded-full ${isUpcoming(e) ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{isUpcoming(e) ? 'Upcoming' : 'Past'}</span> },
        ]}
    />
);

export default EventManagement;
