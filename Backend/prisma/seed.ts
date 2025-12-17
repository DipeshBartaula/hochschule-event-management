import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import { existsSync, mkdirSync, copyFileSync } from 'fs';
import { join } from 'path';

const prisma = new PrismaClient();
const DEFAULT_PASSWORD = 'Password123!';

async function main() {
  console.log('Starting seeding...');

  // Ensure banner images exist in the configured banner storage directory.
  // In Docker we mount EVENT_BANNER_DIR (a volume) so we must copy seed images into it.
  const bannerDir = process.env.EVENT_BANNER_DIR || join(process.cwd(), 'event-banner');
  const seedBannerDir = join(process.cwd(), 'event-banner'); // repo folder (committed seed images)
  if (!existsSync(bannerDir)) mkdirSync(bannerDir, { recursive: true });
  const seedBanners = ['default-event-banner.svg'];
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
        create: [{ category_id: categories[0].category_id }, { category_id: categories[2].category_id }],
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
      latitude: 52.5200,
      longitude: 13.4050,
      location: 'Berlin, Germany',
      event_type: 'Conference',
      event_date: new Date('2024-11-15T00:00:00Z'),
      event_start_time: new Date('1970-01-01T09:00:00Z'),
      event_end_time: new Date('1970-01-01T17:00:00Z'),
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: false,
      special_arrangements: 'Wheelchair accessible',
      max_participants: 200,
      price: 50.00,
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
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: false,
      max_participants: 100,
      price: 25.00,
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
      longitude: 11.5820,
      location: 'Munich, Germany',
      event_type: 'Exhibition',
      event_date: new Date('2026-03-10T00:00:00Z'),
      event_start_time: new Date('1970-01-01T11:00:00Z'),
      event_end_time: new Date('1970-01-01T16:00:00Z'),
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: false,
      max_participants: 50,
      price: 15.00,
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
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: true,
      max_participants: 300,
      price: 0.00,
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
        create: [{ category_id: categories[1].category_id }, { category_id: categories[4].category_id }],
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
        create: [{ category_id: categories[0].category_id }, { category_id: categories[3].category_id }],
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
  console.log('Created additional users.');

  // Create more events with different statuses

  // Event with "Changes Requested" (Pending with disapproval_reason)
  const musicConcert = await prisma.event.create({
    data: {
      owner_id: owner2.user_id,
      title: 'Summer Music Festival',
      description: 'Outdoor music festival featuring local and international artists.',
      category_id: categories[1].category_id,
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda City Park, Fulda, Germany',
      event_type: 'Festival',
      event_date: new Date('2025-07-20T00:00:00Z'),
      event_start_time: new Date('1970-01-01T16:00:00Z'),
      event_end_time: new Date('1970-01-01T22:00:00Z'),
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: false,
      max_participants: 500,
      price: 75.00,
      status: 'Pending',
      disapproval_reason: 'Please provide more details about the event location and add contact information.',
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
      description: 'Intensive 3-day coding bootcamp covering frontend and backend development.',
      category_id: categories[0].category_id, // Technology
      latitude: 50.5558,
      longitude: 9.6808,
      location: 'Fulda University, IT Building, Room 101, Fulda, Germany',
      event_type: 'Workshop',
      event_date: new Date('2025-04-15T00:00:00Z'),
      event_start_time: new Date('1970-01-01T09:00:00Z'),
      event_end_time: new Date('1970-01-01T18:00:00Z'),
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: false,
      special_arrangements: 'Laptops required',
      max_participants: 30,
      price: 150.00,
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
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: false,
      max_participants: 25,
      price: 40.00,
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
      event_banner: 'event-banner/default-event-banner.svg',
      pets_allowed: false,
      max_participants: 50,
      price: 10.00,
      status: 'Disapproved',
      disapproval_reason: 'Event content may be inappropriate for the university community and could lead to conflicts.',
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
  console.log('Created additional events:');
  console.log(`- Changes Requested: ${musicConcert.title} (Pending with feedback)`);
  console.log(`- Pure Pending: ${codingBootcamp.title} (Pending, awaiting review)`);
  console.log(`- Rejected: ${controversialEvent.title} (Disapproved)`);
  console.log(`- Approved: ${techWorkshop.title} (Already approved)`);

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
      status: 'Registered',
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
      status: 'Registered',
      qr_check_in_token: 'QR-CODE-6',
    },
  });
  await prisma.chatGroupMember.create({
    data: {
      chat_group_id: chatGroup4.chat_group_id,
      user_id: participant3.user_id,
    },
  });
  console.log('Registered participants to events and added to chat groups.');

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

  // 8. Add Reviews
  await prisma.review.createMany({
    data: [
      {
        event_id: techEvent.event_id,
        user_id: participant.user_id,
        rating: 5,
        comment: 'Amazing experience, loved the AI workshop!',
      },
      {
        event_id: techEvent.event_id,
        user_id: participant2.user_id,
        rating: 4,
        comment: 'Great event, well organized. The keynote was inspiring.',
      },
      {
        event_id: businessMeetup.event_id,
        user_id: participant.user_id,
        rating: 5,
        comment: 'Excellent networking opportunity!',
      },
      {
        event_id: artExhibition.event_id,
        user_id: participant3.user_id,
        rating: 5,
        comment: 'Beautiful artwork and great curation.',
      },
    ],
  });
  console.log('Added reviews.');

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

  // 10. Create Event Summaries
  await prisma.eventSummary.create({
    data: {
      event_id: techEvent.event_id,
      total_registered: 2,
      attendees: 1,
      no_shows: 1,
      average_rating: 4.5,
    },
  });

  await prisma.eventSummary.create({
    data: {
      event_id: businessMeetup.event_id,
      total_registered: 1,
      attendees: 0,
      no_shows: 0,
      average_rating: 5.0,
    },
  });
  console.log('Created event summaries.');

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
