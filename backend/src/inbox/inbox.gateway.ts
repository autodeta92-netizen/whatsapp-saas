import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { InboxService } from './inbox.service';
import * as jwt from 'jsonwebtoken';
import { getJwtSecret } from '../common/security-config';
import { getAllowedOrigins, isAllowedOrigin } from '../common/cors';

type SocketJwtPayload = jwt.JwtPayload & {
  orgId?: number;
  sub?: number;
};

@WebSocketGateway({
  cors: {
    origin: (origin, callback) => {
      const allowedOrigins = getAllowedOrigins();
      if (isAllowedOrigin(origin, allowedOrigins)) {
        callback(null, true);
        return;
      }

      callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
  },
})
export class InboxGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger('InboxGateway');
  private readonly jwtSecret = getJwtSecret();

  @WebSocketServer()
  server: Server;

  constructor(private inboxService: InboxService) {}

  handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;
    if (!token) {
      client.disconnect();
      return;
    }

    try {
      const payload = jwt.verify(token, this.jwtSecret) as unknown as SocketJwtPayload;

      if (typeof payload.orgId !== 'number' || typeof payload.sub !== 'number') {
        client.disconnect();
        return;
      }

      client.data.user = { orgId: payload.orgId, userId: payload.sub };
      client.join(`org-${payload.orgId}`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-org')
  handleJoinOrg(
    @MessageBody() orgId: number,
    @ConnectedSocket() client: Socket,
  ) {
    if (client.data.user?.orgId === orgId) {
      client.join(`org-${orgId}`);
    }
  }

  @SubscribeMessage('send-message')
  handleSendMessage(
    @MessageBody() data: { orgId: number; to: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userOrgId = client.data.user?.orgId;
    if (typeof userOrgId !== 'number' || userOrgId !== data.orgId) {
      this.logger.warn(`Blocked send-message org spoof attempt from socket ${client.id}`);
      return;
    }

    this.server.to(`org-${userOrgId}`).emit('new-message', {
      content: data.message,
      direction: 'outbound',
      to: data.to,
      createdAt: new Date().toISOString(),
    });
  }

  emitMessage(orgId: number, payload: unknown) {
    this.server.to(`org-${orgId}`).emit('new-message', payload);
  }
}