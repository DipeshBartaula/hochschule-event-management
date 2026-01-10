import React, { useState, useEffect, useCallback } from 'react';
import { FaList, FaClock, FaMicrophone, FaEdit } from 'react-icons/fa';
import apiService from '../services/api';

const EventActivities = ({ eventId, activities: providedActivities = null, activityChanges = null, showHighlights = false }) => {
  const [activities, setActivities] = useState(providedActivities || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadActivities = useCallback(async (eventIdToLoad) => {
    try {
      setLoading(true);
      setError(null);
      // Ensure eventId is a number for the API call
      const eventIdNum = typeof eventIdToLoad === 'string' ? parseInt(eventIdToLoad, 10) : eventIdToLoad;
      if (!eventIdNum || isNaN(eventIdNum)) {
        console.warn('Invalid eventId:', eventIdToLoad);
        setActivities([]);
        setLoading(false);
        return;
      }
      console.log('Loading activities for eventId:', eventIdNum);
      const activitiesData = await apiService.getEventActivities(eventIdNum);
      console.log('Activities loaded:', activitiesData);
      setActivities(activitiesData || []);
    } catch (error) {
      console.error('Failed to load event activities:', error);
      setError(error.message || 'Failed to load activities');
      setActivities([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // If activities are provided, use them
    if (providedActivities !== null && Array.isArray(providedActivities)) {
      console.log('EventActivities: Using provided activities:', providedActivities);
      setActivities(providedActivities);
      setLoading(false);
      return;
    }

    // Otherwise, load from API if eventId is provided and valid
    const eventIdNum = typeof eventId === 'string' ? parseInt(eventId, 10) : eventId;
    if (eventId && eventIdNum && !isNaN(eventIdNum)) {
      console.log('EventActivities: Loading from API for eventId:', eventIdNum);
      loadActivities(eventIdNum);
    } else {
      console.warn('EventActivities: Invalid or missing eventId:', eventId);
      setActivities([]);
      setLoading(false);
    }
  }, [eventId, providedActivities, loadActivities]);

  // Format time from Date object or ISO string
  const formatTime = (timeValue) => {
    if (!timeValue) return '';
    // Handle both Date objects and ISO strings, and also handle HH:mm format from activityChanges
    if (typeof timeValue === 'string' && /^\d{2}:\d{2}/.test(timeValue)) {
      return timeValue.substring(0, 5); // Return HH:mm format
    }
    const date = new Date(timeValue);
    return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`;
  };

  // Helper function to check if an activity field was changed
  const isActivityFieldChanged = (activityId, fieldName) => {
    if (!showHighlights || !activityChanges || !Array.isArray(activityChanges)) {
      return false;
    }
    
    // Map frontend field names to backend field names used in changes
    const fieldMap = {
      'title': 'title',
      'startTime': 'startTime',
      'endTime': 'endTime',
      'description': 'description',
      'speaker': 'speaker'
    };
    const backendFieldName = fieldMap[fieldName] || fieldName;
    
    // Find all changes for this activity - prioritize 'update' over 'create'
    // If an activity was updated after being created, we only care about the update (specific field changes)
    const updateChange = activityChanges.find(
      (change) => change.activityId === activityId && change.type === 'update'
    );
    
    // For updates, ONLY check if this specific field is in the diffs object
    // This ensures only fields that were actually changed are highlighted
    if (updateChange && updateChange.diffs) {
      return updateChange.diffs.hasOwnProperty(backendFieldName);
    }
    
    // If no update change, check for create change (only for newly created activities)
    const createChange = activityChanges.find(
      (change) => change.activityId === activityId && change.type === 'create'
    );
    
    if (createChange && createChange.current) {
      // For newly created activities, check if the field exists and has a value in current data
      // Only highlight fields that were actually provided when creating
      const fieldValue = createChange.current[backendFieldName];
      return fieldValue !== null && 
             fieldValue !== undefined && 
             fieldValue !== '';
    }
    
    return false;
  };

  // Helper function to check if an activity was changed (any field) - used for badge display
  const isActivityChanged = (activityId) => {
    if (!showHighlights || !activityChanges || !Array.isArray(activityChanges)) {
      return false;
    }
    return activityChanges.some(
      (change) => change.activityId === activityId && (change.type === 'update' || change.type === 'create')
    );
  };

  // Helper function to get highlight classes for activity fields
  const getActivityFieldHighlightClasses = (activityId, fieldName) => {
    return isActivityFieldChanged(activityId, fieldName)
      ? "bg-yellow-50 border border-yellow-300 rounded px-1.5 py-0.5"
      : "";
  };

  if (loading) {
    return (
      <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          <span className="ml-3 text-gray-600">Loading schedule...</span>
        </div>
      </div>
    );
  }

  if (error) {
    console.error('EventActivities error:', error);
    // Don't render error UI - just return null to not break the page
    return null;
  }

  // Show message if no activities (only after loading is complete)
  if (!loading && (!activities || activities.length === 0)) {
    // Return null - activities section won't show if there are no activities
    // This is expected behavior if the event has no activities scheduled
    return null;
  }

  // Check if any displayed activities have been changed for the header indicator
  // Count only activities that are displayed (create or update types, matching activity IDs in the list)
  const getChangedActivitiesCount = () => {
    if (!showHighlights || !activityChanges || !Array.isArray(activityChanges) || !activities || activities.length === 0) {
      return 0;
    }
    const displayedActivityIds = new Set(
      activities.map(a => a.activity_id || a.activityId).filter(id => id != null)
    );
    return activityChanges.filter(
      change => (change.type === 'create' || change.type === 'update') && 
                displayedActivityIds.has(change.activityId)
    ).length;
  };
  
  const changedActivitiesCount = getChangedActivitiesCount();
  const hasActivityChanges = changedActivitiesCount > 0;

  return (
    <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
          <FaList size={24} />
        </div>
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2 flex-wrap">
            Event Schedule
            {hasActivityChanges && (
              <span className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-2 py-1 font-medium">
                {changedActivitiesCount} activit{changedActivitiesCount !== 1 ? 'ies' : 'y'} updated
              </span>
            )}
          </h3>
        </div>
      </div>
      <div className="space-y-4">
        {activities.map((activity, index) => {
          const startTime = formatTime(activity.start_time);
          const endTime = formatTime(activity.end_time);
          const activityId = activity.activity_id || activity.activityId;
          const isChanged = isActivityChanged(activityId);

          return (
            <div
              key={activityId || index}
              className="border-l-4 border-emerald-500 pl-6 py-4 bg-gray-50 rounded-r-2xl hover:bg-gray-100 transition-all group"
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className={`text-lg font-bold text-gray-900 group-hover:text-emerald-600 transition-colors ${getActivityFieldHighlightClasses(activityId, 'title')}`}>
                      {activity.title}
                    </h4>
                    {isActivityFieldChanged(activityId, 'title') && (
                      <FaEdit className="text-yellow-600 text-sm" title="Title was changed" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    {startTime && endTime && (
                      <div className="flex items-center gap-2">
                        <FaClock className="text-emerald-500" size={14} />
                        <span className="font-medium flex items-center gap-1">
                          <span className={isActivityFieldChanged(activityId, 'startTime') ? getActivityFieldHighlightClasses(activityId, 'startTime') : ''}>
                            {startTime}
                          </span>
                          {' – '}
                          <span className={isActivityFieldChanged(activityId, 'endTime') ? getActivityFieldHighlightClasses(activityId, 'endTime') : ''}>
                            {endTime}
                          </span>
                          {(isActivityFieldChanged(activityId, 'startTime') || isActivityFieldChanged(activityId, 'endTime')) && (
                            <FaEdit className="text-yellow-600 text-xs ml-1" title="Time was changed" />
                          )}
                        </span>
                      </div>
                    )}
                    {activity.speaker && (
                      <div className="flex items-center gap-2">
                        <FaMicrophone className="text-purple-500" size={14} />
                        <span className={`font-medium ${isActivityFieldChanged(activityId, 'speaker') ? getActivityFieldHighlightClasses(activityId, 'speaker') : ''}`}>
                          {activity.speaker}
                        </span>
                        {isActivityFieldChanged(activityId, 'speaker') && (
                          <FaEdit className="text-yellow-600 text-xs" title="Speaker was changed" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {activity.description && (
                <div className="mt-3 pl-6 border-l-2 border-gray-200">
                  <p className={`text-gray-600 leading-relaxed ${getActivityFieldHighlightClasses(activityId, 'description')}`}>
                    {activity.description}
                    {isActivityFieldChanged(activityId, 'description') && (
                      <FaEdit className="inline ml-2 text-yellow-600 text-xs" title="Description was changed" />
                    )}
                  </p>
                </div>
              )}
              {isChanged && showHighlights && (
                <div className="mt-2 pl-6">
                  <div className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-2 py-1 inline-flex items-center gap-1">
                    <FaEdit size={10} />
                    <span>Updated by owner</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EventActivities;
