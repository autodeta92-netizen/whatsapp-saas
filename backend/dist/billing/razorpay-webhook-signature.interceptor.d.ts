import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { RazorpayWebhookService } from './razorpay-webhook.service';
export declare class RazorpayWebhookSignatureInterceptor implements NestInterceptor {
    private razorpayWebhookService;
    private readonly logger;
    constructor(razorpayWebhookService: RazorpayWebhookService);
    intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>>;
}
