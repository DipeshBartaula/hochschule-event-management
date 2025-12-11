export const mockVerifyTicket = async (code, extra = {}) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    try {
        const ticketData = JSON.parse(code);
        if (ticketData.valid && ticketData.attendeeName) {
            return {
                valid: true,
                status: "success",
                data: {
                    attendeeName: ticketData.attendeeName,
                    eventName: ticketData.eventName || "Event",
                    eventId: ticketData.eventId,
                    checkedInAt: ticketData.checkedInAt || new Date().toLocaleTimeString(),
                }
            };
        }
    } catch (e) {
        if (code === "VALID123") {
            return {
                valid: true,
                status: "success",
                data: {
                    attendeeName: extra.attendeeName || "John Doe",
                    eventName: "Sample Event",
                    eventId: extra.eventId ?? 2,
                    ticketId: "TICKET-XYZ-123456789",
                    checkedInAt: new Date().toLocaleTimeString(),
                }
            };
        }
    }
    return {
        valid: false,
        status: "error",
        message: "Invalid Ticket Code"
    };
};
