import { Module } from '@nestjs/common';
import { WinstonModule, utilities as nestWinstonModuleUtilities } from 'nest-winston';
import * as winston from 'winston';

@Module({
  providers: [
    {
      provide: 'WINSTON_MODULE_PROVIDER',
      useFactory: () =>
        WinstonModule.createLogger({
          transports: [
            new winston.transports.Console({
              format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.ms(),
                nestWinstonModuleUtilities.format.nestLike('WhatsApp-SaaS', {
                  colors: true,
                  prettyPrint: true,
                }),
              ),
            }),
            // File transports for production
            new winston.transports.File({
              filename: 'logs/error.log',
              level: 'error',
              format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json(),
              ),
            }),
            new winston.transports.File({
              filename: 'logs/combined.log',
              format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json(),
              ),
            }),
          ],
        }),
    },
  ],
  exports: ['WINSTON_MODULE_PROVIDER'],
})
export class LoggerModule {}