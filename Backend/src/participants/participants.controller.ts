import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ParticipantsService } from './participants.service';

@Controller('')
export class ParticipantsController {
  constructor(private participantsService: ParticipantsService) {}

  @Get('/events/:eventId/participants')
  getallParticipants(@Param('eventId') eventId: string) {
    return this.participantsService.getEventsParticipants(Number(eventId));
  }

  @Get('/user/:userId/events')
  getUserParticipations(@Param('userId') userId: string) {
    return this.participantsService.getUserParticipations(Number(userId));
  }

  @Post('/events/:eventId/participants')
  createParticipant(
    @Param('eventId') eventId: string,
    @Body()
    body: {
      userId: number;
    },
  ) {
    return this.participantsService.createParticipant(
      body.userId,
      Number(eventId),
    );
  }
}
