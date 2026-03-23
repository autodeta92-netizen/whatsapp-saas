import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
type AuthUser = {
    id: number;
    email: string;
    role: string;
    organizationId: number;
};
export declare class AuthService {
    private userService;
    private jwtService;
    constructor(userService: UserService, jwtService: JwtService);
    validateUser(email: string, password: string): Promise<any>;
    login(user: any): Promise<{
        access_token: string;
        user: AuthUser;
    }>;
    register(email: string, password: string, organizationName: string): Promise<{
        access_token: string;
        user: AuthUser;
    }>;
    private toAuthUser;
}
export {};
