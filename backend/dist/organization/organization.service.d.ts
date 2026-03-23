import { PrismaService } from '../prisma/prisma.service';
export declare class OrganizationService {
    private prisma;
    constructor(prisma: PrismaService);
    findById(id: number): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        plan: string;
    }>;
    updatePlan(id: number, plan: string): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        plan: string;
    }>;
}
