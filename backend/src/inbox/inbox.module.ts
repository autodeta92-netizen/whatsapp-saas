import { Module } from '@nestjs/common';
import { InboxController } from './inbox.controller';
import { InboxGateway } from './inbox.gateway';
import { InboxService } from './inbox.service';
import { PrismaService } from '../prisma/prisma.service';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [InboxGateway, InboxService, PrismaService],
  controllers: [InboxController],
  exports: [InboxService, InboxGateway],
})
export class InboxModule {}