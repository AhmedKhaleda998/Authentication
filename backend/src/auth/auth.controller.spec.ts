import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    signup: jest.fn(),
    signin: jest.fn(),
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
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('signup', () => {
    it('should create a new user', async () => {
      const signupData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      const expectedResponse = {
        user: {
          _id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        access_token: 'mock-token',
      };

      mockAuthService.signup.mockResolvedValue(expectedResponse);

      const result = await controller.signup(signupData);

      expect(mockAuthService.signup).toHaveBeenCalledWith(signupData);
      expect(result).toEqual(expectedResponse);
    });
  });

  describe('signin', () => {
    it('should sign in user', async () => {
      const signinData = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const expectedResponse = {
        user: {
          _id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        access_token: 'mock-token',
      };

      mockAuthService.signin.mockResolvedValue(expectedResponse);

      const result = await controller.signin(signinData);

      expect(mockAuthService.signin).toHaveBeenCalledWith(signinData);
      expect(result).toEqual(expectedResponse);
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const mockRequest = {
        user: {
          _id: 'user-id',
          email: 'test@example.com',
          name: 'Test User',
        },
      };

      const result = await controller.getProfile(mockRequest);

      expect(result).toEqual({
        message: 'Welcome to the application.',
        user: mockRequest.user,
      });
    });
  });

  describe('logout', () => {
    it('should logout user', async () => {
      const result = await controller.logout();

      expect(result).toEqual({
        message: 'Successfully logged out. Please remove the token from client storage.',
      });
    });
  });
});