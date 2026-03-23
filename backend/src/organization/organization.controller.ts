import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrganizationService } from './organization.service';
import { createSuccessResponse } from '../common/response';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';

@Controller('organization')
export class OrganizationController {
  constructor(
    private organizationService: OrganizationService,
    private rateLimitService: RateLimitService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getOrganization(@Request() req) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/organization');
    const org = await this.organizationService.findById(req.user.orgId);
    return createSuccessResponse(org, 'Organization retrieved', 'ORG_FETCHED');
  }
}