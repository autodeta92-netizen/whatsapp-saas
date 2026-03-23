import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { WebhookService } from './webhook.service';
export declare class WebhookSignatureInterceptor implements NestInterceptor {
    private webhookService;
    private readonly logger;
    constructor(webhookService: WebhookService);
    intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>>;
}
