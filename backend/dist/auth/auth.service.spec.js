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
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("./auth.service");
const exceptions_1 = require("../common/exceptions");
const bcrypt = __importStar(require("bcrypt"));
jest.mock('bcrypt', () => ({
    compare: jest.fn(),
    hash: jest.fn(),
}));
describe('AuthService', () => {
    const userService = {
        findByEmail: jest.fn(),
        create: jest.fn(),
    };
    const jwtService = {
        sign: jest.fn().mockReturnValue('token'),
    };
    const service = new auth_service_1.AuthService(userService, jwtService);
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('throws unauthorized for invalid credentials', async () => {
        userService.findByEmail.mockResolvedValue({
            id: 1,
            email: 'user@example.com',
            password: 'hashed',
            role: 'member',
            organizationId: 2,
        });
        bcrypt.compare.mockResolvedValue(false);
        await expect(service.validateUser('user@example.com', 'wrong')).rejects.toBeInstanceOf(exceptions_1.UnauthorizedException);
    });
    it('throws conflict when registering existing email', async () => {
        userService.findByEmail.mockResolvedValue({ id: 1 });
        await expect(service.register('existing@example.com', 'password123', 'Acme')).rejects.toBeInstanceOf(exceptions_1.ConflictException);
    });
    it('registers and returns token payload for new user', async () => {
        userService.findByEmail.mockResolvedValueOnce(null);
        bcrypt.hash.mockResolvedValue('hashed-password');
        userService.create.mockResolvedValue({
            id: 11,
            email: 'new@example.com',
            role: 'member',
            organizationId: 21,
        });
        const result = await service.register('new@example.com', 'password123', 'Acme');
        expect(result.access_token).toBe('token');
        expect(result.user.organizationId).toBe(21);
        expect(jwtService.sign).toHaveBeenCalled();
    });
});
//# sourceMappingURL=auth.service.spec.js.map