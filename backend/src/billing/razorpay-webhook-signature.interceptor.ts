import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { RazorpayWebhookService } from './razorpay-webhook.service';
import { UnauthorizedException } from '../common/exceptions';

@Injectable()
export class RazorpayWebhookSignatureInterceptor implements NestInterceptor {
  private readonly logger = new Logger('RazorpayWebhookSignatureInterceptor');

  constructor(private razorpayWebhookService: RazorpayWebhookService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<Request & { rawBody?: string }>();

    // Get signature from header
    const signature = request.headers['x-razorpay-signature'] as string;

    if (!signature) {
      this.logger.error('Missing Razorpay webhook signature header');
      throw new UnauthorizedException('Missing webhook signature');
    }

    // Get raw body - stored by middleware
    const bodyString = request.rawBody || JSON.stringify(request.body);

    // Verify signature
    this.logger.debug(`Verifying Razorpay webhook signature from ${request.ip}`);
    this.razorpayWebhookService.verifyRazorpaySignature(bodyString, signature);
    this.logger.debug('Razorpay webhook signature verified successfully');

    // Attach metadata to request for logging
    request['webhookVerified'] = true;
    request['webhookTimestamp'] = new Date();

    return next.handle();
  }
}
