import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AnalyticsService } from './analytics.service';
import { createSuccessResponse } from '../common/response';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(
    private analyticsService: AnalyticsService,
    private rateLimitService: RateLimitService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('campaigns')
  async getCampaignStats(@Request() req) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/analytics/campaigns');
    const stats = await this.analyticsService.getCampaignStats(req.user.orgId);
    return createSuccessResponse(stats, 'Campaign stats retrieved', 'STATS_FETCHED');
  }

  @UseGuards(JwtAuthGuard)
  @Get('messages')
  async getMessageStats(@Request() req) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/analytics/messages');
    const stats = await this.analyticsService.getMessageStats(req.user.orgId);
    return createSuccessResponse(stats, 'Message stats retrieved', 'STATS_FETCHED');
  }
}