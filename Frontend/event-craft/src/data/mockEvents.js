export const MOCK_EVENTS = [
    {
        eventId: 1,
        eventName: 'Football Match: City Warriors vs River Eagles',
        category: 'Sports',
        eventDate: '2025-10-25',
        location: 'City Stadium',
        coordinates: { lat: 50.55, lng: 9.67 },
        eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: `Experience one of the most anticipated football matches of the season as the City Warriors take on the River Eagles in a thrilling championship showdown. 
        \nThis match promises a high-energy atmosphere, featuring pre-game entertainment, a halftime performance, and exclusive fan engagement zones. Food stalls will offer a variety of local and international cuisines, while dedicated family areas ensure a comfortable experience for younger fans. 
        \nSecurity and medical teams will be available onsite, and VIP ticket holders will have access to the rooftop lounge with premium seating, complimentary drinks, and post-match meet-and-greet opportunities with selected players.`,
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
        eventName: 'National Book Fair 2025',
        category: 'Fairs',
        eventDate: '2025-10-26',
        location: 'Convention Center',
        coordinates: { lat: 50.56, lng: 9.68 },
        eventThumbnail: 'https://images.unsplash.com/photo-1524578271613-d550eacf6090?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: `The National Book Fair 2025 welcomes readers, authors, publishers, and book lovers from across the country for a full day of literary celebration. 
        \nVisitors can explore thousands of titles across genres including fantasy, business, self-help, science, young adult, and international literature. The fair will feature more than 120 stalls with special discounts on bulk purchases, limited-edition releases, and early-access book previews.
        \nMeet bestselling authors during exclusive signing sessions, attend panel discussions on storytelling and publishing trends, and enjoy interactive workshops for aspiring writers. A dedicated children's corner will host storytelling sessions, drawing competitions, and character meetups.`,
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
        eventName: 'Autumn Music Festival 2025',
        category: 'Social',
        eventDate: '2025-10-27',
        location: 'Central Park',
        coordinates: { lat: 50.57, lng: 9.69 },
        eventThumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: `The Autumn Music Festival returns with a spectacular lineup of local and international artists performing across three open-air stages. 
        \nExpect a full day of live music including pop, indie, electronic, folk, and fusion performances. Food trucks offering gourmet street food, vegan options, and specialty beverages will be stationed around the venue. Chill lounges, art installations, and photo zones will enhance the festival experience.
        \nVIP pass holders will enjoy backstage access, fast-track entry, an exclusive acoustic session, and premium seating near the main stage. The festival follows strict sustainability guidelines, including recycling stations, eco-friendly cutlery, and reusable cup systems.`,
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
        status: 'Waitlist',
        eventType: 'In-Person'
    },

    {
        eventId: 4,
        eventName: 'Full-Stack Programming Workshop: React & Node.js',
        category: 'Workshops',
        eventDate: '2025-10-28',
        location: 'Tech Hub',
        coordinates: { lat: 50.58, lng: 9.70 },
        eventThumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: `A hands-on, instructor-led workshop designed for beginners and intermediate learners aiming to build real-world React and Node.js applications. 
        \nParticipants will learn modern JavaScript fundamentals, React component architecture, API integration, state management with Redux, Node.js server development, database handling with MongoDB, and deployment best practices. 
        \nThe workshop includes guided exercises, coding challenges, one-on-one mentor support, and downloadable learning materials. Lunch, coffee, and snacks will be provided. Participants must bring their own laptops with Node.js preinstalled.`,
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
        eventName: 'Special Business Talk: The Future of AI',
        category: 'Business',
        eventDate: '2025-10-29',
        location: 'Grand Hotel Conference Hall',
        coordinates: { lat: 50.59, lng: 9.71 },
        eventThumbnail: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: `A high-level keynote session focused on the rapidly evolving role of Artificial Intelligence in global business operations. 
        \nIndustry leaders, CEOs, and technology experts will discuss trends such as generative AI, predictive analytics, automation, data security, and the ethical challenges surrounding AI integration. The event includes a fireside chat, Q&A session, and networking opportunity with professionals from finance, tech, and manufacturing sectors.
        \nAttendees will receive exclusive digital resources, including whitepapers, AI adoption guides, and early access to upcoming business technology reports.`,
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
        eventName: 'Football Match: Northern Bears vs City Warriors',
        category: 'Sports',
        eventDate: '2025-10-30',
        location: 'City Stadium',
        coordinates: { lat: 50.55, lng: 9.67 },
        eventThumbnail: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: `The Northern Bears return to face the City Warriors in this intense league match that could determine the final season rankings. 
        \nThe event will feature pre-match team warm-ups open to the audience, interactive prediction games, merchandise booths, and live commentary. Fans can enjoy a variety of food and beverage options, including the newly introduced "Fan Combo" meal deals.
        \nParking assistance, shuttle services from nearby metro stations, and accessibility seating will be available. Families are encouraged to arrive early to secure quality seating and capture photos with team mascots.`,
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
