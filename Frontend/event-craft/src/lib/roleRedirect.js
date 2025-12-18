export default function roleToPath(role) {
  switch (role) {
    case "Admin":
      return "/admin-dashboard";
    case "EventOwner":
      return "/organizer-dashboard";
    case "Participant":
        return "/user-dashboard";
    default:
        return "/login";
  }
}
