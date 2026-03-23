import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(email: string, password: string, organizationName: string) {
    const organization = await this.prisma.organization.create({
      data: { name: organizationName },
    });
    return this.prisma.user.create({
      data: {
        email,
        password,
        organizationId: organization.id,
      },
    });
  }

  async findById(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }
}