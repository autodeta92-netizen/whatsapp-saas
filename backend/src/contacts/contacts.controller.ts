import { Controller, Post, Get, Request, UseGuards, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ContactsService } from './contacts.service';
import { createSuccessResponse } from '../common/response';
import { RateLimitService } from '../common/rate-limit/rate-limit.service';
import { BadRequestException } from '../common/exceptions';

const MAX_CSV_SIZE_BYTES = Number(process.env.MAX_CSV_SIZE_BYTES || 2 * 1024 * 1024);

@Controller('contacts')
export class ContactsController {
  constructor(
    private contactsService: ContactsService,
    private rateLimitService: RateLimitService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: MAX_CSV_SIZE_BYTES,
      },
      fileFilter: (req, file, cb) => {
        const isCsvByMime =
          file.mimetype === 'text/csv' ||
          file.mimetype === 'application/vnd.ms-excel' ||
          file.mimetype === 'text/plain';
        const isCsvByExtension = file.originalname.toLowerCase().endsWith('.csv');

        if (!isCsvByMime || !isCsvByExtension) {
          cb(new BadRequestException('Only CSV files are allowed'), false);
          return;
        }

        cb(null, true);
      },
    }),
  )
  async uploadContacts(@Request() req, @UploadedFile() file: Express.Multer.File) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/contacts/upload');
    
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    const result = await this.contactsService.uploadContacts(req.user.orgId, file);
    return createSuccessResponse(result, 'Contacts uploaded successfully', 'CONTACTS_UPLOADED');
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getContacts(@Request() req) {
    this.rateLimitService.checkUserLimit(req.user.userId, '/contacts');
    const contacts = await this.contactsService.getContacts(req.user.orgId);
    return createSuccessResponse(contacts, 'Contacts retrieved', 'CONTACTS_FETCHED');
  }
}