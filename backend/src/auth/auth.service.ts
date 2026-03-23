import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';
import { ConflictException, UnauthorizedException, InternalServerException } from '../common/exceptions';

type AuthUser = {
  id: number;
  email: string;
  role: string;
  organizationId: number;
};

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    throw new UnauthorizedException('Invalid email or password');
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, orgId: user.organizationId };
    return {
      access_token: this.jwtService.sign(payload),
      user: this.toAuthUser(user),
    };
  }

  async register(email: string, password: string, organizationName: string) {
    try {
      // Check if email already exists
      const existingUser = await this.userService.findByEmail(email);
      if (existingUser) {
        throw new ConflictException('Email already registered', 'EMAIL_EXISTS');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await this.userService.create(email, hashedPassword, organizationName);
      return this.login(user);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerException('Registration failed');
    }
  }

  private toAuthUser(user: any): AuthUser {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    };
  }
}