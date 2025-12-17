/**
 * Format event date from ISO string to display format
 * Uses UTC to avoid timezone shifts that could change the date
 * @param {string} isoDateString - ISO date string from backend (e.g., "2025-07-20T00:00:00.000Z")
 * @returns {string} Formatted date string (e.g., "Jul 20, 2025")
 */
export function formatEventDate(isoDateString) {
    if (!isoDateString) return 'N/A';

    const date = new Date(isoDateString);

    // Use UTC methods to avoid timezone conversion
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC" // Force UTC to prevent date shifting
    });
}

/**
 * Format event time from ISO string to display format
 * The backend stores time as "1970-01-01T{time}Z" where {time} is the actual event time in UTC
 * @param {string} isoTimeString - ISO time string from backend (e.g., "1970-01-01T14:30:00.000Z")
 * @returns {string} Formatted time string in 24-hour format (e.g., "14:30")
 */
export function formatEventTime(isoTimeString) {
    if (!isoTimeString) return 'N/A';

    const date = new Date(isoTimeString);

    // Extract UTC hours and minutes to show the actual event time
    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC" // Use UTC since backend stores time in UTC
    });
}
