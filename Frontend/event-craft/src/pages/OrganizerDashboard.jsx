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
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [editingEvent, setEditingEvent] = useState(location.state?.editingEvent || null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const pageSize = 6;

    const organizerMenuItems = getSidebarItems(user);

    const FILE_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'https://gdsd-project-group-3.onrender.com';
    const formatTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        const loadEvents = async () => {
            setLoading(true);
            try {
                const response = await apiService.ownerEvents({
                    search: debouncedSearchTerm,
                    status: statusFilter || undefined,
                    page: currentPage,
                    pageSize: pageSize
                });

                const items = apiService.normalizeEvents(response.data || []);

                if (response.meta) {
                    setTotalPages(response.meta.totalPages);
                }

                setEvents(items);
            } catch (err) {
                console.error('Failed to load owner events', err);
            } finally {
                setLoading(false);
            }
        };

        loadEvents();
    }, [statusFilter, debouncedSearchTerm, currentPage]);

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, debouncedSearchTerm]);

    const eventData = (e) => ({
        eventId: e.event_id,
        eventName: e.title,
        eventTitle: e.title,
        eventDescription: e.description,
        category: CATEGORY_LABEL_BY_ID[e.category_id] || 'other',
        eventDate: e.event_date?.split('T')[0],
        location: e.location,
        eventThumbnail: e.event_banner ? `${FILE_BASE}/${e.event_banner}` : '',
        status: e.status,
        organizerName: e.organizer_name,
        eventStartTime: formatTime(e.event_start_time),
        eventEndTime: formatTime(e.event_end_time),
        maxParticipants: e.max_participants,
        specialArrangements: e.special_arrangements || 'No Special Arrangements',
        petsAllowed: e.pets_allowed ? 'Pets Allowed' : 'Pets Not Allowed',
    });

    // Helper function to format time from database to HH:mm format for comparison
    const formatTimeForComparison = (timeValue) => {
        if (!timeValue) return '';
        if (typeof timeValue === 'string' && /^\d{2}:\d{2}/.test(timeValue)) {
            return timeValue.substring(0, 5); // Return HH:mm format
        }
        const date = new Date(timeValue);
        return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`;
    };

    const handleSubmitEvent = async (formData) => {
        try {
            let eventId;
            if (editingEvent) {
                const updated = await apiService.updateEvent(editingEvent.eventId, formData);
                updateEvent(eventData(updated));
                eventId = editingEvent.eventId;

                // When editing, manage activities if provided
                if (formData.activities !== undefined) {
                    try {
                        // Get existing activities from database
                        const existingActivities = await apiService.getEventActivities(eventId);
                        
                        // Filter valid activities from form (must have title, startTime, endTime)
                        const validFormActivities = (formData.activities || []).filter(activity => 
                            activity.title && activity.title.trim() !== '' &&
                            activity.startTime && activity.endTime
                        );

                        // Create a map of existing activities by ID for quick lookup
                        const existingActivitiesMap = new Map(
                            existingActivities.map(activity => [activity.activity_id, activity])
                        );

                        // Process each activity from the form
                        for (const formActivity of validFormActivities) {
                            const activityId = formActivity.activityId;
                            
                            if (activityId && existingActivitiesMap.has(activityId)) {
                                // Activity exists in DB - UPDATE it (only send changed fields)
                                const existingActivity = existingActivitiesMap.get(activityId);
                                
                                // Build update payload with only fields that changed
                                const updatePayload = {};
                                
                                // Compare title
                                if (formActivity.title !== (existingActivity.title || '')) {
                                    updatePayload.title = formActivity.title;
                                }
                                
                                // Compare times (normalize to HH:mm for comparison)
                                const existingStartTime = formatTimeForComparison(existingActivity.start_time);
                                const existingEndTime = formatTimeForComparison(existingActivity.end_time);
                                const formStartTime = formatTimeForComparison(formActivity.startTime);
                                const formEndTime = formatTimeForComparison(formActivity.endTime);
                                
                                if (formStartTime !== existingStartTime) {
                                    updatePayload.startTime = formActivity.startTime;
                                }
                                if (formEndTime !== existingEndTime) {
                                    updatePayload.endTime = formActivity.endTime;
                                }
                                
                                // Compare description (handle null/undefined/empty)
                                // Always send description, even if empty, to track deletions
                                const existingDescription = existingActivity.description || '';
                                const formDescription = formActivity.description || '';
                                if (formDescription.trim() !== existingDescription.trim()) {
                                    // Send empty string if field was cleared, not undefined
                                    updatePayload.description = formActivity.description !== undefined ? (formActivity.description || '') : undefined;
                                }
                                
                                // Compare speaker (handle null/undefined/empty)
                                // Always send speaker, even if empty, to track deletions
                                const existingSpeaker = existingActivity.speaker || '';
                                const formSpeaker = formActivity.speaker || '';
                                if (formSpeaker.trim() !== existingSpeaker.trim()) {
                                    // Send empty string if field was cleared, not undefined
                                    updatePayload.speaker = formActivity.speaker !== undefined ? (formActivity.speaker || '') : undefined;
                                }
                                
                                // Only update if something actually changed
                                if (Object.keys(updatePayload).length > 0) {
                                    try {
                                        await apiService.updateEventActivity(eventId, activityId, updatePayload);
                                        console.log(`[OrganizerDashboard] Updated activity ${activityId} with changed fields:`, Object.keys(updatePayload));
                                    } catch (updateError) {
                                        console.error(`Error updating activity ${activityId}:`, updateError);
                                    }
                                } else {
                                    console.log(`[OrganizerDashboard] Activity ${activityId} has no changes, skipping update`);
                                }
                                
                                // Mark as processed (remove from map so we know it's still in use)
                                existingActivitiesMap.delete(activityId);
                            } else {
                                // Activity doesn't exist in DB (new activity without ID) - CREATE it
                                try {
                                    await apiService.createEventActivity(eventId, {
                                        title: formActivity.title,
                                        startTime: formActivity.startTime,
                                        endTime: formActivity.endTime,
                                        description: formActivity.description || undefined,
                                        speaker: formActivity.speaker || undefined
                                    });
                                    console.log(`[OrganizerDashboard] Created new activity for event ${eventId}`);
                                } catch (createError) {
                                    console.error('Error creating activity:', createError);
                                }
                            }
                        }

                        // Delete activities that were removed (exist in DB but not in form)
                        for (const [activityId, activity] of existingActivitiesMap.entries()) {
                            try {
                                await apiService.deleteEventActivity(eventId, activityId);
                                console.log(`[OrganizerDashboard] Deleted activity ${activityId} (removed from form)`);
                            } catch (deleteError) {
                                console.error(`Error deleting activity ${activityId}:`, deleteError);
                            }
                        }
                    } catch (activityError) {
                        console.error('Error managing activities:', activityError);
                        // Don't fail the entire update if activities fail, just warn
                        console.warn('Activities update failed, but event was updated');
                    }
                }
            } else {
                const created = await apiService.createEvent(formData);
                addEvent(eventData(created));
                eventId = created.event_id || created.eventId;

                // Create activities if any were provided (for new events)
                if (formData.activities && formData.activities.length > 0 && eventId) {
                    try {
                        // Filter out activities with missing required fields
                        const validActivities = formData.activities.filter(activity => 
                            activity.title && activity.title.trim() !== '' &&
                            activity.startTime && activity.endTime
                        );

                        // Create each activity
                        for (const activity of validActivities) {
                            await apiService.createEventActivity(eventId, {
                                title: activity.title,
                                startTime: activity.startTime,
                                endTime: activity.endTime,
                                description: activity.description || undefined,
                                speaker: activity.speaker || undefined
                            });
                        }
                    } catch (activityError) {
                        console.error('Error creating activities:', activityError);
                        Swal.fire({
                            title: 'Event Created',
                            text: 'Event was created but some activities failed to save. You can add them later.',
                            icon: 'warning',
                            confirmButtonColor: '#000000'
                        });
                        setActiveView('my-events');
                        setEditingEvent(null);
                        return;
                    }
                }
            }

            setActiveView('my-events');
            setEditingEvent(null);
            Swal.fire({
                title: 'Success!',
                text: editingEvent ? 'Event updated successfully.' : 'Event created successfully.',
                icon: 'success',
                confirmButtonColor: '#000000'
            });
        } catch (err) {
            console.error('Save event failed', err);
            Swal.fire({
                title: 'Error',
                text: 'Failed to save event. Please try again.',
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
                        events={events}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
                        onCreateClick={() => {
                            setEditingEvent(null);
                            setActiveView('create-event');
                        }}
                        onEditClick={handleEditEvent}
                        onDeleteClick={handleDeleteEvent}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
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
                return <ChatContainer user={user} targetEventId={location.state?.targetEventId} />;

            case 'chat':
                return <ChatContainer user={user} targetEventId={location.state?.targetEventId} />;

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
