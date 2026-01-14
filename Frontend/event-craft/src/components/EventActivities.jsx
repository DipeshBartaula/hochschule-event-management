import React, { useState, useEffect, useCallback } from 'react';
import { FaList, FaClock, FaMicrophone, FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import apiService from '../services/api';

const EventActivities = ({ eventId, activities: providedActivities = null, activityChanges = null, showHighlights = false }) => {
  const [activities, setActivities] = useState(providedActivities || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Debug: Log activityChanges structure when it changes (remove after debugging)
  useEffect(() => {
    if (showHighlights && activityChanges && Array.isArray(activityChanges)) {
      console.log('[EventActivities] activityChanges structure:', JSON.stringify(activityChanges, null, 2));
    }
  }, [activityChanges, showHighlights]);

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

  // Helper function to normalize field values for comparison
  const normalizeFieldValue = (value, fieldName) => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    // For time fields, normalize to HH:mm format
    if (fieldName === 'startTime' || fieldName === 'endTime') {
      // Handle both "HH:mm" and "HH:mm:ss" formats
      return str.substring(0, 5);
    }
    // For other fields, trim whitespace
    return str.trim();
  };

  // Helper function to find corresponding delete entry for a create entry
  // When activities are edited via delete+create pattern, we need to match them
  const findMatchingDeleteEntry = (createEntry) => {
    if (!createEntry || createEntry.type !== 'create' || !createEntry.current) {
      return null;
    }
    
    const current = createEntry.current;
    // Find delete entries that might correspond to this create entry
    const deleteEntries = activityChanges.filter(c => c.type === 'delete' && c.previous);
    
    for (const deleteEntry of deleteEntries) {
      const previous = deleteEntry.previous;
      
      // Compare all fields except title (which might have changed)
      // For a match, all other fields should be the same
      const fieldsToCheck = ['startTime', 'endTime', 'description', 'speaker'];
      let allMatch = true;
      
      for (const field of fieldsToCheck) {
        const prevNormalized = normalizeFieldValue(previous[field], field);
        const currNormalized = normalizeFieldValue(current[field], field);
        
        if (prevNormalized !== currNormalized) {
          allMatch = false;
          break;
        }
      }
      
      // If all fields except title match, this is the corresponding delete entry
      // (title might have changed, which is why we don't compare it here)
      if (allMatch) {
        return deleteEntry;
      }
    }
    
    return null;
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
    
    // Find all changes for this specific activity - handle both number and string activityIds
    const allActivityChanges = activityChanges.filter(
      (change) => {
        const changeActivityId = change.activityId || change.activity_id;
        // Use == for type coercion (handles both "123" and 123)
        return changeActivityId == activityId || String(changeActivityId) === String(activityId);
      }
    );
    
    // Priority 1: Check for "update" entries (preferred method - individual field updates)
    const updateChanges = allActivityChanges.filter(
      (change) => change.type === 'update'
    );
    
    if (updateChanges.length > 0) {
      const updateChange = updateChanges[updateChanges.length - 1];
      if (updateChange && updateChange.diffs && typeof updateChange.diffs === 'object') {
        // For updates, ONLY check if this specific field name exists as a key in the diffs object
        const fieldExists = updateChange.diffs.hasOwnProperty(backendFieldName);
        return fieldExists;
      }
      return false;
    }
    
    // Priority 2: Check for "create" entries that might represent edited activities (delete+create pattern)
    const createChanges = allActivityChanges.filter(
      (change) => change.type === 'create'
    );
    
    if (createChanges.length > 0) {
      const createChange = createChanges[createChanges.length - 1];
      if (createChange && createChange.current && typeof createChange.current === 'object') {
        // Try to find a matching delete entry
        const matchingDeleteEntry = findMatchingDeleteEntry(createChange);
        
        if (matchingDeleteEntry && matchingDeleteEntry.previous) {
          // Compare previous (from delete) with current (from create) to find what changed
          const previousValue = matchingDeleteEntry.previous[backendFieldName];
          const currentValue = createChange.current[backendFieldName];
          
          // Use the normalization function for comparison
          const prevNormalized = normalizeFieldValue(previousValue, backendFieldName);
          const currNormalized = normalizeFieldValue(currentValue, backendFieldName);
          
          // Debug logging for delete+create pattern
          if (fieldName === 'title' || fieldName === 'description' || fieldName === 'speaker') {
            console.log(`[EventActivities] delete+create pattern - Activity ${activityId}, field "${fieldName}" (${backendFieldName}):`, {
              previousValue,
              currentValue,
              prevNormalized,
              currNormalized,
              changed: prevNormalized !== currNormalized,
              matchingDeleteEntryActivityId: matchingDeleteEntry.activityId
            });
          }
          
          // Only highlight if the field actually changed
          return prevNormalized !== currNormalized;
        }
        
        // If no matching delete entry found, this is a truly new activity
        // For new activities created from scratch, don't highlight anything (they're all new)
        return false;
      }
    }
    
    // Default: don't highlight anything
    return false;
  };

  // Helper function to check if an activity was changed (any field) - used for badge display
  const isActivityChanged = (activityId) => {
    if (!showHighlights || !activityChanges || !Array.isArray(activityChanges)) {
      return false;
    }
    
    // Check for direct matches (update or create entries for this activity ID)
    const hasDirectChange = activityChanges.some(
      (change) => {
        const changeActivityId = change.activityId || change.activity_id;
        // Use == for type coercion to handle both number and string comparisons
        return (changeActivityId == activityId || String(changeActivityId) === String(activityId)) && 
               (change.type === 'update' || change.type === 'create');
      }
    );
    
    if (hasDirectChange) return true;
    
    // Check for create entries that represent edited activities (delete+create pattern)
    // If a create entry exists for this activity ID and has a matching delete entry, it's changed
    const createChange = activityChanges.find(
      (change) => {
        const changeActivityId = change.activityId || change.activity_id;
        return (changeActivityId == activityId || String(changeActivityId) === String(activityId)) && 
               change.type === 'create';
      }
    );
    
    if (createChange && findMatchingDeleteEntry(createChange)) {
      return true; // This create entry represents an edited activity (delete+create pattern)
    }
    
    return false;
  };

  // Helper function to check if a value is null/undefined/empty
  const isEmpty = (value) => {
    return value === null || value === undefined || value === '' || 
           (typeof value === 'string' && value.trim() === '');
  };

  // Helper function to get field change type for activity fields: 'deleted', 'added', 'edited', or null
  const getActivityFieldChangeType = (activityId, fieldName) => {
    if (!showHighlights || !activityChanges || !Array.isArray(activityChanges)) {
      return null;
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
    
    // Find all changes for this specific activity
    const allActivityChanges = activityChanges.filter(
      (change) => {
        const changeActivityId = change.activityId || change.activity_id;
        return changeActivityId == activityId || String(changeActivityId) === String(activityId);
      }
    );
    
    // Priority 1: Check for "update" entries (preferred method - individual field updates)
    const updateChanges = allActivityChanges.filter(
      (change) => change.type === 'update'
    );
    
    if (updateChanges.length > 0) {
      const updateChange = updateChanges[updateChanges.length - 1];
      if (updateChange && updateChange.diffs && typeof updateChange.diffs === 'object') {
        const diff = updateChange.diffs[backendFieldName];
        if (!diff) return null;
        
        const { previous, current } = diff;
        const prevEmpty = isEmpty(previous);
        const currEmpty = isEmpty(current);
        
        if (!prevEmpty && currEmpty) {
          return 'deleted';
        } else if (prevEmpty && !currEmpty) {
          return 'added';
        } else if (!prevEmpty && !currEmpty && previous !== current) {
          return 'edited';
        }
      }
      return null;
    }
    
    // Priority 2: Check for "create" entries that might represent edited activities (delete+create pattern)
    const createChanges = allActivityChanges.filter(
      (change) => change.type === 'create'
    );
    
    if (createChanges.length > 0) {
      const createChange = createChanges[createChanges.length - 1];
      if (createChange && createChange.current && typeof createChange.current === 'object') {
        const matchingDeleteEntry = findMatchingDeleteEntry(createChange);
        
        if (matchingDeleteEntry && matchingDeleteEntry.previous) {
          const previousValue = matchingDeleteEntry.previous[backendFieldName];
          const currentValue = createChange.current[backendFieldName];
          
          const prevNormalized = normalizeFieldValue(previousValue, backendFieldName);
          const currNormalized = normalizeFieldValue(currentValue, backendFieldName);
          
          if (prevNormalized !== currNormalized) {
            const prevEmpty = isEmpty(previousValue);
            const currEmpty = isEmpty(currentValue);
            
            if (!prevEmpty && currEmpty) {
              return 'deleted';
            } else if (prevEmpty && !currEmpty) {
              return 'added';
            } else {
              return 'edited';
            }
          }
        }
      }
    }
    
    return null;
  };

  // Helper function to get highlight classes for activity fields
  const getActivityFieldHighlightClasses = (activityId, fieldName) => {
    const changeType = getActivityFieldChangeType(activityId, fieldName);
    if (!changeType) return "";
    
    switch (changeType) {
      case 'deleted':
        return "bg-red-50 border border-red-300 rounded px-1.5 py-0.5";
      case 'added':
        return "bg-green-50 border border-green-300 rounded px-1.5 py-0.5";
      case 'edited':
        return "bg-yellow-50 border border-yellow-300 rounded px-1.5 py-0.5";
      default:
        return "";
    }
  };

  // Helper function to get the icon for a changed activity field
  const getActivityFieldChangeIcon = (activityId, fieldName) => {
    const changeType = getActivityFieldChangeType(activityId, fieldName);
    if (!changeType) return null;
    
    switch (changeType) {
      case 'deleted':
        return <FaTrash className="text-red-600 text-xs" title="This field was deleted" />;
      case 'added':
        return <FaPlus className="text-green-600 text-xs" title="This field was added" />;
      case 'edited':
        return <FaEdit className="text-yellow-600 text-xs" title="This field was changed" />;
      default:
        return null;
    }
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
      activities.map(a => {
        const id = a.activity_id || a.activityId;
        return id != null ? String(id) : null;
      }).filter(id => id != null)
    );
    return activityChanges.filter(
      change => {
        if (change.type !== 'create' && change.type !== 'update') return false;
        const changeActivityId = change.activityId || change.activity_id;
        return changeActivityId != null && displayedActivityIds.has(String(changeActivityId));
      }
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
                    {getActivityFieldChangeIcon(activityId, 'title')}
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
                          {getActivityFieldChangeIcon(activityId, 'startTime') || getActivityFieldChangeIcon(activityId, 'endTime')}
                        </span>
                      </div>
                    )}
                    {(activity.speaker || getActivityFieldChangeType(activityId, 'speaker') === 'deleted') && (
                      <div className="flex items-center gap-2">
                        <FaMicrophone className="text-purple-500" size={14} />
                        <span
                          className={`font-medium ${getActivityFieldHighlightClasses(activityId, 'speaker')} ${
                            getActivityFieldChangeType(activityId, 'speaker') === 'deleted' ? 'text-red-600' : ''
                          }`}
                        >
                          {activity.speaker || '(deleted)'}
                        </span>
                        {getActivityFieldChangeIcon(activityId, 'speaker')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {(activity.description || getActivityFieldChangeType(activityId, 'description') === 'deleted') && (
                <div className={`mt-3 pl-6 border-l-2 ${getActivityFieldChangeType(activityId, 'description') === 'deleted' ? 'border-red-200' : 'border-gray-200'}`}>
                  <div className="flex items-start gap-2">
                    <p
                      className={`leading-relaxed ${getActivityFieldHighlightClasses(activityId, 'description')} ${
                        getActivityFieldChangeType(activityId, 'description') === 'deleted'
                          ? 'text-red-600'
                          : 'text-gray-600'
                      }`}
                    >
                      {activity.description || '(deleted)'}
                    </p>
                    {getActivityFieldChangeIcon(activityId, 'description')}
                  </div>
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
