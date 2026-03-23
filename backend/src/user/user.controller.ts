import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';
import { createSuccessResponse } from '../common/response';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';

@Controller('user')
export class UserController {
  constructor(
    private userService: UserService,
    private rateLimitService: RateLimitService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/user/profile');
    const user = await this.userService.findById(req.user.userId);
    return createSuccessResponse(user, 'Profile retrieved', 'PROFILE_FETCHED');
  }
}