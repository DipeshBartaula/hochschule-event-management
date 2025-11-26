// prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.createMany({
    data: [
      { name: 'Alice Johnson', email: 'alice@example.com', password: '123456' },
      { name: 'Bob Smith', email: 'bob@example.com', password: '123456' },
      {
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        password: '123456',
      },
      { name: 'David Lee', email: 'david@example.com', password: '123456' },
    ],
  });

  console.log('Users created');

  const events = await prisma.event.createMany({
    data: [
      {
        name: 'Tech Conference',
        description: 'A conference for developers and tech enthusiasts.',
        organizer: 'Tech Corp',
        Location: 'HochSchule Fulda',
        eventDate: new Date('2025-12-15'),
      },
      {
        name: 'Startup Meetup',
        description: 'Meet founders and share ideas.',
        organizer: 'Startup Hub',
        Location: 'HochSchule Fulda',
        eventDate: new Date('2025-11-29'),
      },
      {
        name: 'Hackathon',
        description: '24-hour coding competition.',
        organizer: 'Code Masters',
        Location: 'HochSchule Fulda',
        eventDate: new Date('2026-01-10'),
      },
    ],
  });

  console.log('Events created');

  await prisma.eventParticipant.createMany({
    data: [
      { userid: 2, eventid: 1 },
      { userid: 2, eventid: 1 },
      { userid: 3, eventid: 2 },
      { userid: 4, eventid: 3 },
    ],
  });

  console.log('Event participants created!');
}

main()
  .then(() => console.log('Seed completed'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
