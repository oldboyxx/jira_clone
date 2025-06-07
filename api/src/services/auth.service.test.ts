import { AuthService } from './auth.service';
import { User } from '../entities/User';
import { RegisterUserDto, LoginUserDto, UserDto, AuthResponseDto } from '../dtos/auth.dto.ts';
import { BadUserInputError } from '../errors';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

// Mock dependencies
jest.mock('../entities/User');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('class-validator');

// Default mock for validate to return no errors
(validate as jest.Mock).mockResolvedValue([]);

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserFindOne: jest.Mock;
  let mockUserCreate: jest.Mock;
  let mockUserSave: jest.Mock;
  let mockUserQueryBuilder: any; // For more complex queries like in login

  beforeEach(() => {
    authService = new AuthService();

    // Setup User mock implementations
    mockUserFindOne = User.findOne as jest.Mock;
    mockUserCreate = User.create as jest.Mock;
    // @ts-ignore
    mockUserSave = jest.fn().mockResolvedValue(undefined); // Mock for user.save()

    // Mock implementation for User.create and user.save()
    // @ts-ignore
    User.create = jest.fn().mockImplementation(dto => ({
      ...dto,
      id: Date.now(), // Assign a mock ID
      createdAt: new Date(),
      updatedAt: new Date(),
      save: mockUserSave,
    }));

    // Mock for query builder used in login
    mockUserQueryBuilder = {
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
    };
    // @ts-ignore
    User.createQueryBuilder = jest.fn(() => mockUserQueryBuilder);


    // Reset mocks before each test
    mockUserFindOne.mockReset();
    mockUserCreate.mockReset();
    mockUserSave.mockReset();
    (bcrypt.hash as jest.Mock).mockReset();
    (bcrypt.compare as jest.Mock).mockReset();
    (jwt.sign as jest.Mock).mockReset();
    (validate as jest.Mock).mockResolvedValue([]); // Default to no validation errors
  });

  describe('registerUser', () => {
    const registerDto: RegisterUserDto = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    it('should register a new user successfully', async () => {
      mockUserFindOne.mockResolvedValue(null); // No existing user
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      (jwt.sign as jest.Mock).mockReturnValue('mockToken');

      const expectedUserInstance = {
        ...registerDto,
        id: expect.any(Number),
        passwordHash: 'hashedPassword',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
        save: mockUserSave,
      };
      // @ts-ignore
      User.create = jest.fn().mockReturnValue(expectedUserInstance);


      const result = await authService.registerUser(registerDto);

      expect(validate).toHaveBeenCalledWith(plainToInstance(RegisterUserDto, registerDto));
      expect(mockUserFindOne).toHaveBeenCalledWith({ where: { email: registerDto.email } });
      expect(bcrypt.hash).toHaveBeenCalledWith(registerDto.password, 10);
      expect(User.create).toHaveBeenCalledWith({
        name: registerDto.name,
        email: registerDto.email,
        passwordHash: 'hashedPassword',
      });
      expect(mockUserSave).toHaveBeenCalled();
      expect(jwt.sign).toHaveBeenCalledWith(
        { id: expectedUserInstance.id, email: expectedUserInstance.email },
        process.env.JWT_SECRET || 'test-secret-for-jest', // ensure this matches setup or actual env
        { expiresIn: process.env.JWT_EXPIRES_IN || '1m' }
      );
      expect(result).toBeInstanceOf(AuthResponseDto);
      expect(result.user).toBeInstanceOf(UserDto);
      expect(result.user.email).toEqual(registerDto.email);
      expect(result.token).toEqual('mockToken');
    });

    it('should throw BadUserInputError if email already exists', async () => {
      mockUserFindOne.mockResolvedValue({ email: registerDto.email }); // Existing user

      await expect(authService.registerUser(registerDto)).rejects.toThrow(BadUserInputError);
      expect(mockUserFindOne).toHaveBeenCalledWith({ where: { email: registerDto.email } });
      expect(bcrypt.hash).not.toHaveBeenCalled();
    });

    it('should throw BadUserInputError if DTO validation fails', async () => {
      (validate as jest.Mock).mockResolvedValue([{ property: 'email', constraints: { isEmail: 'Invalid email' } }]);

      await expect(authService.registerUser(registerDto)).rejects.toThrow(BadUserInputError);
      expect(validate).toHaveBeenCalledWith(plainToInstance(RegisterUserDto, registerDto));
    });
  });

  describe('loginUser', () => {
    const loginDto: LoginUserDto = {
      email: 'test@example.com',
      password: 'password123',
    };
    const mockUser = {
      id: 1,
      name: 'Test User',
      email: loginDto.email,
      passwordHash: 'hashedPassword',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should login an existing user successfully', async () => {
      mockUserQueryBuilder.getOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true); // Password matches
      (jwt.sign as jest.Mock).mockReturnValue('mockToken');

      const result = await authService.loginUser(loginDto);

      expect(validate).toHaveBeenCalledWith(plainToInstance(LoginUserDto, loginDto));
      expect(User.createQueryBuilder).toHaveBeenCalledWith('user');
      expect(mockUserQueryBuilder.addSelect).toHaveBeenCalledWith('user.passwordHash');
      expect(mockUserQueryBuilder.where).toHaveBeenCalledWith('user.email = :email', { email: loginDto.email });
      expect(mockUserQueryBuilder.getOne).toHaveBeenCalled();
      expect(bcrypt.compare).toHaveBeenCalledWith(loginDto.password, mockUser.passwordHash);
      expect(jwt.sign).toHaveBeenCalledWith(
        { id: mockUser.id, email: mockUser.email },
        process.env.JWT_SECRET || 'test-secret-for-jest',
        { expiresIn: process.env.JWT_EXPIRES_IN || '1m' }
      );
      expect(result).toBeInstanceOf(AuthResponseDto);
      expect(result.user).toBeInstanceOf(UserDto);
      expect(result.user.email).toEqual(loginDto.email);
      expect(result.token).toEqual('mockToken');
    });

    it('should throw BadUserInputError if user not found', async () => {
      mockUserQueryBuilder.getOne.mockResolvedValue(null); // User not found

      await expect(authService.loginUser(loginDto)).rejects.toThrow(BadUserInputError);
      expect(mockUserQueryBuilder.getOne).toHaveBeenCalled();
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should throw BadUserInputError if password does not match', async () => {
      mockUserQueryBuilder.getOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false); // Password does not match

      await expect(authService.loginUser(loginDto)).rejects.toThrow(BadUserInputError);
      expect(bcrypt.compare).toHaveBeenCalledWith(loginDto.password, mockUser.passwordHash);
      expect(jwt.sign).not.toHaveBeenCalled();
    });

    it('should throw BadUserInputError if DTO validation fails', async () => {
      (validate as jest.Mock).mockResolvedValue([{ property: 'email', constraints: { isEmail: 'Invalid email' } }]);

      await expect(authService.loginUser(loginDto)).rejects.toThrow(BadUserInputError);
      expect(validate).toHaveBeenCalledWith(plainToInstance(LoginUserDto, loginDto));
    });
  });
});
