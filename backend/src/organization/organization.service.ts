import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganizationService {
  constructor(private prisma: PrismaService) {}

  async findById(id: number) {
    return this.prisma.organization.findUnique({ where: { id } });
  }

  async updatePlan(id: number, plan: string) {
    return this.prisma.organization.update({
      where: { id },
      data: { plan },
    });
  }
}