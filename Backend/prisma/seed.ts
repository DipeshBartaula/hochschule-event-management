// prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.eventParticipant.deleteMany({});
  await prisma.event.deleteMany({});
  await prisma.user.deleteMany({});
  
  console.log('Cleared existing data');

  // Create users individually to get their IDs
  const alice = await prisma.user.create({
    data: { name: 'Alice Johnson', email: 'alice@example.com', password: '123456' },
  });
  const bob = await prisma.user.create({
    data: { name: 'Bob Smith', email: 'bob@example.com', password: '123456' },
  });
  const charlie = await prisma.user.create({
    data: { name: 'Charlie Brown', email: 'charlie@example.com', password: '123456' },
  });
  const david = await prisma.user.create({
    data: { name: 'David Lee', email: 'david@example.com', password: '123456' },
  });

  console.log('Users created');

  // Create events individually to get their IDs
  const techConf = await prisma.event.create({
    data: {
      name: 'Tech Conference',
      description: 'A conference for developers and tech enthusiasts.',
      organizer: 'Tech Corp',
      Location: 'HochSchule Fulda',
      eventDate: new Date('2025-12-15'),
    },
  });
  const startupMeetup = await prisma.event.create({
    data: {
      name: 'Startup Meetup',
      description: 'Meet founders and share ideas.',
      organizer: 'Startup Hub',
      Location: 'HochSchule Fulda',
      eventDate: new Date('2025-11-29'),
    },
  });
  const hackathon = await prisma.event.create({
    data: {
      name: 'Hackathon',
      description: '24-hour coding competition.',
      organizer: 'Code Masters',
      Location: 'HochSchule Fulda',
      eventDate: new Date('2026-01-10'),
    },
  });

  console.log('Events created');

  // Now use the actual IDs
  await prisma.eventParticipant.createMany({
    data: [
      { userid: alice.userid, eventid: techConf.eventid },
      { userid: bob.userid, eventid: techConf.eventid },
      { userid: charlie.userid, eventid: startupMeetup.eventid },
      { userid: david.userid, eventid: hackathon.eventid },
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
