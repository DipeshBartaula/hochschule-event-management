# Landing Page API Requirements

This document outlines the API endpoints required to support the features currently implemented on the Landing Page of EventCraft.

## 1. Banner Events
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
        "eventDate": "2024-11-15 T00:00:00.000Z",
        "eventTime": "1970-01-01 T09:00:00.000Z"
      }
    ]
    ```

## 2. Categories
**Endpoint:** `GET /home/categories`
*   **Description:** Fetches the list of event categories for the "Explore Categories" section.
*   **Response Structure:**
    ```json
    [
      { "categoryId": 14, "categoryName": "Art" },
      { "categoryId": 13, "categoryName": "Business" },
      { "categoryId": 12, "categoryName": "Sports" },
      { "categoryId": 11, "categoryName": "Social" },
      { "categoryId": 15, "categoryName": "Music" }
    ]
    ```

## 3. Upcoming Events (Latest Events)
**Endpoint:** `GET /home/upcoming-events`
*   **Description:** Fetches a limited list of upcoming events for the "Upcoming Events" highlight section.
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

## 4. Event Search & Discovery
**Endpoint:** `GET /events`
*   **Description:** The main endpoint for searching and filtering events in the "EventSection".
*   **Query Parameters:**
    *   `search`: (Optional) Search term for event name or category.
    *   `filter`: (Optional) Quick filter: `Popular`, `Upcoming`, `Today`, `This Weekend`.
    *   `date`: (Optional) Specific date filter (YYYY-MM-DD).
    *   `category`: (Optional) Filter by category name.
    *   `location`: (Optional) Filter by location name.
    *   `minPrice`: (Optional) Minimum price.
    *   `maxPrice`: (Optional) Maximum price.
    *   `type`: (Optional) Event type: `In-Person`, `Online`.
    *   `startDate`: (Optional) Range start date.
    *   `endDate`: (Optional) Range end date.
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
        "description": "...",
        "eventThumbnail": "https://..."
      }
    ]
    ```
