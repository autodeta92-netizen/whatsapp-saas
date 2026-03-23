import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { InboxService } from './inbox.service';
import { createSuccessResponse } from '../common/response';

@Controller('inbox')
export class InboxController {
  constructor(private inboxService: InboxService) {}

  @UseGuards(JwtAuthGuard)
  @Get('messages')
  async getMessages(@Request() req) {
    const messages = await this.inboxService.getMessages(req.user.orgId);
    return createSuccessResponse(messages, 'Messages retrieved', 'MESSAGES_FETCHED');
  }
}