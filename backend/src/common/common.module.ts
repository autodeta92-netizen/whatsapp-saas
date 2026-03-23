import { Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';
import { RateLimitService } from './rate-limit/rate-limit.service';

@Module({
  imports: [LoggerModule],
  providers: [RateLimitService],
  exports: [RateLimitService, LoggerModule],
})
export class CommonModule {}
