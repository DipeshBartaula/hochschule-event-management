export const MOCK_EVENTS = [
    {
        eventId: 1,
        eventName: 'Football Match',
        category: 'Sports',
        eventDate: '2025-10-25',
        location: 'City Stadium',
        coordinates: { lat: 50.55, lng: 9.67 },
        eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'Experience the thrill of the championship finals! Watch as the top teams in the league clash for the ultimate title. Enjoy a vibrant atmosphere with food stalls, merchandise shops, and live entertainment. Don\'t miss out on the biggest sporting event of the year!',
        price: '$25',
        priceValue: 25,
        organizerName: 'City Sports Club',
        startTime: '18:00',
        endTime: '21:00',
        capacity: 5000,
        registeredCount: 4500,
        images: [
            'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        status: 'Confirmed',
        eventType: 'In-Person'
    },
    {
        eventId: 2,
        eventName: 'Book Fair',
        category: 'Fairs',
        eventDate: '2025-10-26',
        location: 'Convention Center',
        coordinates: { lat: 50.56, lng: 9.68 },
        eventThumbnail: 'https://images.unsplash.com/photo-1524578271613-d550eacf6090?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'Explore thousands of books from various genres. Meet your favorite authors and attend book signings.',
        price: 'Free',
        priceValue: 0,
        organizerName: 'National Book Association',
        startTime: '10:00',
        endTime: '18:00',
        capacity: 1000,
        registeredCount: 800,
        images: [
            'https://images.unsplash.com/photo-1524578271613-d550eacf6090?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        status: 'Waitlist',
        eventType: 'In-Person'
    },
    {
        eventId: 3,
        eventName: 'Music Festival',
        category: 'Social',
        eventDate: '2025-10-27',
        location: 'Central Park',
        coordinates: { lat: 50.57, lng: 9.69 },
        eventThumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'A day full of live music, food trucks, and good vibes. Featuring local and international artists.',
        price: '$50',
        priceValue: 50,
        organizerName: 'Music World',
        startTime: '14:00',
        endTime: '23:00',
        capacity: 3000,
        registeredCount: 2900,
        images: [
            'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1459749411177-287ce112a8bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        status: 'Confirmed',
        eventType: 'In-Person'
    },
    {
        eventId: 4,
        eventName: 'Programming Workshop',
        category: 'Workshops',
        eventDate: '2025-10-28',
        location: 'Tech Hub',
        coordinates: { lat: 50.58, lng: 9.70 },
        eventThumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'Learn the basics of React and Node.js in this hands-on workshop. Laptop required.',
        price: '$100',
        priceValue: 100,
        organizerName: 'Code Academy',
        startTime: '09:00',
        endTime: '17:00',
        capacity: 50,
        registeredCount: 45,
        images: [
            'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        status: 'Confirmed',
        eventType: 'Online'
    },
    {
        eventId: 5,
        eventName: 'Special Talk',
        category: 'Business',
        eventDate: '2025-10-29',
        location: 'Grand Hotel',
        coordinates: { lat: 50.59, lng: 9.71 },
        eventThumbnail: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'A special talk on the future of AI in business by industry leaders.',
        price: '$150',
        priceValue: 150,
        organizerName: 'Business Forum',
        startTime: '18:00',
        endTime: '20:00',
        capacity: 200,
        registeredCount: 150,
        images: [
            'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        status: 'Cancelled',
        eventType: 'In-Person'
    },
    {
        eventId: 6,
        eventName: 'Football Match',
        category: 'Sports',
        eventDate: '2025-10-30',
        location: 'City Stadium',
        coordinates: { lat: 50.55, lng: 9.67 },
        eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'Another exciting match in the league.',
        price: '$20',
        priceValue: 20,
        organizerName: 'City Sports Club',
        startTime: '19:00',
        endTime: '22:00',
        capacity: 5000,
        registeredCount: 2000,
        images: [
            'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        status: 'Confirmed',
        eventType: 'In-Person'
    }
];
