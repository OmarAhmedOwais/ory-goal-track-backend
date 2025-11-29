import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { AuthService } from '../../src/modules/auth/services/auth.service';
import { User } from '../../src/modules/auth/entities/user.entity';
import { LoginDto } from '../../src/modules/auth/dto/login.dto';

describe('AuthService', () => {
  let authService: AuthService;
  let userRepository: Record<string, jest.Mock>;
  let jwtService: Record<string, jest.Mock>;

  beforeEach(async () => {
    userRepository = {
      findOne: jest.fn(),
      findOneOrFail: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };
    jwtService = {
      sign: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: userRepository },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      userRepository.findOne.mockResolvedValue(null);
      userRepository.create.mockImplementation((dto: User) => dto);
      userRepository.save.mockImplementation((user: User) => ({
        ...user,
        id: '1',
      }));
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashedPassword' as never);

      const result = await authService.register('test@example.com', 'password');
      expect(result).toEqual({
        email: 'test@example.com',
        password: 'hashedPassword',
        id: '1',
      });
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should throw ConflictException if email exists', async () => {
      userRepository.findOne.mockResolvedValue({ email: 'test@example.com' });
      await expect(
        authService.register('test@example.com', 'password'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should return a token for valid credentials', async () => {
      const credentials: LoginDto = {
        email: 'test@example.com',
        password: 'password',
      };
      const user = {
        id: '1',
        email: 'test@example.com',
        password: 'hashedPassword',
      };
      const expectedToken = 'jwt-token';

      userRepository.findOne.mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
      jwtService.sign.mockReturnValue(expectedToken);

      const result = await authService.login(
        credentials.email,
        credentials.password,
      );

      expect(result).toEqual({
        access_token: expectedToken,
        user: { id: '1', email: 'test@example.com' },
      });
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: credentials.email },
        select: ['id', 'email', 'password'],
      });
    });

    it('should throw UnauthorizedException for invalid credentials', async () => {
      const credentials = { email: 'test@example.com', password: 'password' };
      userRepository.findOne.mockResolvedValue(null);

      await expect(
        authService.login(credentials.email, credentials.password),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
