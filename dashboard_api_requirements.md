# Dashboard API Requirements

This document outlines the API endpoints required to support the features currently implemented in the frontend for the Organizer and User Dashboards.

## 1. Organizer Dashboard

### A. Dashboard Overview
**Endpoint:** `GET /organizer/overview`
*   **Description:** Fetches summary statistics for the organizer's home view.
*   **Response Structure:**
    ```json
    {
      "totalEvents": 12,
      "totalAttendees": 1500,
      "upcomingEventsCount": 3,
      "recentActivity": [
        { "id": 1, "action": "Ticket Sold", "event": "Tech Talk", "time": "2 hours ago" },
        { "id": 2, "action": "New Comment", "event": "Art Fair", "time": "5 hours ago" }
      ]
    }
    ```

### B. My Events
**Endpoint:** `GET /organizer/events`
*   **Description:** Retrieves a list of events created by the logged-in organizer.
*   **Query Parameters:**
    *   `limit`: (Optional) Limit the number of results (e.g., `?limit=4` for dashboard view).
    *   `page`: (Optional) For pagination.
*   **Response Structure:**
    ```json
    [
      {
        "eventId": 101,
        "eventName": "Tech Talk",
        "category": "Technology",
        "eventDate": "2024-12-25T10:00:00Z",
        "location": "Hall A",
        "status": "Published",
        "registeredCount": 45,
        "capacity": 100,
        "eventThumbnail": "https://..."
      }
    ]
    ```

### C. Create Event
**Endpoint:** `POST /organizer/events`
*   **Description:** Creates a new event.
*   **Request Body:**
    ```json
    {
      "eventName": "Tech Talk",
      "category": "Technology",
      "eventDate": "2024-12-25",
      "location": "Hall A",
      "price": "Free",
      "description": "Deep dive into AI...",
      "capacity": 100,
      "bannerImage": "base64_or_url"
    }
    ```
*   **Response:** `{ "success": true, "eventId": 102 }`

### D. Analytics
**Endpoint:** `GET /organizer/analytics`
*   **Description:** Fetches detailed analytics data.
*   **Response Structure:**
    ```json
    {
      "viewsOverTime": [10, 25, 40, 35, 60],
      "ticketsSold": 150,
      "revenue": 0,
      "attendeeDemographics": { "student": 80, "faculty": 20 }
    }
    ```

---

## 2. User Dashboard

### A. My Events (Registered)
**Endpoint:** `GET /user/my-events`
*   **Description:** Retrieves events the user has registered for or is attending.
*   **Query Parameters:**
    *   `filter`: (Optional) `Upcoming` (default) or `Past`.
    *   `limit`: (Optional) Number of events to return.
*   **Response Structure:**
    ```json
    [
      {
        "eventId": 101,
        "eventName": "Tech Talk",
        "eventDate": "2024-12-25T10:00:00Z",
        "location": "Hall A",
        "organizerName": "Mr. Organizer",
        "status": "Confirmed", // "Confirmed", "Waitlist", "Cancelled", "Completed"
        "eventThumbnail": "https://..."
      }
    ]
    ```

### B. Event Chats
**Endpoint:** `GET /user/chats`
*   **Description:** Lists available chat rooms for events the user is registered for.
*   **Response Structure:**
    ```json
    [
      { "chatId": 1, "eventId": 101, "eventName": "Tech Talk", "unreadCount": 2 }
    ]
    ```

**Endpoint:** `GET /user/chats/{eventId}/messages`
*   **Description:** Fetches message history for a specific event chat.
*   **Query Parameters:**
    *   `user`: (Optional) User ID filter (based on `navigate` param in `MyEventsList.jsx`).

### C. User Profile
**Endpoint:** `GET /user/profile`
*   **Description:** Fetches current user details.
*   **Response Structure:**
    ```json
    {
      "userId": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "https://..."
    }
    ```
