let messages = [
  {
    id: 1,
    eventId: 1,
    userName: "Alice",
    text: "Excited to meet everyone at Tech Meetup!",
    createdAt: "2025-04-10T10:00:00Z",
  },
  {
    id: 2,
    eventId: 1,
    userName: "Bob",
    text: "Same here, anyone from Hochschule Fulda?",
    createdAt: "2025-04-10T10:05:00Z",
  },
  {
    id: 3,
    eventId: 2,
    userName: "Clara",
    text: "Who’s playing at Music Night?",
    createdAt: "2025-04-12T09:00:00Z",
  },
];

const chatService = {
  // later this becomes a fetch call
  getMessagesByEventId(eventId) {
    return messages.filter((m) => m.eventId === eventId);
  },

  // later this becomes POST /messages or socket emit
  addMessage({ eventId, userName, text }) {
    const newMessage = {
      id: Date.now(),
      eventId,
      userName,
      text,
      createdAt: new Date().toISOString(),
    };
    messages = [...messages, newMessage];
    return newMessage;
  },
};

export default chatService;
