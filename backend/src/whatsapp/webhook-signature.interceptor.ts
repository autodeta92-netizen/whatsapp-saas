import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { WebhookService } from './webhook.service';
import { UnauthorizedException } from '../common/exceptions';

@Injectable()
export class WebhookSignatureInterceptor implements NestInterceptor {
  private readonly logger = new Logger('WebhookSignatureInterceptor');

  constructor(private webhookService: WebhookService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<Request & { rawBody?: string }>();

    // Get signature from header (case-insensitive)
    const signature = request.headers['x-gupshup-signature'] as string;

    if (!signature) {
      this.logger.error('Missing webhook signature header');
      throw new UnauthorizedException('Missing webhook signature');
    }

    // Get raw body - stored by middleware
    const bodyString = request.rawBody || JSON.stringify(request.body);

    // Verify signature
    this.logger.debug(`Verifying webhook signature from ${request.ip}`);
    this.webhookService.verifyGupshupSignature(bodyString, signature);
    this.logger.debug('Webhook signature verified successfully');

    // Attach metadata to request for logging
    request['webhookVerified'] = true;
    request['webhookTimestamp'] = new Date();

    return next.handle();
  }
}

