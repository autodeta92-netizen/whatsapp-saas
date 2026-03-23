import { Module } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';
import { PrismaService } from '../prisma/prisma.service';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [OrganizationService, PrismaService],
  controllers: [OrganizationController],
  exports: [OrganizationService],
})
export class OrganizationModule {}