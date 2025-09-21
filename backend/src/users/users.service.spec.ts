import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './user.schema';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs');

describe('UsersService', () => {
  let service: UsersService;
  let mockUserModel: any;

  const mockUser = {
    _id: 'user-id',
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashed-password',
    createdAt: new Date(),
    updatedAt: new Date(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    mockUserModel = jest.fn().mockImplementation((dto) => ({
      ...dto,
      save: jest.fn().mockResolvedValue({ ...dto, _id: 'user-id' }),
    }));
    
    mockUserModel.findOne = jest.fn().mockReturnValue({
      exec: jest.fn(),
    });
    
    mockUserModel.findById = jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        exec: jest.fn(),
      }),
    });
    
    mockUserModel.findByIdAndUpdate = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      const createUserData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      mockUserModel.findOne().exec.mockResolvedValue(null);

      const result = await service.create(createUserData);

      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        email: createUserData.email,
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(createUserData.password, 12);
      expect(mockUserModel).toHaveBeenCalledWith({
        email: createUserData.email,
        name: createUserData.name,
        password: 'hashed-password',
      });
    });

    it('should throw ConflictException if user already exists', async () => {
      const createUserData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      mockUserModel.findOne().exec.mockResolvedValue(mockUser);

      await expect(service.create(createUserData)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const email = 'test@example.com';
      mockUserModel.findOne().exec.mockResolvedValue(mockUser);

      const result = await service.findByEmail(email);

      expect(mockUserModel.findOne).toHaveBeenCalledWith({ email });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const email = 'nonexistent@example.com';
      mockUserModel.findOne().exec.mockResolvedValue(null);

      const result = await service.findByEmail(email);

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      const userId = 'user-id';
      mockUserModel.findById().select().exec.mockResolvedValue(mockUser);

      const result = await service.findById(userId);

      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });
  });

  describe('validatePassword', () => {
    it('should return true for valid password', async () => {
      const password = 'Password123!';
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validatePassword(mockUser as any, password);

      expect(bcrypt.compare).toHaveBeenCalledWith(password, mockUser.password);
      expect(result).toBe(true);
    });

    it('should return false for invalid password', async () => {
      const password = 'wrong-password';
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validatePassword(mockUser as any, password);

      expect(bcrypt.compare).toHaveBeenCalledWith(password, mockUser.password);
      expect(result).toBe(false);
    });
  });
});