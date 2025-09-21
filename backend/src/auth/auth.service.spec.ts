import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUsersService = {
    create: jest.fn(),
    findByEmail: jest.fn(),
    validatePassword: jest.fn(),
    updateLastLogin: jest.fn(),
    sanitizeUser: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signup', () => {
    it('should create a new user and return auth response', async () => {
      const signupData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      const mockUser = {
        _id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockToken = 'mock-jwt-token';

      mockUsersService.create.mockResolvedValue(mockUser);
      mockUsersService.sanitizeUser.mockReturnValue(mockUser);
      mockJwtService.sign.mockReturnValue(mockToken);

      const result = await service.signup(signupData);

      expect(mockUsersService.create).toHaveBeenCalledWith(signupData);
      expect(mockUsersService.sanitizeUser).toHaveBeenCalledWith(mockUser);
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: mockUser._id,
        email: mockUser.email,
        name: mockUser.name,
      });
      expect(result).toEqual({
        user: mockUser,
        access_token: mockToken,
      });
    });
  });

  describe('signin', () => {
    it('should sign in user with valid credentials', async () => {
      const signinData = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const mockUser = {
        _id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockToken = 'mock-jwt-token';

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUsersService.validatePassword.mockResolvedValue(true);
      mockUsersService.updateLastLogin.mockResolvedValue(undefined);
      mockUsersService.sanitizeUser.mockReturnValue(mockUser);
      mockJwtService.sign.mockReturnValue(mockToken);

      const result = await service.signin(signinData);

      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(signinData.email);
      expect(mockUsersService.validatePassword).toHaveBeenCalledWith(
        mockUser,
        signinData.password,
      );
      expect(mockUsersService.updateLastLogin).toHaveBeenCalledWith('user-id');
      expect(result).toEqual({
        user: mockUser,
        access_token: mockToken,
      });
    });

    it('should throw UnauthorizedException for invalid credentials', async () => {
      const signinData = {
        email: 'test@example.com',
        password: 'wrong-password',
      };

      const mockUser = {
        _id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUsersService.validatePassword.mockResolvedValue(false);

      await expect(service.signin(signinData)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when user not found', async () => {
      const signinData = {
        email: 'nonexistent@example.com',
        password: 'Password123!',
      };

      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(service.signin(signinData)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});