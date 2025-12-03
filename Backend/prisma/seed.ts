import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();
const DEFAULT_PASSWORD = 'Password123!';

async function main() {
  console.log('Starting seeding...');

  // 1. Clean up existing data
  await prisma.chatMessage.deleteMany();
  await prisma.chatGroupMember.deleteMany();
  await prisma.chatGroup.deleteMany();
  await prisma.review.deleteMany();
  await prisma.participation.deleteMany();
  await prisma.eventMedia.deleteMany();
  await prisma.eventActivity.deleteMany();
  await prisma.eventSummary.deleteMany();
  await prisma.userInterest.deleteMany();
  await prisma.event.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('Database cleaned.');

  // 2. Create Categories
  const categoriesData = [
    { name: 'Technology' },
    { name: 'Music' },
    { name: 'Business' },
    { name: 'Art' },
    { name: 'Sports' },
  ];
  
  await prisma.category.createMany({ data: categoriesData });
  const categories = await prisma.category.findMany();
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
      location: 'Berlin Convention Center',
      event_date: new Date('2024-11-15T00:00:00Z'),
      event_time: new Date('1970-01-01T09:00:00Z'),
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
      EventMedia: {
        create: [
          { media_type: 'Poster', file_path: 'https://example.com/poster.jpg' },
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
      location: 'Frankfurt Innovation Hub',
      event_date: new Date('2025-02-15T18:30:00Z'),
      event_time: new Date('2025-02-15T18:30:00Z'),
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Networking Session',
            start_time: new Date('2025-02-15T18:30:00Z'),
            end_time: new Date('2025-02-15T19:30:00Z'),
            description: 'Meet founders, investors, and mentors.',
            speaker: 'Community Hosts',
          },
          {
            title: 'Pitch Session',
            start_time: new Date('2025-02-15T19:30:00Z'),
            end_time: new Date('2025-02-15T21:00:00Z'),
            description: 'Selected startups present their pitches.',
            speaker: 'Various Founders',
          },
        ],
      },
      EventMedia: {
        create: [
          { media_type: 'Poster', file_path: 'https://example.com/startup-pitch.jpg' },
        ],
      },
    },
  });
  console.log(`Created event:${businessMeetup.title}`)

  const artExhibition = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'Modern Art Exhibition',
      description: 'Gallery showcase of modern and digital art pieces.',
      category_id: categories[3].category_id, // Art
      location: 'Munich Art Gallery',
      event_date: new Date('2026-03-10T11:00:00Z'),
      event_time: new Date('2026-03-10T11:00:00Z'),
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Guided Tour',
            start_time: new Date('2026-03-10T11:00:00Z'),
            end_time: new Date('2026-03-10T12:00:00Z'),
            description: 'Curator-led tour of the main exhibits.',
            speaker: 'Gallery Curator',
          },
          {
            title: 'Artist Talk',
            start_time: new Date('2026-03-10T13:00:00Z'),
            end_time: new Date('2026-03-10T14:00:00Z'),
            description: 'Discussion with featured digital artists.',
            speaker: 'Featured Artists',
          },
        ],
      },
      EventMedia: {
        create: [
          { media_type: 'Poster', file_path: 'https://example.com/art-exhibit.jpg' },
        ],
      },
    },
  });
  console.log(`Created event: ${artExhibition.title}`)

  const sportsTournament = await prisma.event.create({
    data: {
      owner_id: owner.user_id,
      title: 'University Sports Day',
      description: 'Inter-department sports competitions and fun games.',
      category_id: categories[4].category_id, // Sports
      location: 'Fulda University Sports Ground',
      event_date: new Date('2026-05-25T09:30:00Z'),
      event_time: new Date('2026-05-25T09:30:00Z'),
      status: 'Approved',
      EventActivity: {
        create: [
          {
            title: 'Football Match',
            start_time: new Date('2026-05-25T10:00:00Z'),
            end_time: new Date('2026-05-25T11:30:00Z'),
            description: 'Department-level football tournament.',
            speaker: 'Sports Coordinator',
          },
          {
            title: 'Relay Race',
            start_time: new Date('2026-05-25T12:00:00Z'),
            end_time: new Date('2026-05-25T13:00:00Z'),
            description: '4x100m relay race between teams.',
            speaker: 'Athletics Coach',
          },
        ],
      },
      EventMedia: {
        create: [
          { media_type: 'Poster', file_path: 'https://example.com/sports-day.jpg' },
        ],
      },
    },
  });
  console.log(`Created event: ${sportsTournament.title}`)

  // 5. Register Participant
  await prisma.participation.create({
    data: {
      user_id: participant.user_id,
      event_id: techEvent.event_id,
      status: 'Registered',
      qr_check_in_token: 'unique-token-123',
    },
  });
  console.log('Registered Bob to the event.');

  // 6. Create Event Chat Group
  const chatGroup = await prisma.chatGroup.create({
    data: {
      event_id: techEvent.event_id,
      type: 'Event',
      ChatGroupMember: {
        create: [
          { user_id: owner.user_id },
          { user_id: participant.user_id },
        ],
      },
    },
  });
  console.log('Created Event Chat Group.');

  // 7. Add Messages
  await prisma.chatMessage.create({
    data: {
      chat_group_id: chatGroup.chat_group_id,
      sender_id: owner.user_id,
      content: 'Welcome everyone to the Tech Summit!',
    },
  });
  console.log('Added welcome message.');

  // 8. Add Review
  await prisma.review.create({
    data: {
      event_id: techEvent.event_id,
      user_id: participant.user_id,
      rating: 5,
      comment: 'Amazing experience, loved the AI workshop!',
    },
  });
  console.log('Added review.');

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
