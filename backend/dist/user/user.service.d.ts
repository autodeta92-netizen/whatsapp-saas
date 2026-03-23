import { PrismaService } from '../prisma/prisma.service';
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    findByEmail(email: string): Promise<{
        id: number;
        email: string;
        password: string;
        role: string;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(email: string, password: string, organizationName: string): Promise<{
        id: number;
        email: string;
        password: string;
        role: string;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findById(id: number): Promise<{
        id: number;
        email: string;
        password: string;
        role: string;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
