export declare class HealthController {
    health(): import("../common/response").ApiResponse<{
        status: string;
        timestamp: string;
        version: string;
    }>;
}
