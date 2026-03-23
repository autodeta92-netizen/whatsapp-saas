import { UserService } from './user.service';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
export declare class UserController {
    private userService;
    private rateLimitService;
    constructor(userService: UserService, rateLimitService: RateLimitService);
    getProfile(req: any): Promise<import("../common/response").ApiResponse<{
        id: number;
        email: string;
        password: string;
        role: string;
        organizationId: number;
        createdAt: Date;
        updatedAt: Date;
    }>>;
}
