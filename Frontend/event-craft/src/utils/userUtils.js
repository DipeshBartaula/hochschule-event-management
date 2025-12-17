/**
 * Get avatar gradient color based on user role
 * @param {string} role - User role (Admin, EventOwner, Participant)
 * @returns {string} Tailwind gradient classes
 */
export function getAvatarColorByRole(role) {
    switch (role) {
        case "Admin":
            return "from-purple-500 to-purple-700";
        case "EventOwner":
            return "from-blue-500 to-blue-700";
        case "Participant":
            return "from-green-500 to-green-700";
        default:
            return "from-gray-500 to-gray-700";
    }
}

/**
 * Get role badge color based on user role
 * @param {string} role - User role (Admin, EventOwner, Participant)
 * @returns {string} Tailwind background and text color classes
 */
export function getRoleBadgeColor(role) {
    switch (role) {
        case "Admin":
            return "bg-purple-50 text-purple-700";
        case "EventOwner":
            return "bg-blue-50 text-blue-700";
        case "Participant":
            return "bg-green-50 text-green-700";
        default:
            return "bg-gray-50 text-gray-700";
    }
}

/**
 * Get status badge color based on verification status
 * @param {boolean} status - Verification status (true = active, false = inactive)
 * @returns {string} Tailwind background and text color classes
 */
export function getStatusBadgeColor(status) {
    return status
        ? "bg-emerald-50 text-emerald-700"
        : "bg-red-50 text-red-700";
}
