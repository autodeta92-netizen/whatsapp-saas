import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { InboxService } from './inbox.service';
export declare class InboxGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private inboxService;
    private readonly logger;
    private readonly jwtSecret;
    server: Server;
    constructor(inboxService: InboxService);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinOrg(orgId: number, client: Socket): void;
    handleSendMessage(data: {
        orgId: number;
        to: string;
        message: string;
    }, client: Socket): void;
    emitMessage(orgId: number, payload: unknown): void;
}
