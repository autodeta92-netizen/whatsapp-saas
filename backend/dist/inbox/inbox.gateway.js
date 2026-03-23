"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InboxGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const common_1 = require("@nestjs/common");
const socket_io_1 = require("socket.io");
const inbox_service_1 = require("./inbox.service");
const jwt = __importStar(require("jsonwebtoken"));
const security_config_1 = require("../common/security-config");
const cors_1 = require("../common/cors");
let InboxGateway = class InboxGateway {
    constructor(inboxService) {
        this.inboxService = inboxService;
        this.logger = new common_1.Logger('InboxGateway');
        this.jwtSecret = (0, security_config_1.getJwtSecret)();
    }
    handleConnection(client) {
        const token = client.handshake.auth?.token;
        if (!token) {
            client.disconnect();
            return;
        }
        try {
            const payload = jwt.verify(token, this.jwtSecret);
            if (typeof payload.orgId !== 'number' || typeof payload.sub !== 'number') {
                client.disconnect();
                return;
            }
            client.data.user = { orgId: payload.orgId, userId: payload.sub };
            client.join(`org-${payload.orgId}`);
        }
        catch {
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        this.logger.debug(`Client disconnected: ${client.id}`);
    }
    handleJoinOrg(orgId, client) {
        if (client.data.user?.orgId === orgId) {
            client.join(`org-${orgId}`);
        }
    }
    handleSendMessage(data, client) {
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
    emitMessage(orgId, payload) {
        this.server.to(`org-${orgId}`).emit('new-message', payload);
    }
};
exports.InboxGateway = InboxGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], InboxGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join-org'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], InboxGateway.prototype, "handleJoinOrg", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('send-message'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], InboxGateway.prototype, "handleSendMessage", null);
exports.InboxGateway = InboxGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: (origin, callback) => {
                const allowedOrigins = (0, cors_1.getAllowedOrigins)();
                if ((0, cors_1.isAllowedOrigin)(origin, allowedOrigins)) {
                    callback(null, true);
                    return;
                }
                callback(new Error('CORS origin not allowed'));
            },
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [inbox_service_1.InboxService])
], InboxGateway);
//# sourceMappingURL=inbox.gateway.js.map