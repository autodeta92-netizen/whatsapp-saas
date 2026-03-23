import { Controller, Post, Get, Body, Request, UseGuards, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CampaignsService } from './campaigns.service';
import { validateSchema, CreateCampaignDtoSchema } from '../common/dtos/validation.schema';
import { createSuccessResponse } from '../common/response';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';

@Controller('campaigns')
export class CampaignsController {
  constructor(
    private campaignsService: CampaignsService,
    private rateLimitService: RateLimitService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createCampaign(@Request() req, @Body() body: any) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/campaigns');
    const validatedData = validateSchema(CreateCampaignDtoSchema, body);
    const result = await this.campaignsService.createCampaign(req.user.orgId, validatedData);
    return createSuccessResponse(result, 'Campaign created', 'CAMPAIGN_CREATED');
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/send')
  async sendCampaign(@Request() req, @Param('id') id: string) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/campaigns/:id/send');
    const result = await this.campaignsService.sendCampaign(+id, req.user.orgId);
    return createSuccessResponse(result, 'Campaign queued for sending', 'CAMPAIGN_SENT');
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getCampaigns(@Request() req) {
    const campaigns = await this.campaignsService.getCampaigns(req.user.orgId);
    return createSuccessResponse(campaigns, 'Campaigns retrieved', 'CAMPAIGNS_FETCHED');
  }
}