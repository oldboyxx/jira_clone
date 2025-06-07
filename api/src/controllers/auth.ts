import { Request, Response, NextFunction } from 'express';
import asyncHandler from 'express-async-handler';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AuthService } from '../services/auth.service';
import { RegisterUserDto, LoginUserDto, AuthResponseDto, UserDto } from '../dtos/auth.dto.ts';
import { BadUserInputError } from '../errors'; // Assuming this error class exists

const authService = new AuthService();

export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const registerUserDto = plainToInstance(RegisterUserDto, req.body);
  // Optional: Validate at controller level, though service does it too.
  // const errors = await validate(registerUserDto);
  // if (errors.length > 0) {
  //   throw new BadUserInputError({ fields: errors });
  // }

  try {
    const authResponse: AuthResponseDto = await authService.registerUser(registerUserDto);
    // Transform user object to UserDto explicitly for response if not already done by AuthResponseDto constructor
    authResponse.user = plainToInstance(UserDto, authResponse.user, { excludeExtraneousValues: true });
    res.status(201).json(authResponse);
  } catch (error) {
    // Specific error handling can be done here, or rely on global error middleware
    if (error instanceof BadUserInputError && error.message.includes('Email already exists')) {
        return res.status(422).json({ message: error.message, errors: (error as any).errors });
    }
    // Let global error handler deal with other BadUserInputError or unexpected errors
    next(error);
  }
});

export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const loginUserDto = plainToInstance(LoginUserDto, req.body);
  // Optional: Validate at controller level
  // const errors = await validate(loginUserDto);
  // if (errors.length > 0) {
  //   throw new BadUserInputError({ fields: errors });
  // }

  try {
    const authResponse: AuthResponseDto = await authService.loginUser(loginUserDto);
     // Transform user object to UserDto explicitly for response
    authResponse.user = plainToInstance(UserDto, authResponse.user, { excludeExtraneousValues: true });
    res.status(200).json(authResponse);
  } catch (error) {
    if (error instanceof BadUserInputError && error.message.includes('Invalid email or password')) {
      // Standard practice is 401 for invalid credentials
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    // Let global error handler deal with other BadUserInputError or unexpected errors
    next(error);
  }
});

// Optional: Get current user
export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  // This assumes that an authentication middleware has already verified the token
  // and attached the user object (or user ID) to the request, e.g., req.user.
  // For now, we'll assume req.user contains the authenticated user's data loaded by a middleware.
  // @ts-ignore // If 'currentUser' is not yet defined on Request type
  const currentUser = req.currentUser;

  if (!currentUser) {
    // This case should ideally be caught by the authenticateUser middleware,
    // but as a safeguard:
    return res.status(401).json({ message: 'Not authenticated or user data not found on request.' });
  }

  // Transform the User entity instance to UserDto for response
  const userDto = plainToInstance(UserDto, currentUser, { excludeExtraneousValues: true });
  res.status(200).json(userDto);
});
