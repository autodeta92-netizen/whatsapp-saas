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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const exception_filter_1 = require("./common/filters/exception.filter");
const express = __importStar(require("express"));
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const cors_1 = require("./common/cors");
const logger = new common_1.Logger('Bootstrap');
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        bodyParser: false,
    });
    const expressApp = app.getHttpAdapter().getInstance();
    const trustProxyEnv = process.env.TRUST_PROXY?.trim();
    if (trustProxyEnv) {
        const normalized = trustProxyEnv.toLowerCase();
        if (normalized === 'true' || normalized === 'false') {
            expressApp.set('trust proxy', normalized === 'true');
        }
        else if (/^\d+$/.test(normalized)) {
            expressApp.set('trust proxy', Number(normalized));
        }
        else {
            expressApp.set('trust proxy', trustProxyEnv);
        }
    }
    app.use(express.json({
        verify: (req, res, buf) => {
            if (req.path.includes('/webhook')) {
                req.rawBody = buf.toString('utf-8');
            }
        },
    }));
    app.use(express.urlencoded({ extended: true }));
    app.use((0, helmet_1.default)({
        contentSecurityPolicy: false,
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true,
        },
    }));
    app.use((req, res, next) => {
        const startedAt = Date.now();
        req.requestId = req.headers['x-request-id']?.toString() || (0, crypto_1.randomUUID)();
        res.setHeader('x-request-id', req.requestId);
        res.on('finish', () => {
            logger.log(`[${req.requestId}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - startedAt}ms)`);
        });
        next();
    });
    const limiter = (0, express_rate_limit_1.default)({
        windowMs: 1 * 60 * 1000,
        max: 100,
        message: 'Too many requests from this IP, please try again later.',
        standardHeaders: true,
        legacyHeaders: false,
        skip: (req) => {
            return req.path === '/health';
        },
    });
    app.use(limiter);
    const webhookLimiter = (0, express_rate_limit_1.default)({
        windowMs: 1 * 60 * 1000,
        max: 60,
        message: 'Webhook rate limit exceeded',
        standardHeaders: true,
        legacyHeaders: false,
    });
    app.use(['/whatsapp/webhook', '/billing/webhook'], webhookLimiter);
    const allowedOrigins = (0, cors_1.getAllowedOrigins)();
    app.enableCors({
        origin: (origin, callback) => {
            if ((0, cors_1.isAllowedOrigin)(origin, allowedOrigins)) {
                callback(null, true);
                return;
            }
            callback(new Error('CORS origin not allowed'));
        },
        credentials: true,
    });
    app.useGlobalFilters(new exception_filter_1.GlobalExceptionFilter());
    await app.listen(3001);
    logger.log('Backend running on http://localhost:3001');
    logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}
bootstrap().catch((err) => {
    logger.error(`Bootstrap error: ${err?.message || err}`, err?.stack);
    process.exit(1);
});
//# sourceMappingURL=main.js.map