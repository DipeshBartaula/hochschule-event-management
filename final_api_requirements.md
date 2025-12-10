# Final API Requirements

This document consolidates all backend API endpoints required to support the EventCraft frontend application, including Landing Page, Dashboards, and Event Details features, reflecting recent implementations of search and filtering.

## 1. Landing Page & Event Discovery

### Banner Events
**Endpoint:** `GET /home/banner_events`
*   **Description:** Fetches the featured event to be displayed in the main hero banner.
*   **Response Structure:**
    ```json
    [
      {
        "eventId": 6,
        "eventName": "Tech Summit 2024",
        "shortDescription": "The most significant technology conference...",
        "eventThumbnail": "https://...",
        "eventDate": "2024-11-15T00:00:00.000Z"
      }
    ]
    ```

### Categories
**Endpoint:** `GET /home/categories`
*   **Description:** Fetches the list of event categories.
*   **Response Structure:**
    ```json
    [
      { "categoryId": 14, "categoryName": "Art" },
      { "categoryId": 13, "categoryName": "Business" }
    ]
    ```

### Upcoming / Latest Events
**Endpoint:** `GET /home/upcoming-events`
*   **Description:** Fetches a limited list of highlighted upcoming events.
*   **Response Structure:**
    ```json
    [
      {
        "eventId": 8,
        "eventName": "Modern Art Exhibition",
        "eventThumbnail": "https://...",
        "eventDate": "2026-03-10T00:00:00.000Z",
        "location": "Munich Art Gallery",
        "organizerName": "Alice Organizer"
      }
    ]
    ```

### Global Event Search
**Endpoint:** `GET /events`
*   **Description:** Main endpoint for finding events on the landing page.
*   **Query Parameters:**
    *   `search`: (Optional) Text search for name or category.
    *   `filter`: (Optional) `Popular`, `Upcoming`, `Today`, `This Weekend`.
    *   `date`: (Optional) Specific date.
    *   `category`: (Optional) Filter by category name.
    *   `location`: (Optional) Filter by city or venue.
*   **Response Structure:**
    ```json
    [
      {
        "eventId": 1,
        "eventName": "Fulda Campus Festival",
        "category": "Social",
        "eventDate": "2025-10-15",
        "location": "Campus Garden",
        "priceValue": 0,
        "eventType": "In-Person",
        "eventThumbnail": "https://..."
      }
    ]
    ```

---

## 2. Event Details & Actions

### Get Event Details
**Endpoint:** `GET /events/{id}`
*   **Description:** Fetches complete details for a specific event.
*   **Response Structure:**
    ```json
    {
      "eventId": 101,
      "eventName": "Tech Summit 2024",
      "organizerName": "Tech World Inc.",
      "eventDate": "2024-12-25T09:00:00Z",
      "location": "Convention Center, Fulda",
      "description": "Full description...",
      "eventThumbnail": "https://...",
      "coordinates": [50.552, 9.675],
      "price": "Free",
      "category": "Technology",
      "capacity": 500,
      "registeredCount": 450
    }
    ```

### Join Event
**Endpoint:** `POST /events/{id}/join`
*   **Description:** registers the logged-in user for an event.
*   **Request Body:**
    ```json
    {
        "user_id": 123,
        "event_id": 456
    }
    ```
*   **Response:** `{ "success": true, "message": "Registered" }`

---

## 3. Organizer Dashboard

### Dashboard Overview
**Endpoint:** `GET /organizer/overview`
*   **Description:** Summary stats for the organizer.
*   **Response:** `{ "totalEvents": 12, "upcomingEventsCount": 3, "recentActivity": [...] }`

### My Events (Organizer)
**Endpoint:** `GET /organizer/events`
*   **Description:** List events created by this organizer.
*   **Query Parameters:**
    *   `search`: (Optional) Search by event name or category.
    *   `status`: (Optional) Filter by `Approved`, `Pending`, `Rejected`.
    *   `limit`: (Optional) Limit results.
    *   `page`: (Optional) For pagination.
*   **Response Structure:**
    ```json
    [
      {
        "eventId": 101,
        "eventName": "Tech Talk",
        "category": "Technology",
        "status": "Pending",
        "registeredCount": 45
      }
    ]
    ```

