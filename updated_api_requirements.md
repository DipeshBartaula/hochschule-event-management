# API Requirements (Live Backend)

This document outlines the **actual** API endpoints and schemas provided by the live backend at `https://gdsd-project-group-3.onrender.com`. The frontend **must** be updated to match these specifications.

## 1. Authentication

### Login
**Endpoint:** `POST /auth/login`
*   **Request Body:**
    ```json
    {
      "email": "admin@hs-fulda.de",
      "password": "Password123!"
    }
    ```

### Sign Up
**Endpoint:** `POST /auth/signin`
*   **Request Body:** (Schema is empty in spec, likely same as login + name?)
    ```json
    {}
    ```

### Get Profile
**Endpoint:** `GET /auth/me`
*   **Description:** Get current profile for authenticated user.
*   **Security:** Bearer Token.

---

## 2. Events (Public)

### List Approved Events
**Endpoint:** `GET /events`
*   **Description:** Public endpoint to list approved events.

### Search Events
**Endpoint:** `GET /events/search`
*   **Query Parameters:**
    *   `q`: (Required) Search query string.
    *   `limit`: (Required) Number of results.
    *   `offset`: (Required) Pagination offset.

### Get Single Event
**Endpoint:** `GET /events/{eventId}`

### Join Event
**Endpoint:** `POST /events/join`
*   **Request Body:** `JoinEventDto` (Live spec shows empty object, verify with backend team).

---

## 3. Organizer / Owner Actions

### List My Events
**Endpoint:** `GET /events/owner`
*   **Description:** List events owned by the authenticated user.
*   **Query Parameters:**
    *   `page`: (Default: 1)
    *   `pageSize`: (Default: 10)
    *   `search`: Search term (title/category).
    *   `status`: `Pending`, `Approved`, `Disapproved`, `Ended`, `Cancelled`.
    *   `eventId`: Filter by ID.
    *   `categoryId`: Filter by category.

### Create Event
**Endpoint:** `POST /events/owner`
*   **Request Body:** `CreateEventDto`
    ```json
    {
      "title": "Tech Summit 2024",
      "description": "The biggest tech conference...",
      "categoryId": 1,
      "latitude": 52.52,
      "longitude": 13.405,
      "location": "Berlin, Germany",
      "eventType": "Conference",
      "eventDate": "2025-01-20",
      "eventTime": "09:00"
    }
    ```
*   **Note:** The backend expects `categoryId` (number), not `category` (string). It expects `title`, not `eventName`.

### Update Event
**Endpoint:** `PATCH /events/owner/{eventId}`
*   **Request Body:** `UpdateEventDto`
    ```json
    {
      "title": "Updated Title",
      "description": "Updated description",
      "categoryId": 2,
      "latitude": 52.52,
      "longitude": 13.405,
      "location": "Berlin",
      "eventDate": "2025-02-01",
      "eventTime": "13:30"
    }
    ```

### Delete Event
**Endpoint:** `DELETE /events/owner/{eventId}`

### Resubmit Event
**Endpoint:** `PATCH /events/owner/{eventId}/resubmit`
*   **Description:** Resubmit a disapproved event for admin approval.

---

## 4. Admin Actions

### List Pending Events
**Endpoint:** `GET /events/admin/pending`
*   **Query Parameters:**
    *   `page`: (Default: 1)
    *   `pageSize`: (Default: 10)

### Approve Event
**Endpoint:** `PATCH /events/admin/{eventId}/approve`

### Disapprove Event
**Endpoint:** `PATCH /events/admin/{eventId}/disapprove`
*   **Request Body:**
    ```json
    {
      "reason": "Venue conflicts with another booking..."
    }
    ```

---

## 5. Home / Discovery

### Banner Events
**Endpoint:** `GET /home/banner-events`

### Categories
**Endpoint:** `GET /home/categories`

### Upcoming Events
**Endpoint:** `GET /home/upcoming-events`

---

## 6. Chat

### Chat with Owner
**Endpoint:** `POST /chat/chatWithOwner`

### Private Chat
**Endpoint:** `POST /chat/private`

### Get Inbox
**Endpoint:** `GET /chat/inbox/{user_id}`
