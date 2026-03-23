import { Controller, Request, Post, UseGuards, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './local-auth.guard';
import { validateSchema, RegisterDtoSchema, LoginDtoSchema } from '../common/dtos/validation.schema';
import { createSuccessResponse } from '../common/response';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req, @Body() body: any) {
    validateSchema(LoginDtoSchema, body);
    const token = await this.authService.login(req.user);
    return createSuccessResponse(token, 'Login successful', 'LOGIN_SUCCESS');
  }

  @Post('register')
  async register(@Body() body: any) {
    const validatedData = validateSchema(RegisterDtoSchema, body);
    const token = await this.authService.register(
      validatedData.email,
      validatedData.password,
      validatedData.organizationName,
    );
    return createSuccessResponse(token, 'Registration successful', 'REGISTER_SUCCESS');
  }
}