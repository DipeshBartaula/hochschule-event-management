
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://gdsd-project-group-3.onrender.com';

/**
 * Resolves an image path to a full URL, handling base URL and slashes robustly.
 * @param {string} path - The image path or URL
 * @param {string} [baseUrl] - Optional base URL override
 * @returns {string|null} - The resolved full URL or the original path if absolute
 */
export const resolveImageUrl = (path, baseUrl = API_BASE_URL) => {
    if (!path) return null;

    // Check for absolute URLs
    if (path.match(/^(http|https|blob|data):/)) {
        return path;
    }

    // If path already starts with /api, don't prepend baseUrl
    if (path.startsWith('/api/')) {
        return path;
    }

    // Clean slashes
    const cleanBase = baseUrl.replace(/\/+$/, '');
    const cleanPath = path.replace(/^\/+/, '');

    return `${cleanBase}/${cleanPath}`;
};
