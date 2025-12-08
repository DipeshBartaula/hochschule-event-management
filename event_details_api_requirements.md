# Event Details API Requirements

This document outlines the API endpoints required to support the features currently implemented on the Event Details Page.

## 1. Get Event Details
**Endpoint:** `GET /events/{id}`
*   **Description:** Fetches complete details for a specific event by its ID.
*   **Response Structure:**
    ```json
    {
      "eventId": 101,
      "eventName": "Tech Summit 2024",
      "organizerName": "Tech World Inc.",
      "eventDate": "2024-12-25T09:00:00Z",
      "location": "Convention Center, Fulda",
      "description": "A full-day summit covering the latest in AI and distinct technologies...",
      "eventThumbnail": "https://example.com/images/tech-summit.jpg",
      "coordinates": [50.552, 9.675], // Lat, Lng for the map
      "price": "Free",
      "category": "Technology",
      "capacity": 500,
      "registeredCount": 450
    }
    ```

## 2. Join Event
**Endpoint:** `POST /events/{id}/join`
*   **Description:** Allows a logged-in user to register for the event.
*   **Request Body:** (Empty or optional user details if not inferred from token)
*   **Response:**
    ```json
    {
      "success": true,
      "message": "Successfully registered for the event.",
      "bookingId": 12345
    }
    ```