### Create Event
**Endpoint:** `POST /organizer/events`
*   **Description:** Create a new event.
*   **Request Body:**
    ```json
    {
      "eventName": "Event Title",
      "description": "Detailed event description...",
      "category": "Sports", // Enum: Sports, Arts, Business, Social, Workshops, Fairs
      "eventDate": "2024-12-25",
      "startTime": "10:00",
      "endTime": "12:00",
      "location": "Convention Center",
      "petsAllowed": "No", // Enum: Yes, No
      "specialArrangements": "None", // Enum: None, Wheelchair Access, Sign Language Interpreter
      "maxParticipants": 100,
      "price": "25" // or "Free"
    }
    ```
*   **Response:** `{ "success": true, "eventId": 102 }`

### Update Event
**Endpoint:** `PUT /organizer/events/{id}`
*   **Description:** Update an existing event.
*   **Request Body:**
    ```json
    {
      "eventName": "Event Title",
      "description": "Detailed event description...",
      "category": "Sports", // Enum: Sports, Arts, Business, Social, Workshops, Fairs
      "eventDate": "2024-12-25",
      "startTime": "10:00",
      "endTime": "12:00",
      "location": "Convention Center",
      "petsAllowed": "No", // Enum: Yes, No
      "specialArrangements": "None", // Enum: None, Wheelchair Access, Sign Language Interpreter
      "maxParticipants": 100,
      "price": "25" // or "Free"
    }
    ```

### Delete Event
**Endpoint:** `DELETE /organizer/events/{id}`
*   **Description:** Remove an event.

### Analytics
**Endpoint:** `GET /organizer/analytics`
*   **Description:** Detailed analytics data (views, ticket sales).

---

## 4. User Dashboard

### My Registered Events
**Endpoint:** `GET /user/my-events`
*   **Description:** Events the user is attending.
*   **Query Parameters:**
    *   `filter`: `Upcoming` (default) or `Past`.
    *   `search`: (Optional) Search by event name or location.
    *   `limit`: (Optional) Limit results.
*   **Response Structure:**
    ```json
    [
      {
        "eventId": 101,
        "eventName": "Tech Talk",
        "eventDate": "2024-12-25T10:00:00Z",
        "location": "Hall A",
        "organizerName": "Mr. Organizer",
        "status": "Confirmed"
      }
    ]
    ```

### Event Chats
**Endpoint:** `GET /user/chats`
*   **Description:** List of available chat rooms.

**Endpoint:** `GET /user/chats/{eventId}/messages`
*   **Description:** Message history for a chat.

### User Profile
**Endpoint:** `GET /user/profile`
*   **Description:** Current user info.

---

## 5. Admin Dashboard

### Managed Events
**Endpoint:** `GET /admin/events`
*   **Description:** Get events for admin review.
*   **Query Parameters:**
    *   `status`: (Required) `Pending`, `Approved`, or `Rejected`.
    *   `search`: (Optional) Search by name/organizer.
*   **Response Structure:**
    ```json
    [
      { 
        "id": 1, 
        "name": "Event Name", 
        "status": "Pending", 
        "organizer": "Org Name" 
      }
    ]
    ```

### Event Actions
**Endpoint:** `PATCH /admin/events/{eventId}/status`
*   **Description:** Approve or Reject an event.
*   **Request Body:** `{ "status": "Approved" }` or `{ "status": "Rejected", "rejectionReason": "..." }`

### User Management
**Endpoint:** `GET /admin/users`
*   **Description:** List all users.
*   **Query Parameters:**
    *   `role`: `Organizer`, `User`, `Admin`.
    *   `status`: `Active`, `Blocked`.
    *   `search`: (Optional) Search by name/email.
*   **Response Structure:**
    ```json
    [
      { 
        "id": 1, 
        "name": "User Name", 
        "role": "Organizer", 
        "status": "Active" 
      }
    ]
    ```

### User Actions
**Endpoint:** `PATCH /admin/users/{userId}/status`
*   **Description:** Block/Unblock user.
*   **Request Body:** `{ "status": "Blocked" }`
