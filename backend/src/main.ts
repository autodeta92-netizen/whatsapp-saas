import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { GlobalExceptionFilter } from './common/filters/exception.filter';
import * as express from 'express';
import { Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { getAllowedOrigins, isAllowedOrigin } from './common/cors';

type RequestWithMeta = express.Request & { requestId?: string; rawBody?: string };
const logger = new Logger('Bootstrap');

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });
  const expressApp = app.getHttpAdapter().getInstance();

  const trustProxyEnv = process.env.TRUST_PROXY?.trim();
  if (trustProxyEnv) {
    const normalized = trustProxyEnv.toLowerCase();
    if (normalized === 'true' || normalized === 'false') {
      expressApp.set('trust proxy', normalized === 'true');
    } else if (/^\d+$/.test(normalized)) {
      expressApp.set('trust proxy', Number(normalized));
    } else {
      expressApp.set('trust proxy', trustProxyEnv);
    }
  }

  // Middleware to capture raw body for webhook signature verification
  app.use(express.json({
    verify: (req: RequestWithMeta, res, buf) => {
      // Store raw body for signature verification
      if (req.path.includes('/webhook')) {
        req.rawBody = buf.toString('utf-8');
      }
    },
  }));
  app.use(express.urlencoded({ extended: true }));

  // Security Headers
  app.use(helmet({
    contentSecurityPolicy: false,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }));

  // Request metadata and timing logs
  app.use((req: RequestWithMeta, res, next) => {
    const startedAt = Date.now();
    req.requestId = req.headers['x-request-id']?.toString() || randomUUID();
    res.setHeader('x-request-id', req.requestId);

    res.on('finish', () => {
      logger.log(
        `[${req.requestId}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - startedAt}ms)`,
      );
    });

    next();
  });

  // Global Rate Limiting
  const limiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
      return req.path === '/health';
    },
  });
  app.use(limiter);

  // Webhooks have dedicated tighter limits
  const webhookLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 60,
    message: 'Webhook rate limit exceeded',
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(['/whatsapp/webhook', '/billing/webhook'], webhookLimiter);

  // CORS
  const allowedOrigins = getAllowedOrigins();
  app.enableCors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin, allowedOrigins)) {
        callback(null, true);
        return;
      }
      callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
  });

  // Global Exception Filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  await app.listen(3001);
  logger.log('Backend running on http://localhost:3001');
  logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}

bootstrap().catch((err) => {
  logger.error(`Bootstrap error: ${err?.message || err}`, err?.stack);
  process.exit(1);
});