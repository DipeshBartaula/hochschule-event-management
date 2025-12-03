const eventService = {
  getCategories() {
    return [
      { eventCategoryId: 1, eventCategoryName: "Tech" },
      { eventCategoryId: 2, eventCategoryName: "Music" },
      { eventCategoryId: 3, eventCategoryName: "Startup" },
    ];
  },

  getEvents() {
    return [
      { eventId: 1, eventName: "Tech Meetup Fulda", eventDate: "2025-04-20", eventCategoryId: 1 },
      { eventId: 2, eventName: "Campus Music Night", eventDate: "2025-05-10", eventCategoryId: 2 },
      { eventId: 3, eventName: "Startup Pitch Day", eventDate: "2025-06-01", eventCategoryId: 3 },
    ];
  },

  getEventById(id) {
    return this.getEvents().find((e) => e.eventId === id) ?? null;
  },

  getEventsByCategoryId(eventCategoryId) {
    return this.getEvents().filter(e => e.eventCategoryId === eventCategoryId);
  },

  getCategoryById(id) {
    return this.getCategories().find((c) => c.eventCategoryId === id) ?? null;
  },
};

export default eventService;