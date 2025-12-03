export default function roleToPath(role) {
  switch (role) {
    case "Admin":
      return "/dashboard/admin";
    case "EventOwner":
      return "/dashboard/event-owner";
    case "Participant":
        return "/dashboard/participant";
    default:
        return "/login";
  }
}
