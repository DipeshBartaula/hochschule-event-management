import React, { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthProvider';
import { getSidebarItems } from '../config/sidebarConfig';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import CreateEventForm from '../components/dashboard/CreateEventForm';
import AnalyticsView from '../components/dashboard/AnalyticsView';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import OrganizerEvents from '../components/dashboard/OrganizerEvents';
import TicketVerifier from '../components/dashboard/OrganizerTicketVerifier';
import apiService from '../services/api';
import { CATEGORY_LABEL_BY_ID } from '../config/categories';
import Swal from 'sweetalert2';
import ChatContainer from '../features/chat/components/ChatContainer';

const OrganizerDashboard = () => {
    const location = useLocation();
    const { user } = useAuth();
    const { events, setEvents, addEvent, updateEvent, deleteEvent } = useEvents();
    const [statusFilter, setStatusFilter] = useState('')
    const [searchParams, setSearchParams] = useSearchParams();
    const initialView = searchParams.get('tab') || location.state?.activeView || 'dashboard';

    const [activeView, setActiveView] = useState(initialView);

    useEffect(() => {
        const currentTab = searchParams.get('tab');
        if (currentTab && currentTab !== activeView) {
            setActiveView(currentTab);
        }
    }, [searchParams]);

    useEffect(() => {
        setSearchParams({ tab: activeView });
    }, [activeView, setSearchParams]);

    const [activeChatData, setActiveChatData] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingEvent, setEditingEvent] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const organizerMenuItems = getSidebarItems(user);

    const FILE_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'https://gdsd-project-group-3.onrender.com';
    const DEFAULT_BANNER = `${FILE_BASE}/event-banner/default-event-banner.svg`;
    const formatTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        const hh = String(date.getUTCHours()).padStart(2, '0');
        const mm = String(date.getUTCMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    };
    useEffect(() => {
        const loadEvents = async () => {
            setLoading(true);
            try {
                const response = await apiService.ownerEvents({
                    search: searchTerm,
                    status: statusFilter || undefined,
                    pageSize: 50
                });

                const items = apiService.normalizeEvents(response.data || []);

                setEvents(items);
            } catch (err) {
                console.error('Failed to load owner events', err);
            } finally {
                setLoading(false);
            }
        };

        loadEvents();
    }, [statusFilter, searchTerm]);

    const eventData = (e) => ({
        eventId: e.event_id,
        eventName: e.title,
        eventTitle: e.title,
        eventDescription: e.description,
        category: CATEGORY_LABEL_BY_ID[e.category_id] || 'other',
        eventDate: e.event_date?.split('T')[0],
        location: e.location,
        eventThumbnail: e.event_banner ? `${FILE_BASE}/${e.event_banner}` : DEFAULT_BANNER,
        status: e.status,
        organizerName: e.organizer_name,
        owner_id: e.owner_id,
        disapprovalReason: e.disapproval_reason,
        eventStartTime: formatTime(e.event_start_time),
        eventEndTime: formatTime(e.event_end_time),
        maxParticipants: e.max_participants,
        specialArrangements: e.special_arrangements || 'No Special Arrangements',
        petsAllowed: e.pets_allowed ? 'Pets Allowed' : 'Pets Not Allowed',
    });

    const handleSubmitEvent = async (formData) => {
        try {
            if (editingEvent) {
                const updated = await apiService.updateEvent(editingEvent.eventId, formData);
                updateEvent(eventData(updated));

                // Sync activities (create/update/delete)
                const eventId = editingEvent.eventId;
                const newActs = Array.isArray(formData?.activities) ? formData.activities : [];
                const oldActs = Array.isArray(formData?.initialActivities) ? formData.initialActivities : [];
                const oldIds = new Set(oldActs.map((a) => a.activity_id).filter(Boolean));
                const newIds = new Set(newActs.map((a) => a.activity_id).filter(Boolean));

                // delete removed
                for (const oldId of oldIds) {
                    if (!newIds.has(oldId)) {
                        try {
                            await apiService.deleteEventActivity(eventId, oldId);
                        } catch (e) {
                            e.activityAction = 'delete';
                            e.activityId = oldId;
                            throw e;
                        }
                    }
                }

                // Detect if there were any activity changes so we can treat this as a real update
                const oldById = new Map(oldActs.filter(a => a?.activity_id).map(a => [a.activity_id, a]));
                let activitiesChanged = false;
                for (const oldId of oldIds) {
                    if (!newIds.has(oldId)) activitiesChanged = true;
                }
                for (const a of newActs) {
                    if (!a.activity_id) {
                        activitiesChanged = true;
                        break;
                    }
                    const prev = oldById.get(a.activity_id);
                    if (!prev) {
                        activitiesChanged = true;
                        break;
                    }
                    const keys = ['title', 'startTime', 'endTime', 'description', 'speaker'];
                    for (const k of keys) {
                        if ((prev?.[k] || '') !== (a?.[k] || '')) {
                            activitiesChanged = true;
                            break;
                        }
                    }
                    if (activitiesChanged) break;
                }
                // upsert current
                for (let i = 0; i < newActs.length; i++) {
                    const a = newActs[i];
                    try {
                        if (a.activity_id) {
                            const prev = oldActs.find((x) => x?.activity_id === a.activity_id);
                            const keys = ['title', 'startTime', 'endTime', 'description', 'speaker'];
                            const changed = !prev || keys.some((k) => (prev?.[k] || '') !== (a?.[k] || ''));
                            if (changed) {
                                await apiService.updateEventActivity(eventId, a.activity_id, a);
                            }
                        } else {
                            await apiService.createEventActivity(eventId, a);
                        }
                    } catch (e) {
                        e.activityIndex = i;
                        e.activityTitle = a?.title;
                        e.activityAction = a.activity_id ? 'update' : 'create';
                        e.activityId = a.activity_id;
                        throw e;
                    }
                }

                // Refresh event from API so status changes (e.g., Disapproved -> Pending) are reflected
                try {
                    const fresh = await apiService.getEvent(eventId);
                    updateEvent(eventData(fresh));
                } catch (e) {
                    console.warn('Failed to refresh event after update:', e);
                }

                const notice = updated?.notice;
                Swal.fire({
                    title: (notice && !activitiesChanged) ? 'No changes made' : 'Success!',
                    text: (notice && !activitiesChanged) ? notice : 'Event updated successfully.',
                    icon: (notice && !activitiesChanged) ? 'info' : 'success',
                    confirmButtonColor: '#000000'
                });
            } else {
                const created = await apiService.createEvent(formData);
                const createdEventId = created?.event_id ?? created?.eventId;

                // Create nested activities (required for new events)
                const activities = Array.isArray(formData?.activities) ? formData.activities : [];
                if (!createdEventId) {
                    throw new Error('Failed to create event: missing event ID from server response.');
                }
                if (activities.length > 0) {
                    try {
                        // Create sequentially to avoid partial failures being harder to diagnose/rollback
                        for (let i = 0; i < activities.length; i++) {
                            const a = activities[i];
                            try {
                                await apiService.createEventActivity(createdEventId, a);
                            } catch (e) {
                                // Attach context so the UI can show which activity failed
                                e.activityIndex = i;
                                e.activityTitle = a?.title;
                                throw e;
                            }
                        }
                    } catch (activityErr) {
                        // Best-effort rollback: delete the event if activities fail
                        try {
                            await apiService.deleteEvent(createdEventId);
                        } catch (rollbackErr) {
                            console.error('Rollback failed (event was created but activities failed):', rollbackErr);
                        }
                        throw activityErr;
                    }
                }
                addEvent(eventData(created));
                Swal.fire({
                    title: 'Success!',
                    text: 'Event created successfully.',
                    icon: 'success',
                    confirmButtonColor: '#000000'
                });
            }
            setActiveView('my-events');
            setEditingEvent(null);
        } catch (err) {
            console.error('Save event failed', err);
            const status = err?.response?.status;
            const msg =
                (Array.isArray(err?.response?.data?.message)
                    ? err.response.data.message.join(', ')
                    : err?.response?.data?.message) ||
                err?.response?.data?.error ||
                err?.message ||
                'Failed to save event. Please try again.';
            const activityContext =
                err?.activityAction
                    ? ` (Activity ${err.activityAction}${err?.activityTitle ? `: ${err.activityTitle}` : err?.activityId ? ` #${err.activityId}` : ''})`
                    : (err?.activityIndex !== undefined
                        ? ` (Activity #${Number(err.activityIndex) + 1}${err?.activityTitle ? `: ${err.activityTitle}` : ''})`
                        : '');
            Swal.fire({
                title: 'Error',
                text: status ? `(${status}) ${msg}${activityContext}` : `${msg}${activityContext}`,
                icon: 'error',
                confirmButtonColor: '#000000'
            });
        }
    };


    const handleEditEvent = (event) => {
        setEditingEvent(event);
        setActiveView('create-event');
    };

    const handleDeleteEvent = (eventId) => {
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#000000',
            confirmButtonText: 'Yes, delete it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await apiService.deleteEvent(eventId);
                    deleteEvent(eventId);
                    Swal.fire({
                        title: 'Deleted!',
                        text: 'Your event has been deleted.',
                        icon: 'success',
                        confirmButtonColor: '#000000'
                    });
                } catch (error) {
                    console.error("Delete failed", error);
                    Swal.fire({
                        title: 'Error!',
                        text: 'Failed to delete event. Please try again.',
                        icon: 'error',
                        confirmButtonColor: '#000000'
                    });
                }
            }
        });
    };

    const handleMenuClick = (viewId) => {
        if (viewId === 'create-event' && activeView !== 'create-event') {
            setEditingEvent(null);
        }
        setActiveView(viewId);
        setIsSidebarOpen(false);
    };

    const filteredEvents = events.filter(event => {
        const name = (event.eventName || event.eventTitle || '').toLowerCase();
        const category = (event.category || event.eventCategory || '').toLowerCase();
        const term = searchTerm.toLowerCase();
        return name.includes(term) || category.includes(term);
    });

    const renderContent = () => {
        switch (activeView) {
            case 'dashboard':
                return <DashboardOverview events={filteredEvents} />;

            case 'my-events':
                if (loading) {
                    return (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
                        </div>
                    );
                }
                return (
                    <OrganizerEvents
                        events={filteredEvents}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
                        onCreateClick={() => {
                            setEditingEvent(null);
                            setActiveView('create-event');
                        }}
                        onEditClick={handleEditEvent}
                        onDeleteClick={handleDeleteEvent}
                    />
                );

            case 'create-event':
                return (
                    <CreateEventForm
                        onSubmit={handleSubmitEvent}
                        initialData={editingEvent}
                        onCancel={() => {
                            setEditingEvent(null);
                            setActiveView('my-events');
                        }}
                    />
                );

            case 'verify-tickets':
                return <TicketVerifier />;

            case 'analytics':
                return <AnalyticsView />;

            case 'inbox':
                return <ChatContainer user={user}/>;

            case 'chat':
                return <ChatContainer user={user}/>;

            default:
                return (
                    <div className="p-12 text-center text-gray-500">
                        Work in Progress
                    </div>
                );
        }
    };

    return (
        <div className="flex h-full overflow-hidden bg-gray-50 font-sans text-gray-900">
            <Sidebar
                activeView={activeView}
                setActiveView={handleMenuClick}
                menuItems={organizerMenuItems}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader
                    user={user}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
                />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-7xl mx-auto">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OrganizerDashboard;
