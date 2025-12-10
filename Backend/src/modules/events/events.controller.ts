import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
@Controller('events')
export class EventController {
    @Post('join')
    @HttpCode(HttpStatus.OK)
    joinEvent(@Body() body: { event_id: number; user_id: number }) {
        console.log(`User ${body.user_id} joining event ${body.event_id}`);
        return {
            status: "success",
            message: "Successfully joined the event",
            joined: true,
            user_id: body.user_id,
            event_id: body.event_id
        };
    }
}
