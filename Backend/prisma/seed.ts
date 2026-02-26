import { PrismaClient, Event_status } from '@prisma/client';
import { hash } from 'bcryptjs';
import { existsSync, mkdirSync, copyFileSync } from 'fs';
import { join } from 'path';

const prisma = new PrismaClient();
const DEFAULT_PASSWORD = 'Password123!';

async function main() {
  console.log('Starting seeding...');

  // Ensure banner images exist in the configured banner storage directory.
  // In Docker we mount EVENT_BANNER_DIR (a volume) so we must copy seed images into it.
  const bannerDir =
    process.env.EVENT_BANNER_DIR || join(process.cwd(), 'event-banner');
  const seedBannerDir = join(process.cwd(), 'event-banner'); // repo folder (committed seed images)
  if (!existsSync(bannerDir)) mkdirSync(bannerDir, { recursive: true });
  const seedBanners = [
    'tech-summit-2024.jpg',
    'startup-pitch-night.jpg',
    'art-exhibition.jpg',
    'sports-day.jpg',
    'music-festival.jpg',
    'coding-bootcamp.jpg',
    'web-dev-workshop.jpg',
    // Extra events banners
    'street-food-festival.jpg',
    'vegan-cooking.jpg',
    'wine-tasting.jpg',
    'study-abroad-fair.jpg',
    'scientific-writing.jpg',
    'soap-workshop.jpg',
    'photography-walk.jpg',
    'board-game-night.jpg',
    'charity-run.jpg',
    'neighborhood-cleanup.jpg',
    'hiking-trip.jpg',
    'botanical-garden.jpg',
    'jazz-night.jpg',
    'yoga-park.jpg',
    'hackathon-2025.jpg',
  ];
  for (const f of seedBanners) {
    const src = join(seedBannerDir, f);
    const dest = join(bannerDir, f);
    // If we're using the same directory, no need to copy
    if (src === dest) continue;
    if (existsSync(src) && !existsSync(dest)) {
      copyFileSync(src, dest);
    }
  }

  // 1. Clean up existing data
  await prisma.chatMessage.deleteMany();
  await prisma.chatGroupMember.deleteMany();
  await prisma.chatGroup.deleteMany();
  await prisma.review.deleteMany();
  await prisma.participation.deleteMany();
  await prisma.eventActivity.deleteMany();
  await prisma.eventSummary.deleteMany();
  await prisma.userInterest.deleteMany();
  await prisma.coffeeBuddyRequest.deleteMany();
  await prisma.coffeeBuddyProfile.deleteMany();
  await prisma.userTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.event.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('Database cleaned.');

  // Reset auto-increment counters to start from 1
  await prisma.$executeRaw`ALTER TABLE Category AUTO_INCREMENT = 1`;
  await prisma.$executeRaw`ALTER TABLE User AUTO_INCREMENT = 1`;

  // 2. Create Categories
  const categoriesData = [
    { name: 'Technology', default: true },
    { name: 'Music', default: true },
    { name: 'Business', default: true },
    { name: 'Art', default: true },
    { name: 'Sports', default: true },
    { name: 'Food', default: true },
    { name: 'Education', default: true },
    { name: 'Hobbies', default: true },
    { name: 'Community', default: true },
    { name: 'Nature', default: true },
    { name: 'Other', default: true },
  ];

  await prisma.category.createMany({ data: categoriesData });
  const categories = await prisma.category.findMany({
    orderBy: { category_id: 'asc' },
  });
  console.log(`Created ${categories.length} categories.`);

  // 3. Create Users (WITH DEFAULT PASSWORD)
  const hashedPassword = await hash(DEFAULT_PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      full_name: 'Admin User',
      email: 'admin@hs-fulda.de',
      phone_number: '+1-555-0001',
      password_hash: hashedPassword,
      role: 'Admin',
      verified_status: true,
    },
  });

  const owner = await prisma.user.create({
    data: {
      full_name: 'Alice Organizer',
      email: 'alice@hs-fulda.de',
      phone_number: '+1-555-0002',
      password_hash: hashedPassword,
      role: 'EventOwner',
      verified_status: true,
      UserInterest: {
        create: [
          { category_id: categories[0].category_id },
          { category_id: categories[2].category_id },
        ],
      },
    },
  });

  const participant = await prisma.user.create({
    data: {
      full_name: 'Bob Attendee',
      email: 'bob@hs-fulda.de',
      phone_number: '+1-555-0003',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [{ category_id: categories[1].category_id }],
      },
    },
  });
  console.log('Created users (Admin, Owner, Participant).');

  // 4. Create an Event
  const techEvent = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Tech Summit 2024',
      description: 'The biggest tech conference of the year.',
      category_id: categories[0].category_id,
      latitude: 52.52,
      longitude: 13.405,
      location: 'Berlin, Germany',
      event_type: 'Conference',
      event_date: new Date('2024-11-15T00:00:00Z'),
      event_start_time: new Date('1970-01-01T09:00:00Z'),
      event_end_time: new Date('1970-01-01T17:00:00Z'),
      event_banner: 'event-banner/tech-summit-2024.jpg',
      pets_allowed: false,
      special_arrangements: 'Wheelchair accessible',
      max_participants: 200,
      price: 50.0,
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Keynote Speech',
            start_time: new Date('1970-01-01T09:00:00Z'),
            end_time: new Date('1970-01-01T10:00:00Z'),
            description: 'Opening remarks by the CEO.',
            speaker: 'Elon Gates',
          },
          {
            title: 'AI Workshop',
            start_time: new Date('1970-01-01T10:30:00Z'),
            end_time: new Date('1970-01-01T12:00:00Z'),
            description: 'Hands-on coding with LLMs.',
            speaker: 'Sam Altman',
          },
        ],
      },
    },
  });
  console.log(`Created event: ${techEvent.title}`);

  const businessMeetup = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Startup Pitch Night',
      description: 'Local startups pitch their ideas to investors and mentors.',
      category_id: categories[2].category_id,
      latitude: 50.1109,
      longitude: 8.6821,
      location: 'Frankfurt am Main, Germany',
      event_type: 'Networking',
      event_date: new Date('2025-02-15T00:00:00Z'),
      event_start_time: new Date('1970-01-01T18:30:00Z'),
      event_end_time: new Date('1970-01-01T21:00:00Z'),
      event_banner: 'event-banner/startup-pitch-night.jpg',
      pets_allowed: false,
      max_participants: 100,
      price: 25.0,
      is_sponsored: false,
      sponsorship_reason: "Business tycoons grand speech",
      sponsorship_status: 'REJECTED',
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Networking Session',
            start_time: new Date('1970-01-01T18:30:00Z'),
            end_time: new Date('1970-01-01T19:30:00Z'),
            description: 'Meet founders, investors, and mentors.',
            speaker: 'Community Hosts',
          },
          {
            title: 'Pitch Session',
            start_time: new Date('1970-01-01T19:30:00Z'),
            end_time: new Date('1970-01-01T21:00:00Z'),
            description: 'Selected startups present their pitches.',
            speaker: 'Various Founders',
          },
        ],
      },
    },
  });
  console.log(`Created event: ${businessMeetup.title}`);

  const artExhibition = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Modern Art Exhibition',
      description: 'Gallery showcase of modern and digital art pieces.',
      category_id: categories[3].category_id, // Art
      latitude: 48.1351,
      longitude: 11.582,
      location: 'Munich, Germany',
      event_type: 'Exhibition',
      event_date: new Date('2026-03-10T00:00:00Z'),
      event_start_time: new Date('1970-01-01T11:00:00Z'),
      event_end_time: new Date('1970-01-01T16:00:00Z'),
      event_banner: 'event-banner/art-exhibition.jpg',
      pets_allowed: false,
      max_participants: 50,
      is_sponsored: true,
      sponsorship_reason: 'Sponsored by local art gallery',
      sponsorship_status: 'APPROVED',
      price: 15.0,
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Guided Tour',
            start_time: new Date('1970-01-01T11:00:00Z'),
            end_time: new Date('1970-01-01T12:00:00Z'),
            description: 'Curator-led tour of the main exhibits.',
            speaker: 'Gallery Curator',
          },
          {
            title: 'Artist Talk',
            start_time: new Date('1970-01-01T13:00:00Z'),
            end_time: new Date('1970-01-01T14:00:00Z'),
            description: 'Discussion with featured digital artists.',
            speaker: 'Featured Artists',
          },
        ],
      },
    },
  });
  console.log(`Created event: ${artExhibition.title}`);

  const sportsTournament = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'University Sports Day',
      description: 'Inter-department sports competitions and fun games.',
      category_id: categories[4].category_id, // Sports
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, Fulda, Germany',
      event_type: 'Tournament',
      event_date: new Date('2026-05-25T00:00:00Z'),
      event_start_time: new Date('1970-01-01T09:30:00Z'),
      event_end_time: new Date('1970-01-01T17:00:00Z'),
      event_banner: 'event-banner/sports-day.jpg',
      pets_allowed: true,
      max_participants: 300,
      is_sponsored: true,
      sponsorship_reason: 'Sponsored by local sports club',
      sponsorship_status: 'APPROVED',
      price: 0.0,
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Football Match',
            start_time: new Date('1970-01-01T10:00:00Z'),
            end_time: new Date('1970-01-01T11:30:00Z'),
            description: 'Department-level football tournament.',
            speaker: 'Sports Coordinator',
          },
          {
            title: 'Relay Race',
            start_time: new Date('1970-01-01T12:00:00Z'),
            end_time: new Date('1970-01-01T13:00:00Z'),
            description: '4x100m relay race between teams.',
            speaker: 'Athletics Coach',
          },
        ],
      },
    },
  });
  console.log(`Created event: ${sportsTournament.title}`);

  // Create more users for better testing
  const owner2 = await prisma.user.create({
    data: {
      full_name: 'Charlie Event Manager',
      email: 'charlie@hs-fulda.de',
      phone_number: '+49-555-0004',
      password_hash: hashedPassword,
      role: 'EventOwner',
      verified_status: true,
      UserInterest: {
        create: [
          { category_id: categories[1].category_id },
          { category_id: categories[4].category_id },
        ],
      },
    },
  });

  const participant2 = await prisma.user.create({
    data: {
      full_name: 'Diana Participant',
      email: 'diana@hs-fulda.de',
      phone_number: '+49-555-0005',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [
          { category_id: categories[0].category_id },
          { category_id: categories[3].category_id },
        ],
      },
    },
  });

  const participant3 = await prisma.user.create({
    data: {
      full_name: 'Eve Attendee',
      email: 'eve@hs-fulda.de',
      phone_number: '+49-555-0006',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [{ category_id: categories[2].category_id }],
      },
    },
  });

  // Create more participants for review testing
  const participant4 = await prisma.user.create({
    data: {
      full_name: 'Frank Reviewer',
      email: 'frank@hs-fulda.de',
      phone_number: '+49-555-0007',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [{ category_id: categories[0].category_id }, { category_id: categories[4].category_id }],
      },
    },
  });

  const participant5 = await prisma.user.create({
    data: {
      full_name: 'Grace Participant',
      email: 'grace@hs-fulda.de',
      phone_number: '+49-555-0008',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [{ category_id: categories[1].category_id }, { category_id: categories[3].category_id }],
      },
    },
  });

  const participant6 = await prisma.user.create({
    data: {
      full_name: 'Henry Student',
      email: 'henry@hs-fulda.de',
      phone_number: '+49-555-0009',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [{ category_id: categories[2].category_id }],
      },
    },
  });

  const participant7 = await prisma.user.create({
    data: {
      full_name: 'Iris Member',
      email: 'iris@hs-fulda.de',
      phone_number: '+49-555-0010',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [{ category_id: categories[5].category_id }],
      },
    },
  });

  const participant8 = await prisma.user.create({
    data: {
      full_name: 'Jack Attendee',
      email: 'jack@hs-fulda.de',
      phone_number: '+49-555-0011',
      password_hash: hashedPassword,
      role: 'Participant',
      verified_status: true,
      UserInterest: {
        create: [{ category_id: categories[6].category_id }],
      },
    },
  });
  console.log('Created additional users.');

  // Create more events with different statuses

  // Event with "Changes Requested" (Pending with disapproval_reason)
  const musicConcert = await prisma.event.create({
    data: {
      owner_id: owner2.user_id,
      title: 'Summer Music Festival',
      description:
        'Outdoor music festival featuring local and international artists.',
      category_id: categories[1].category_id,
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda City Park, Fulda, Germany',
      event_type: 'Festival',
      event_date: new Date('2025-07-20T00:00:00Z'),
      event_start_time: new Date('1970-01-01T16:00:00Z'),
      event_end_time: new Date('1970-01-01T22:00:00Z'),
      event_banner: 'event-banner/music-festival.jpg',
      pets_allowed: false,
      max_participants: 500,
      price: 75.0,
      status: 'Pending',
      disapproval_reason:
        'Please provide more details about the event location and add contact information.',
      EventActivity: {
        create: [
          {
            title: 'Opening Act',
            start_time: new Date('1970-01-01T16:00:00Z'),
            end_time: new Date('1970-01-01T17:30:00Z'),
            description: 'Local bands kick off the festival.',
            speaker: 'Local Artists',
          },
          {
            title: 'Headliner Performance',
            start_time: new Date('1970-01-01T19:00:00Z'),
            end_time: new Date('1970-01-01T21:00:00Z'),
            description: 'Main performance by featured artist.',
            speaker: 'Headline Artist',
          },
        ],
      },
    },
  });

  // Event with "Pending" status (null disapproval_reason)
  const codingBootcamp = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Full-Stack Coding Bootcamp',
      description:
        'Intensive 3-day coding bootcamp covering frontend and backend development.',
      category_id: categories[0].category_id, // Technology
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, IT Building, Room 101, Fulda, Germany',
      event_type: 'Workshop',
      event_date: new Date('2025-04-15T00:00:00Z'),
      event_start_time: new Date('1970-01-01T09:00:00Z'),
      event_end_time: new Date('1970-01-01T18:00:00Z'),
      event_banner: 'event-banner/coding-bootcamp.jpg',
      pets_allowed: false,
      special_arrangements: 'Laptops required',
      max_participants: 30,
      price: 150.0,
      status: 'Pending',
      disapproval_reason: null, // This makes it a pure "pending" event
      EventActivity: {
        create: [
          {
            title: 'Frontend Development with React',
            start_time: new Date('1970-01-01T09:00:00Z'),
            end_time: new Date('1970-01-01T12:00:00Z'),
            description: 'Learn modern React development techniques.',
            speaker: 'Frontend Expert',
          },
          {
            title: 'Backend APIs with Node.js',
            start_time: new Date('1970-01-01T13:00:00Z'),
            end_time: new Date('1970-01-01T16:00:00Z'),
            description: 'Build RESTful APIs using Node.js and Express.',
            speaker: 'Backend Developer',
          },
          {
            title: 'Database Design Workshop',
            start_time: new Date('1970-01-01T16:30:00Z'),
            end_time: new Date('1970-01-01T18:00:00Z'),
            description: 'Design efficient database schemas.',
            speaker: 'Database Architect',
          },
        ],
      },
    },
  });

  const techWorkshop = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Web Development Workshop',
      description: 'Hands-on workshop on modern web development technologies.',
      category_id: categories[0].category_id,
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, Computer Science Building, Fulda, Germany',
      event_type: 'Workshop',
      event_date: new Date('2025-03-10T00:00:00Z'),
      event_start_time: new Date('1970-01-01T10:00:00Z'),
      event_end_time: new Date('1970-01-01T15:00:00Z'),
      event_banner: 'event-banner/web-dev-workshop.jpg',
      pets_allowed: false,
      max_participants: 25,
      price: 40.0,
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Introduction to React',
            start_time: new Date('1970-01-01T10:00:00Z'),
            end_time: new Date('1970-01-01T12:00:00Z'),
            description: 'Learn the basics of React framework.',
            speaker: 'Tech Instructor',
          },
          {
            title: 'Building APIs with NestJS',
            start_time: new Date('1970-01-01T13:00:00Z'),
            end_time: new Date('1970-01-01T15:00:00Z'),
            description: 'Create RESTful APIs using NestJS.',
            speaker: 'Backend Expert',
          },
        ],
      },
    },
  });

  // Event with "Disapproved/Rejected" status
  const controversialEvent = await prisma.event.create({
    data: {
      owner_id: owner2.user_id,
      title: 'Controversial Debate Night',
      description: 'Open debate on sensitive political topics.',
      category_id: categories[2].category_id, // Business
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda Community Center, Fulda, Germany',
      event_type: 'Discussion',
      event_date: new Date('2025-06-10T00:00:00Z'),
      event_start_time: new Date('1970-01-01T19:00:00Z'),
      event_end_time: new Date('1970-01-01T21:00:00Z'),
      event_banner: 'event-banner/startup-pitch-night.jpg',
      pets_allowed: false,
      max_participants: 50,
      price: 10.0,
      status: 'Disapproved',
      disapproval_reason:
        'Event content may be inappropriate for the university community and could lead to conflicts.',
      EventActivity: {
        create: [
          {
            title: 'Opening Statements',
            start_time: new Date('1970-01-01T19:00:00Z'),
            end_time: new Date('1970-01-01T19:30:00Z'),
            description: 'Participants present their positions.',
            speaker: 'Debate Moderator',
          },
        ],
      },
    },
  });
  // Create events with "Ongoing" status for testing
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  const ongoingEvent = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Live Coding Session',
      description: 'Real-time coding workshop happening right now.',
      category_id: categories[0].category_id,
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, IT Lab, Fulda, Germany',
      event_type: 'Workshop',
      event_date: today,
      event_start_time: new Date(`1970-01-01T${String(currentHour - 1).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}:00Z`),
      event_end_time: new Date(`1970-01-01T${String(currentHour + 2).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}:00Z`),
      event_banner: 'event-banner/web-dev-workshop.jpg',
      pets_allowed: false,
      max_participants: 20,
      price: 0.00,
      status: 'Ongoing' as Event_status,
      EventActivity: {
        create: [
          {
            title: 'Live Coding',
            start_time: new Date(`1970-01-01T${String(currentHour - 1).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}:00Z`),
            end_time: new Date(`1970-01-01T${String(currentHour + 2).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}:00Z`),
            description: 'Interactive coding session.',
            speaker: 'Tech Instructor',
          },
        ],
      },
    },
  });

  // Create event with "Ended" status and reviews disabled (for testing)
  const oneWeekAgo = new Date(now);
  oneWeekAgo.setDate(now.getDate() - 8); // 8 days ago to ensure it's past the 1 week mark
  const endedEventDate = new Date(oneWeekAgo);
  const reviewsDisabledDate = new Date(oneWeekAgo);
  reviewsDisabledDate.setDate(oneWeekAgo.getDate() + 7); // Reviews disabled 1 week after event ended

  const endedEvent = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Past Tech Conference 2024',
      description: 'A technology conference that has already ended.',
      category_id: categories[0].category_id,
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, Main Hall, Fulda, Germany',
      event_type: 'Conference',
      event_date: endedEventDate,
      event_start_time: new Date('1970-01-01T09:00:00Z'),
      event_end_time: new Date('1970-01-01T17:00:00Z'),
      event_banner: 'event-banner/tech-summit-2024.jpg',
      pets_allowed: false,
      max_participants: 150,
      price: 30.00,
      status: 'Ended' as Event_status,
      reviews_disabled_at: reviewsDisabledDate, // Reviews already disabled
      EventActivity: {
        create: [
          {
            title: 'Keynote',
            start_time: new Date('1970-01-01T09:00:00Z'),
            end_time: new Date('1970-01-01T10:30:00Z'),
            description: 'Opening keynote speech.',
            speaker: 'Tech Leader',
          },
        ],
      },
    } as any,
  } as any);

  // Create another ended event without reviews disabled (will be processed by scheduled task)
  const recentEndedEvent = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Recent Workshop',
      description: 'A workshop that ended recently.',
      category_id: categories[0].category_id,
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, Room 201, Fulda, Germany',
      event_type: 'Workshop',
      event_date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      event_start_time: new Date('1970-01-01T10:00:00Z'),
      event_end_time: new Date('1970-01-01T14:00:00Z'),
      event_banner: 'event-banner/coding-bootcamp.jpg',
      pets_allowed: false,
      max_participants: 25,
      price: 20.00,
      status: 'Ended' as Event_status,
      reviews_disabled_at: null, // Will be set by scheduled task in 2 more days
      EventActivity: {
        create: [
          {
            title: 'Workshop Session',
            start_time: new Date('1970-01-01T10:00:00Z'),
            end_time: new Date('1970-01-01T14:00:00Z'),
            description: 'Hands-on workshop.',
            speaker: 'Workshop Leader',
          },
        ],
      },
    } as any,
  });

  // Create more ended events with reviews for testing
  const twoWeeksAgo = new Date(now);
  twoWeeksAgo.setDate(now.getDate() - 14);
  const threeWeeksAgo = new Date(now);
  threeWeeksAgo.setDate(now.getDate() - 21);
  const fourWeeksAgo = new Date(now);
  fourWeeksAgo.setDate(now.getDate() - 28);

  // Ended event 1: Music Festival (ended 2 weeks ago, reviews still open)
  const endedMusicFestival = await prisma.event.create({
    data: {
      owner_id: owner2.user_id,
      title: 'Summer Music Festival 2024',
      description: 'Outdoor music festival that ended recently.',
      category_id: categories[1].category_id, // Music
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda City Park, Fulda, Germany',
      event_type: 'Festival',
      event_date: twoWeeksAgo,
      event_start_time: new Date('1970-01-01T16:00:00Z'),
      event_end_time: new Date('1970-01-01T22:00:00Z'),
      event_banner: 'event-banner/music-festival.jpg',
      pets_allowed: false,
      max_participants: 500,
      price: 75.00,
      status: 'Ended' as Event_status,
      reviews_disabled_at: null, // Reviews still open (less than 1 week since end)
      EventActivity: {
        create: [
          {
            title: 'Opening Act',
            start_time: new Date('1970-01-01T16:00:00Z'),
            end_time: new Date('1970-01-01T17:30:00Z'),
            description: 'Local bands performance.',
            speaker: 'Local Artists',
          },
        ],
      },
    } as any,
  });

  // Ended event 2: Art Workshop (ended 3 weeks ago, reviews disabled)
  const endedArtWorkshop = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Digital Art Workshop',
      description: 'Workshop on digital art techniques that has ended.',
      category_id: categories[3].category_id, // Art
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, Art Building, Fulda, Germany',
      event_type: 'Workshop',
      event_date: threeWeeksAgo,
      event_start_time: new Date('1970-01-01T10:00:00Z'),
      event_end_time: new Date('1970-01-01T16:00:00Z'),
      event_banner: 'event-banner/art-exhibition.jpg',
      pets_allowed: false,
      max_participants: 30,
      price: 25.00,
      status: 'Ended' as Event_status,
      reviews_disabled_at: new Date(threeWeeksAgo.getTime() + 7 * 24 * 60 * 60 * 1000), // Disabled 1 week after
      EventActivity: {
        create: [
          {
            title: 'Digital Painting Session',
            start_time: new Date('1970-01-01T10:00:00Z'),
            end_time: new Date('1970-01-01T13:00:00Z'),
            description: 'Learn digital painting techniques.',
            speaker: 'Digital Artist',
          },
        ],
      },
    } as any,
  });

  // Ended event 3: Business Conference (ended 4 weeks ago, reviews disabled)
  const endedBusinessConference = await prisma.event.create({
    data: {
      owner_id: owner2.user_id,
      title: 'Business Innovation Conference 2024',
      description: 'Conference on business innovation and entrepreneurship.',
      category_id: categories[2].category_id, // Business
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, Business Hall, Fulda, Germany',
      event_type: 'Conference',
      event_date: fourWeeksAgo,
      event_start_time: new Date('1970-01-01T09:00:00Z'),
      event_end_time: new Date('1970-01-01T18:00:00Z'),
      event_banner: 'event-banner/startup-pitch-night.jpg',
      pets_allowed: false,
      max_participants: 200,
      price: 100.00,
      status: 'Ended' as Event_status,
      reviews_disabled_at: new Date(fourWeeksAgo.getTime() + 7 * 24 * 60 * 60 * 1000), // Disabled 1 week after
      EventActivity: {
        create: [
          {
            title: 'Keynote: Future of Business',
            start_time: new Date('1970-01-01T09:00:00Z'),
            end_time: new Date('1970-01-01T10:30:00Z'),
            description: 'Opening keynote on business innovation.',
            speaker: 'Business Leader',
          },
        ],
      },
    } as any,
  });

  console.log('Created additional events:');
  console.log(
    `- Changes Requested: ${musicConcert.title} (Pending with feedback)`,
  );
  console.log(
    `- Pure Pending: ${codingBootcamp.title} (Pending, awaiting review)`,
  );
  console.log(`- Rejected: ${controversialEvent.title} (Disapproved)`);
  console.log(`- Approved: ${techWorkshop.title} (Already approved)`);
  console.log(`- Ongoing: ${ongoingEvent.title} (Currently happening)`);
  console.log(`- Ended (Reviews Disabled): ${endedEvent.title} (Ended, reviews closed)`);
  console.log(`- Ended (Reviews Open): ${recentEndedEvent.title} (Ended, reviews still open)`);
  console.log(`- Ended (Reviews Open): ${endedMusicFestival.title} (Ended 2 weeks ago, reviews open)`);
  console.log(`- Ended (Reviews Disabled): ${endedArtWorkshop.title} (Ended 3 weeks ago, reviews closed)`);
  console.log(`- Ended (Reviews Disabled): ${endedBusinessConference.title} (Ended 4 weeks ago, reviews closed)`);

  // 5. Create Event Chat Groups (one for each event, with owner as member)
  const chatGroup1 = await prisma.chatGroup.create({
    data: {
      event_id: techEvent.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup2 = await prisma.chatGroup.create({
    data: {
      event_id: businessMeetup.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup3 = await prisma.chatGroup.create({
    data: {
      event_id: artExhibition.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup4 = await prisma.chatGroup.create({
    data: {
      event_id: sportsTournament.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup5 = await prisma.chatGroup.create({
    data: {
      event_id: musicConcert.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner2.user_id }],
      },
    },
  });

  const chatGroup6 = await prisma.chatGroup.create({
    data: {
      event_id: techWorkshop.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup7 = await prisma.chatGroup.create({
    data: {
      event_id: ongoingEvent.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup8 = await prisma.chatGroup.create({
    data: {
      event_id: endedEvent.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup9 = await prisma.chatGroup.create({
    data: {
      event_id: recentEndedEvent.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup10 = await prisma.chatGroup.create({
    data: {
      event_id: endedMusicFestival.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner2.user_id }],
      },
    },
  });

  const chatGroup11 = await prisma.chatGroup.create({
    data: {
      event_id: endedArtWorkshop.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  const chatGroup12 = await prisma.chatGroup.create({
    data: {
      event_id: endedBusinessConference.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner2.user_id }],
      },
    },
  });
  console.log('Created Event Chat Groups for all events.');

  // 6. Register Participants to events AND add them to chat groups
  // techEvent participations
  await prisma.participation.create({
    data: {
      user_id: participant.user_id,
      event_id: techEvent.event_id,
      status: 'Registered',
      qr_check_in_token: 'QR-CODE-1',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      user_id: participant.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant2.user_id,
      event_id: techEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-2',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      user_id: participant2.user_id,
    },
  });

  // businessMeetup participation
  await prisma.participation.create({
    data: {
      user_id: participant.user_id,
      event_id: businessMeetup.event_id,
      status: 'Registered',
      qr_check_in_token: 'QR-CODE-3',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup2.chat_group_id,
      user_id: participant.user_id,
    },
  });

  // techWorkshop participation
  await prisma.participation.create({
    data: {
      user_id: participant2.user_id,
      event_id: techWorkshop.event_id,
      status: 'Registered',
      qr_check_in_token: 'QR-CODE-4',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup6.chat_group_id,
      user_id: participant2.user_id,
    },
  });

  // artExhibition participation
  await prisma.participation.create({
    data: {
      user_id: participant3.user_id,
      event_id: artExhibition.event_id,
      status: 'Attended', // Changed to Attended for review testing
      qr_check_in_token: 'QR-CODE-5',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup3.chat_group_id,
      user_id: participant3.user_id,
    },
  });

  // sportsTournament participation
  await prisma.participation.create({
    data: {
      user_id: participant3.user_id,
      event_id: sportsTournament.event_id,
      status: 'Attended', // Changed to Attended for review testing
      qr_check_in_token: 'QR-CODE-6',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup4.chat_group_id,
      user_id: participant3.user_id,
    },
  });

  // Add more participations with "Attended" status for review testing
  // techEvent - more attendees
  await prisma.participation.create({
    data: {
      user_id: participant4.user_id,
      event_id: techEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-7',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      user_id: participant4.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant5.user_id,
      event_id: techEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-8',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      user_id: participant5.user_id,
    },
  });

  // businessMeetup - more attendees
  await prisma.participation.create({
    data: {
      user_id: participant4.user_id,
      event_id: businessMeetup.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-9',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup2.chat_group_id,
      user_id: participant4.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant6.user_id,
      event_id: businessMeetup.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-10',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup2.chat_group_id,
      user_id: participant6.user_id,
    },
  });

  // techWorkshop - more attendees
  await prisma.participation.create({
    data: {
      user_id: participant3.user_id,
      event_id: techWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-11',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup6.chat_group_id,
      user_id: participant3.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant7.user_id,
      event_id: techWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-12',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup6.chat_group_id,
      user_id: participant7.user_id,
    },
  });

  // sportsTournament - more attendees
  await prisma.participation.create({
    data: {
      user_id: participant4.user_id,
      event_id: sportsTournament.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-13',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup4.chat_group_id,
      user_id: participant4.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant8.user_id,
      event_id: sportsTournament.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-14',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup4.chat_group_id,
      user_id: participant8.user_id,
    },
  });

  // Add more "Attended" participations WITHOUT reviews for API testing
  // These users can review but haven't submitted reviews yet

  // Tech Event - users who attended but haven't reviewed
  await prisma.participation.create({
    data: {
      user_id: participant6.user_id,
      event_id: techEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-15',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      user_id: participant6.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant7.user_id,
      event_id: techEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-16',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      user_id: participant7.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant8.user_id,
      event_id: techEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-17',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      user_id: participant8.user_id,
    },
  });

  // Business Meetup - users who attended but haven't reviewed
  await prisma.participation.create({
    data: {
      user_id: participant5.user_id,
      event_id: businessMeetup.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-18',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup2.chat_group_id,
      user_id: participant5.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant7.user_id,
      event_id: businessMeetup.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-19',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup2.chat_group_id,
      user_id: participant7.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant8.user_id,
      event_id: businessMeetup.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-20',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup2.chat_group_id,
      user_id: participant8.user_id,
    },
  });

  // Art Exhibition - users who attended but haven't reviewed
  await prisma.participation.create({
    data: {
      user_id: participant4.user_id,
      event_id: artExhibition.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-21',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup3.chat_group_id,
      user_id: participant4.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant5.user_id,
      event_id: artExhibition.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-22',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup3.chat_group_id,
      user_id: participant5.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant6.user_id,
      event_id: artExhibition.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-23',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup3.chat_group_id,
      user_id: participant6.user_id,
    },
  });

  // Sports Tournament - users who attended but haven't reviewed
  await prisma.participation.create({
    data: {
      user_id: participant5.user_id,
      event_id: sportsTournament.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-24',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup4.chat_group_id,
      user_id: participant5.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant6.user_id,
      event_id: sportsTournament.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-25',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup4.chat_group_id,
      user_id: participant6.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant7.user_id,
      event_id: sportsTournament.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-26',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup4.chat_group_id,
      user_id: participant7.user_id,
    },
  });

  // Tech Workshop - users who attended but haven't reviewed
  await prisma.participation.create({
    data: {
      user_id: participant4.user_id,
      event_id: techWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-27',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup6.chat_group_id,
      user_id: participant4.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant5.user_id,
      event_id: techWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-28',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup6.chat_group_id,
      user_id: participant5.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant6.user_id,
      event_id: techWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-29',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup6.chat_group_id,
      user_id: participant6.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant8.user_id,
      event_id: techWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-30',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup6.chat_group_id,
      user_id: participant8.user_id,
    },
  });

  // Add participations for endedEvent (Past Tech Conference 2024) with "Attended" status
  await prisma.participation.create({
    data: {
      user_id: participant.user_id,
      event_id: endedEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-39',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup8.chat_group_id,
      user_id: participant.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant2.user_id,
      event_id: endedEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-40',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup8.chat_group_id,
      user_id: participant2.user_id,
    },
  });

  // Recent Ended Event participations (attended, no review yet)
  await prisma.participation.create({
    data: {
      user_id: participant3.user_id,
      event_id: recentEndedEvent.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-41',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup9.chat_group_id,
      user_id: participant3.user_id,
    },
  });

  // Add participations for new ended events with "Attended" status
  // Ended Music Festival participations
  await prisma.participation.create({
    data: {
      user_id: participant.user_id,
      event_id: endedMusicFestival.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-31',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup10.chat_group_id,
      user_id: participant.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant2.user_id,
      event_id: endedMusicFestival.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-32',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup10.chat_group_id,
      user_id: participant2.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant3.user_id,
      event_id: endedMusicFestival.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-33',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup10.chat_group_id,
      user_id: participant3.user_id,
    },
  });

  // Ended Music Festival - additional attendee without review
  await prisma.participation.create({
    data: {
      user_id: participant4.user_id,
      event_id: endedMusicFestival.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-42',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup10.chat_group_id,
      user_id: participant4.user_id,
    },
  });

  // Ended Art Workshop participations
  await prisma.participation.create({
    data: {
      user_id: participant4.user_id,
      event_id: endedArtWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-34',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup11.chat_group_id,
      user_id: participant4.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant5.user_id,
      event_id: endedArtWorkshop.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-35',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup11.chat_group_id,
      user_id: participant5.user_id,
    },
  });

  // Ended Business Conference participations
  await prisma.participation.create({
    data: {
      user_id: participant6.user_id,
      event_id: endedBusinessConference.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-36',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup12.chat_group_id,
      user_id: participant6.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant7.user_id,
      event_id: endedBusinessConference.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-37',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup12.chat_group_id,
      user_id: participant7.user_id,
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant8.user_id,
      event_id: endedBusinessConference.event_id,
      status: 'Attended',
      qr_check_in_token: 'QR-CODE-38',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup12.chat_group_id,
      user_id: participant8.user_id,
    },
  });

  console.log('Registered participants to events and added to chat groups.');
  console.log('Added users with "Attended" status who have NOT reviewed yet (for API testing).');

  // 7. Add Messages
  const message1 = await prisma.chatMessage.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      sender_id: owner.user_id,
      content: 'Welcome everyone to the Tech Summit!',
    },
  });

  await prisma.chatMessage.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      sender_id: participant.user_id,
      content: 'Thanks! Looking forward to it.',
    },
  });

  await prisma.chatMessage.create({
    data: {
      chat_group_id: chatGroup1.chat_group_id,
      sender_id: participant2.user_id,
      content: 'Excited to be here!',
    },
  });

  await prisma.chatMessage.create({
    data: {
      chat_group_id: chatGroup2.chat_group_id,
      sender_id: owner.user_id,
      content: 'Welcome to Startup Pitch Night!',
    },
  });

  // Update last_read_message_id for some members
  await prisma.chatGroupMember.update({
    where: {
      chat_group_id_user_id: {
        chat_group_id: chatGroup1.chat_group_id,
        user_id: participant.user_id,
      },
    },
    data: {
      last_read_message_id: message1.message_id,
    },
  });
  console.log('Added chat messages.');

  // 8. Add Reviews - ONLY for Ended events
  await prisma.review.createMany({
    data: [
      // Past Tech Conference 2024 (ended 8 days ago, reviews disabled)
      {
        event_id: endedEvent.event_id,
        user_id: participant.user_id,
        rating: 5,
        comment: 'Excellent past conference! The sessions were insightful and the networking was valuable.',
      },
      {
        event_id: endedEvent.event_id,
        user_id: participant2.user_id,
        rating: 4,
        comment: 'Great conference with knowledgeable speakers. Well-organized event.',
      },
      // Recent Ended Event (ended 5 days ago, reviews still open)
      {
        event_id: recentEndedEvent.event_id,
        user_id: participant.user_id,
        rating: 5,
        comment: 'Great workshop that just ended! Learned a lot about modern development practices.',
      },
      {
        event_id: recentEndedEvent.event_id,
        user_id: participant2.user_id,
        rating: 4,
        comment: 'Excellent content and well-organized. The hands-on sessions were very helpful.',
      },
      // Ended Music Festival (ended 2 weeks ago, reviews still open)
      {
        event_id: endedMusicFestival.event_id,
        user_id: participant.user_id,
        rating: 5,
        comment: 'Amazing music festival! The lineup was incredible and the atmosphere was electric. Best summer event!',
      },
      {
        event_id: endedMusicFestival.event_id,
        user_id: participant2.user_id,
        rating: 4,
        comment: 'Great festival with diverse music. The sound quality was excellent and the venue was perfect.',
      },
      {
        event_id: endedMusicFestival.event_id,
        user_id: participant3.user_id,
        rating: 5,
        comment: 'Unforgettable experience! The headliner performance was outstanding. Will definitely attend next year!',
      },
      // Ended Art Workshop (ended 3 weeks ago, reviews disabled)
      {
        event_id: endedArtWorkshop.event_id,
        user_id: participant4.user_id,
        rating: 5,
        comment: 'Fantastic digital art workshop! Learned advanced techniques that I use in my work now. Highly recommend!',
      },
      {
        event_id: endedArtWorkshop.event_id,
        user_id: participant5.user_id,
        rating: 4,
        comment: 'Great workshop with knowledgeable instructors. The digital painting session was particularly valuable.',
      },
      // Ended Business Conference (ended 4 weeks ago, reviews disabled)
      {
        event_id: endedBusinessConference.event_id,
        user_id: participant6.user_id,
        rating: 5,
        comment: 'Excellent conference on business innovation! The keynote was inspiring and networking opportunities were great.',
      },
      {
        event_id: endedBusinessConference.event_id,
        user_id: participant7.user_id,
        rating: 4,
        comment: 'Well-organized conference with valuable insights. The sessions on entrepreneurship were particularly useful.',
      },
      {
        event_id: endedBusinessConference.event_id,
        user_id: participant8.user_id,
        rating: 5,
        comment: 'Best business conference I\'ve attended! Made valuable connections and learned about cutting-edge business strategies.',
      },
    ],
  });
  console.log('Added comprehensive reviews with varied ratings (1-5 stars) across multiple events.');
  console.log('Added reviews for ended events (some with reviews still open, some with reviews disabled).');

  // 9. Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        user_id: participant.user_id,
        type: 'EventReminder',
        message: 'Tech Summit 2024 starts tomorrow!',
        is_read: false,
      },
      {
        user_id: participant.user_id,
        type: 'EventUpdate',
        message: 'New activity added to Startup Pitch Night',
        is_read: true,
      },
      {
        user_id: participant2.user_id,
        type: 'EventApproved',
        message: 'Your registration for Tech Summit 2024 has been confirmed',
        is_read: false,
      },
      {
        user_id: owner.user_id,
        type: 'NewParticipant',
        message: 'A new participant registered for Tech Summit 2024',
        is_read: false,
      },
    ],
  });
  console.log('Created notifications.');

  // 10. Create Event Summaries - ONLY for Ended events (with reviews)
  // Note: Non-ended events should not have EventSummary with ratings since they can't have reviews

  // Past Tech Conference 2024 (ended 8 days ago, reviews disabled)
  await prisma.eventSummary.create({
    data: {
      event_id: endedEvent.event_id,
      total_registered: 2,
      attendees: 2, // participant, participant2
      no_shows: 0,
      average_rating: 4.5, // (5+4)/2 = 4.5
    },
  });

  // Recent Ended Event (ended 5 days ago, reviews still open)
  await prisma.eventSummary.create({
    data: {
      event_id: recentEndedEvent.event_id,
      total_registered: 0,
      attendees: 0,
      no_shows: 0,
      average_rating: 4.5, // (5+4)/2 = 4.5
    },
  });

  // Ended Music Festival (ended 2 weeks ago, reviews still open)
  await prisma.eventSummary.create({
    data: {
      event_id: endedMusicFestival.event_id,
      total_registered: 3,
      attendees: 3, // participant, participant2, participant3
      no_shows: 0,
      average_rating: 4.67, // (5+4+5)/3 = 4.67
    },
  });

  // Ended Art Workshop (ended 3 weeks ago, reviews disabled)
  await prisma.eventSummary.create({
    data: {
      event_id: endedArtWorkshop.event_id,
      total_registered: 2,
      attendees: 2, // participant4, participant5
      no_shows: 0,
      average_rating: 4.5, // (5+4)/2 = 4.5
    },
  });

  // Ended Business Conference (ended 4 weeks ago, reviews disabled)
  await prisma.eventSummary.create({
    data: {
      event_id: endedBusinessConference.event_id,
      total_registered: 3,
      attendees: 3, // participant6, participant7, participant8
      no_shows: 0,
      average_rating: 4.67, // (5+4+5)/3 = 4.67
    },
  });
  console.log('Created event summaries with updated statistics.');

  // 11. Bulk Create Additional Events for tailored categories
  const extraEvents = [
    // Food
    {
      title: 'Street Food Festival',
      description: 'Experience the best street food from around the world.',
      category_name: 'Food',
      location: 'Fulda Market Square',
      type: 'Festival',
      price: 0,
      banner: 'street-food-festival.jpg',
    },
    {
      title: 'Vegan Cooking Masterclass',
      description: 'Learn to cook delicious vegan meals with Chef Anna.',
      category_name: 'Food',
      location: 'Fulda Culinary School',
      type: 'Workshop',
      price: 45,
      banner: 'vegan-cooking.jpg',
    },
    {
      title: 'Wine Tasting Evening',
      description: 'Sample fine wines from the Rhine region.',
      category_name: 'Food',
      location: 'Vintage Cellars',
      type: 'Social',
      price: 30,
      banner: 'wine-tasting.jpg',
    },
    // Education
    {
      title: 'Study Abroad Fair',
      description: 'Explore opportunities to study at partner universities.',
      category_name: 'Education',
      location: 'University Hall',
      type: 'Fair',
      price: 0,
      banner: 'study-abroad-fair.jpg',
    },
    {
      title: 'Scientific Writing Seminar',
      description: 'Improve your academic writing skills.',
      category_name: 'Education',
      location: 'Library Conference Room',
      type: 'Seminar',
      price: 0,
      banner: 'scientific-writing.jpg',
    },
    // Hobbies
    {
      title: 'DIY Potassium Soap Workshop',
      description: 'Make your own eco-friendly soap.',
      category_name: 'Hobbies',
      location: 'Community Center',
      type: 'Workshop',
      price: 15,
      is_sponsored: false,
      sponsorship_reason: "DIY potassium soap workshop for students",
      sponsorship_status: 'PENDING',
      banner: 'soap-workshop.jpg',
    },
    {
      title: 'Photography Walk',
      description: 'Capture the beauty of Fulda with local photographers.',
      category_name: 'Hobbies',
      location: 'Castle Gardens',
      type: 'Meetup',
      price: 0,
      is_sponsored: false,
      sponsorship_reason: "Photography walk for students",
      sponsorship_status: 'PENDING',
      banner: 'photography-walk.jpg',
    },
    {
      title: 'Board Game Night',
      description: 'Classic and modern board games for everyone.',
      category_name: 'Hobbies',
      location: 'Student Cafe',
      type: 'Social',
      price: 5,
      is_sponsored: false,
      sponsorship_reason: "Board game night for students",
      sponsorship_status: 'REJECTED',
      banner: 'board-game-night.jpg',
    },
    // Community
    {
      title: 'Charity Fun Run',
      description: '5k run to raise funds for local shelter.',
      category_name: 'Community',
      location: 'City Park',
      type: 'Charity',
      price: 10,
      banner: 'charity-run.jpg',
    },
    {
      title: 'Neighborhood Cleanup',
      description: 'Join us to keep our streets clean and green.',
      category_name: 'Community',
      location: 'North District',
      type: 'Volunteering',
      price: 0,
      is_sponsored: true,
      sponsorship_reason: "Keep our streets clean and green",
      sponsorship_status: 'APPROVED',
      banner: 'neighborhood-cleanup.jpg',
    },
    // Nature
    {
      title: 'Rhön Hiking Trip',
      description: 'Guided hike through the beautiful Rhön mountains.',
      category_name: 'Nature',
      location: 'Wasserkuppe',
      type: 'Trip',
      price: 20,
      is_sponsored: true,
      sponsorship_reason: "Hiking trip for students",
      sponsorship_status: 'APPROVED',
      banner: 'hiking-trip.jpg',
    },
    {
      title: 'Botanical Garden Tour',
      description: 'Discover rare plant species.',
      category_name: 'Nature',
      location: 'Fulda Botanical Gardens',
      type: 'Tour',
      price: 5,
      banner: 'botanical-garden.jpg',
    },
    // Music
    {
      title: 'Jazz Night',
      description: 'Smooth jazz evening at the Blue Note club.',
      category_name: 'Music',
      location: 'Blue Note Club',
      type: 'Concert',
      price: 15,
      banner: 'jazz-night.jpg',
    },
    // Sports
    {
      title: 'Yoga in the Park',
      description: 'Morning yoga session for all levels.',
      category_name: 'Sports',
      location: 'City Park Green',
      type: 'Class',
      price: 0,
      banner: 'yoga-park.jpg',
    },
    // Technology
    {
      title: 'Hackathon 2025',
      description: '24-hour coding challenge.',
      category_name: 'Technology',
      location: 'Innovation Hub',
      type: 'Competition',
      price: 0,
      banner: 'hackathon-2025.jpg',
    },
  ];

  for (const evt of extraEvents) {
    const category = categories.find((c) => c.name === evt.category_name);
    if (!category) continue;

    const newEvent = await prisma.event.create({
      data: {
        owner_id: owner.user_id,
        title: evt.title,
        description: evt.description,
        category_id: category.category_id,
        latitude: 50.55 + (Math.random() * 0.1 - 0.05),
        longitude: 9.68 + (Math.random() * 0.1 - 0.05),
        location: evt.location,
        event_type: evt.type,
        event_date: new Date(
          new Date().setMonth(
            new Date().getMonth() + Math.floor(Math.random() * 6),
          ),
        ),
        event_start_time: new Date('1970-01-01T10:00:00Z'),
        event_end_time: new Date('1970-01-01T12:00:00Z'),
        event_banner: `event-banner/${evt.banner}`,
        pets_allowed: Math.random() > 0.5,
        max_participants: 50,
        is_sponsored: evt.is_sponsored || false,
        sponsorship_reason: evt.sponsorship_reason || '',
        sponsorship_status: (evt as any).sponsorship_status || 'NONE',
        price: evt.price,
        status: 'Approved',
        EventActivity: {
          create: [
            {
              title: 'Main Event',
              start_time: new Date('1970-01-01T10:00:00Z'),
              end_time: new Date('1970-01-01T12:00:00Z'),
              description: 'The main activity.',
              speaker: 'Host',
            },
          ],
        },
      },
    });

    // Create Chat Group
    await prisma.chatGroup.create({
      data: {
        event_id: newEvent.event_id,
        type: 'Event',
        ChatGroupMember: {
          create: [{ user_id: owner.user_id }],
        },
      },
    });

    // Create Summary
    await prisma.eventSummary.create({
      data: {
        event_id: newEvent.event_id,
        total_registered: 0,
        attendees: 0,
        no_shows: 0,
        average_rating: 0,
      },
    });
  }
  console.log(
    `Created ${extraEvents.length} additional events across categories.`,
  );

  // 12. Create Tags for Coffee Buddies
  const tagsData = [
    'AI',
    'Machine Learning',
    'Startup',
    'Networking',
    'Web Development',
    'Mobile Apps',
    'Data Science',
    'Cloud Computing',
    'Beginner Friendly',
    'Advanced',
    'Career Development',
    'Entrepreneurship',
    'Design',
    'Photography',
    'Fitness',
    'Cooking',
    'Travel',
    'Music Production',
    'Gaming',
    'Sustainability',
  ];

  await prisma.tag.createMany({
    data: tagsData.map((name) => ({ name })),
  });

  const tags = await prisma.tag.findMany({
    orderBy: { tag_id: 'asc' },
  });
  console.log(`Created ${tags.length} tags for Coffee Buddies.`);

  // 13. Create Coffee Buddy Profiles and User Tags (Participants only)
  // Bob (participant) profile
  await prisma.coffeeBuddyProfile.create({
    data: {
      user_id: participant.user_id,
      bio: 'Music lover and tech enthusiast. Enjoy attending concerts and tech meetups.',
      location_preference: 'Fulda',
      is_active: true,
    },
  });

  await prisma.userTag.createMany({
    data: [
      {
        user_id: participant.user_id,
        tag_id: tags.find((t) => t.name === 'Music Production')!.tag_id,
      },
      {
        user_id: participant.user_id,
        tag_id: tags.find((t) => t.name === 'Web Development')!.tag_id,
      },
      {
        user_id: participant.user_id,
        tag_id: tags.find((t) => t.name === 'Beginner Friendly')!.tag_id,
      },
    ],
  });

  // Diana (participant2) profile
  await prisma.coffeeBuddyProfile.create({
    data: {
      user_id: participant2.user_id,
      bio: 'Tech professional interested in AI and digital art. Love exploring new technologies!',
      location_preference: 'Berlin, Munich',
      is_active: true,
    },
  });

  await prisma.userTag.createMany({
    data: [
      {
        user_id: participant2.user_id,
        tag_id: tags.find((t) => t.name === 'AI')!.tag_id,
      },
      {
        user_id: participant2.user_id,
        tag_id: tags.find((t) => t.name === 'Machine Learning')!.tag_id,
      },
      {
        user_id: participant2.user_id,
        tag_id: tags.find((t) => t.name === 'Design')!.tag_id,
      },
      {
        user_id: participant2.user_id,
        tag_id: tags.find((t) => t.name === 'Data Science')!.tag_id,
      },
    ],
  });

  // Eve (participant3) profile
  await prisma.coffeeBuddyProfile.create({
    data: {
      user_id: participant3.user_id,
      bio: 'Business student looking to network with entrepreneurs and startup founders.',
      location_preference: 'Frankfurt, Munich',
      is_active: true,
    },
  });

  await prisma.userTag.createMany({
    data: [
      {
        user_id: participant3.user_id,
        tag_id: tags.find((t) => t.name === 'Startup')!.tag_id,
      },
      {
        user_id: participant3.user_id,
        tag_id: tags.find((t) => t.name === 'Entrepreneurship')!.tag_id,
      },
      {
        user_id: participant3.user_id,
        tag_id: tags.find((t) => t.name === 'Career Development')!.tag_id,
      },
      {
        user_id: participant3.user_id,
        tag_id: tags.find((t) => t.name === 'Networking')!.tag_id,
      },
    ],
  });

  console.log(
    'Created Coffee Buddy profiles and user tags for participants only.',
  );

  // 14. Create some future events for testing upcoming event overlap
  const futureAIConference = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'AI & Machine Learning Conference 2026',
      description:
        'Deep dive into the latest AI technologies and applications.',
      category_id: categories[0].category_id, // Technology
      latitude: 52.52,
      longitude: 13.405,
      location: 'Berlin Convention Center, Berlin, Germany',
      event_type: 'Conference',
      event_date: new Date('2026-02-20T00:00:00Z'),
      event_start_time: new Date('1970-01-01T09:00:00Z'),
      event_end_time: new Date('1970-01-01T18:00:00Z'),
      event_banner: 'event-banner/tech-summit-2024.jpg',
      pets_allowed: false,
      max_participants: 300,
      price: 99.0,
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'AI Trends Keynote',
            start_time: new Date('1970-01-01T09:00:00Z'),
            end_time: new Date('1970-01-01T10:30:00Z'),
            description: 'Latest trends in AI and ML.',
            speaker: 'Dr. Sarah Chen',
          },
        ],
      },
    },
  });

  const futureStartupMeetup = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Startup Founders Meetup',
      description:
        'Monthly meetup for startup founders and aspiring entrepreneurs.',
      category_id: categories[2].category_id, // Business
      latitude: 50.1109,
      longitude: 8.6821,
      location: 'TechHub Frankfurt, Frankfurt, Germany',
      event_type: 'Networking',
      event_date: new Date('2026-02-15T00:00:00Z'),
      event_start_time: new Date('1970-01-01T18:00:00Z'),
      event_end_time: new Date('1970-01-01T21:00:00Z'),
      event_banner: 'event-banner/startup-pitch-night.jpg',
      pets_allowed: false,
      max_participants: 80,
      price: 0.0,
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Networking Session',
            start_time: new Date('1970-01-01T18:00:00Z'),
            end_time: new Date('1970-01-01T21:00:00Z'),
            description: 'Connect with fellow founders.',
            speaker: 'Community',
          },
        ],
      },
    },
  });

  // Create chat groups for future events
  await prisma.chatGroup.create({
    data: {
      event_id: futureAIConference.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  await prisma.chatGroup.create({
    data: {
      event_id: futureStartupMeetup.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [{ user_id: owner.user_id }],
      },
    },
  });

  // Register users for future events to test upcoming event overlap
  // Alice and Diana both registered for AI Conference (should match!)
  await prisma.participation.create({
    data: {
      user_id: owner.user_id,
      event_id: futureAIConference.event_id,
      status: 'Registered',
      qr_check_in_token: 'QR-FUTURE-1',
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant2.user_id,
      event_id: futureAIConference.event_id,
      status: 'Registered',
      qr_check_in_token: 'QR-FUTURE-2',
    },
  });

  // Alice and Eve both registered for Startup Meetup (should match!)
  await prisma.participation.create({
    data: {
      user_id: owner.user_id,
      event_id: futureStartupMeetup.event_id,
      status: 'Registered',
      qr_check_in_token: 'QR-FUTURE-3',
    },
  });

  await prisma.participation.create({
    data: {
      user_id: participant3.user_id,
      event_id: futureStartupMeetup.event_id,
      status: 'Registered',
      qr_check_in_token: 'QR-FUTURE-4',
    },
  });

  console.log(
    'Created future events and participations for testing upcoming event overlap.',
  );

  // 15. Create Coffee Buddy Requests (between participants only)
  const profiles = await prisma.coffeeBuddyProfile.findMany();

  // Bob sends request to Diana (pending)
  await prisma.coffeeBuddyRequest.create({
    data: {
      sender_id: profiles.find((p) => p.user_id === participant.user_id)!
        .profile_id,
      receiver_id: profiles.find((p) => p.user_id === participant2.user_id)!
        .profile_id,
      status: 'Pending',
      message:
        'Hi Diana! I saw we share interests in tech. Would love to connect!',
    },
  });

  // Diana sends request to Eve (accepted)
  await prisma.coffeeBuddyRequest.create({
    data: {
      sender_id: profiles.find((p) => p.user_id === participant2.user_id)!
        .profile_id,
      receiver_id: profiles.find((p) => p.user_id === participant3.user_id)!
        .profile_id,
      status: 'Accepted',
      message: "Hey Eve! We're both interested in startups. Let's connect!",
      responded_at: new Date(),
    },
  });

  // Create a private chat group for the accepted connection
  await prisma.chatGroup.create({
    data: {
      type: 'Private',
      is_active: true,
      ChatGroupMember: {
        create: [
          { user_id: participant2.user_id },
          { user_id: participant3.user_id },
        ],
      },
    },
  });

  // Eve sends request to Bob (rejected)
  await prisma.coffeeBuddyRequest.create({
    data: {
      sender_id: profiles.find((p) => p.user_id === participant3.user_id)!
        .profile_id,
      receiver_id: profiles.find((p) => p.user_id === participant.user_id)!
        .profile_id,
      status: 'Rejected',
      message: 'Hi Bob! Would like to connect for career advice.',
      responded_at: new Date(),
    },
  });

  console.log('Created Coffee Buddy connection requests between participants.');

  console.log('Seeding finished successfully.');
  console.log(
    `Default password for seeded users (${admin.email}, ${owner.email}, ${participant.email}): ${DEFAULT_PASSWORD}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
