import { Controller, Get } from '@nestjs/common';
import { createSuccessResponse } from '../common/response';

@Controller()
export class HealthController {
  @Get('/health')
  health() {
    return createSuccessResponse(
      {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: process.env.VERSION || '1.0.0',
      },
      'System is healthy',
      'HEALTH_OK',
    );
  }
}