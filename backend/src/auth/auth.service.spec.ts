import { AuthService } from './auth.service';
import { ConflictException, UnauthorizedException } from '../common/exceptions';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

describe('AuthService', () => {
  const userService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  } as any;

  const jwtService = {
    sign: jest.fn().mockReturnValue('token'),
  } as any;

  const service = new AuthService(userService, jwtService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws unauthorized for invalid credentials', async () => {
    userService.findByEmail.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      password: 'hashed',
      role: 'member',
      organizationId: 2,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(service.validateUser('user@example.com', 'wrong')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('throws conflict when registering existing email', async () => {
    userService.findByEmail.mockResolvedValue({ id: 1 });

    await expect(
      service.register('existing@example.com', 'password123', 'Acme'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('registers and returns token payload for new user', async () => {
    userService.findByEmail.mockResolvedValueOnce(null);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    userService.create.mockResolvedValue({
      id: 11,
      email: 'new@example.com',
      role: 'member',
      organizationId: 21,
    });

    const result = await service.register('new@example.com', 'password123', 'Acme');

    expect(result.access_token).toBe('token');
    expect(result.user.organizationId).toBe(21);
    expect(jwtService.sign).toHaveBeenCalled();
  });
});
