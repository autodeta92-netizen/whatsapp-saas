import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(req: any, body: any): Promise<import("../common/response").ApiResponse<{
        access_token: string;
        user: {
            id: number;
            email: string;
            role: string;
            organizationId: number;
        };
    }>>;
    register(body: any): Promise<import("../common/response").ApiResponse<{
        access_token: string;
        user: {
            id: number;
            email: string;
            role: string;
            organizationId: number;
        };
    }>>;
}
