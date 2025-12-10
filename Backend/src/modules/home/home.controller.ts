import { Controller, Get } from '@nestjs/common';

@Controller('home')
export class HomeController {
    @Get('banner_events')
    getBannerEvents() {
        return [
            {
                "eventId": 6,
                "eventName": "Tech Summit 2024",
                "eventThumbnail": "https://example.com/poster.jpg",
                "shortDescription": "The most significant technology conference of the current year.",
                "eventDate": "2024-11-15 T00:00:00.000Z",
                "eventTime": "1970-01-01 T09:00:00.000Z"
            }
        ];
    }

    @Get('categories')
    getCategories() {
        return [
            {
                "categoryId": 14,
                "categoryName": "Art"
            },
            {
                "categoryId": 13,
                "categoryName": "Business"
            },
            {
                "categoryId": 12,
                "categoryName": "Sports"
            },
            {
                "categoryId": 11,
                "categoryName": "Social"
            },
            {
                "categoryId": 15,
                "categoryName": "Music"
            }
        ];
    }

    @Get('upcoming-events')
    getUpcomingEvents() {
        return [
            {
                "eventId": 8,
                "eventName": "Modern Art Exhibition",
                "eventThumbnail": "https://example.com/art-exhibit.jpg",
                "eventDate": "2026-03-10T00:00:00.000Z",
                "eventTime": "1970-01-01T11:00:00.000Z",
                "location": "Munich Art Gallery",
                "organizerName": "Alice Organizer"
            },
            {
                "eventId": 9,
                "eventName": "Jazz Night",
                "eventThumbnail": "https://images.unsplash.com/photo-1511192336575-5a79af67a629?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "eventDate": "2026-03-12T00:00:00.000Z",
                "eventTime": "1970-01-01T19:00:00.000Z",
                "location": "Blue Note Club",
                "organizerName": "Bob Musician"
            }
        ];
    }
}
