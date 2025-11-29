import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../../src/modules/auth/controllers/auth.controller';
import { AuthService } from '../../src/modules/auth/services/auth.service';
import { RegisterDto } from '../../src/modules/auth/dto/register.dto';
import { LoginDto } from '../../src/modules/auth/dto/login.dto';
import { User } from '../../src/modules/auth/entities/user.entity';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should call authService.register and return the result', async () => {
      const dto: RegisterDto = {
        email: 'test@example.com',
        password: 'password',
      };
      const user: User = {
        ...dto,
        id: '1',
        isActive: true,
        lastLoginAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;
      mockAuthService.register.mockResolvedValue(user);
      const result = await controller.register(dto);
      expect(result).toEqual(user);
      expect(mockAuthService.register).toHaveBeenCalledWith(
        dto.email,
        dto.password,
      );
    });
  });

  describe('login', () => {
    it('should call authService.login and return the result', async () => {
      const dto: LoginDto = { email: 'test@example.com', password: 'password' };
      const token = { access_token: 'jwt-token' };
      mockAuthService.login.mockResolvedValue(token);
      const result = await controller.login(dto);
      expect(result).toEqual(token);
      expect(mockAuthService.login).toHaveBeenCalledWith(
        dto.email,
        dto.password,
      );
    });
  });
});
