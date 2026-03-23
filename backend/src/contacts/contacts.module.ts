import { Module } from '@nestjs/common';
import { ContactsService } from './contacts.service';
import { ContactsController } from './contacts.controller';
import { PrismaService } from '../prisma/prisma.service';
import { QueueModule } from '../queue/queue.module';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [QueueModule, CommonModule],
  providers: [ContactsService, PrismaService],
  controllers: [ContactsController],
  exports: [ContactsService],
})
export class ContactsModule {}