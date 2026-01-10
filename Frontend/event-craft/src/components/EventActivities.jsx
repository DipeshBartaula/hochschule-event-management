import React, { useState, useEffect, useCallback } from 'react';
import { FaList, FaClock, FaMicrophone } from 'react-icons/fa';
import apiService from '../services/api';

const EventActivities = ({ eventId, activities: providedActivities = null }) => {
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
    const date = new Date(timeValue);
    return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`;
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

  return (
    <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
          <FaList size={24} />
        </div>
        <h3 className="text-2xl font-bold text-gray-900">Event Schedule</h3>
      </div>
      <div className="space-y-4">
        {activities.map((activity, index) => {
          const startTime = formatTime(activity.start_time);
          const endTime = formatTime(activity.end_time);

          return (
            <div
              key={activity.activity_id || index}
              className="border-l-4 border-emerald-500 pl-6 py-4 bg-gray-50 rounded-r-2xl hover:bg-gray-100 transition-all group"
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                    {activity.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    {startTime && endTime && (
                      <div className="flex items-center gap-2">
                        <FaClock className="text-emerald-500" size={14} />
                        <span className="font-medium">
                          {startTime} – {endTime}
                        </span>
                      </div>
                    )}
                    {activity.speaker && (
                      <div className="flex items-center gap-2">
                        <FaMicrophone className="text-purple-500" size={14} />
                        <span className="font-medium">{activity.speaker}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {activity.description && (
                <p className="text-gray-600 leading-relaxed mt-3 pl-6 border-l-2 border-gray-200">
                  {activity.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EventActivities;
