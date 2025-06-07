import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { User } from '../entities/User';
import { RegisterUserDto, LoginUserDto, UserDto, AuthResponseDto } from '../dtos/auth.dto.ts';
import { BadUserInputError, EntityNotFoundError } from '../errors'; // Assuming these exist and are appropriate
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

// TODO: Move JWT_SECRET and JWT_EXPIRES_IN to environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-very-secret-key-that-should-be-long-and-random';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h'; // e.g., 60, "2 days", "10h", "7d"

export class AuthService {
  async registerUser(registerUserDto: RegisterUserDto): Promise<AuthResponseDto> {
    const validationErrors = await validate(plainToInstance(RegisterUserDto, registerUserDto));
    if (validationErrors.length > 0) {
      throw new BadUserInputError({ fields: validationErrors });
    }

    const { name, email, password } = registerUserDto;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new BadUserInputError({ email: 'Email already exists.' });
    }

    const saltRounds = 10; // Or from config
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const newUser = User.create({
      name,
      email,
      passwordHash,
    });

    await newUser.save();

    const userDto = new UserDto(newUser);
    const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return new AuthResponseDto(userDto, token);
  }

  async loginUser(loginUserDto: LoginUserDto): Promise<AuthResponseDto> {
    const validationErrors = await validate(plainToInstance(LoginUserDto, loginUserDto));
    if (validationErrors.length > 0) {
      throw new BadUserInputError({ fields: validationErrors });
    }

    const { email, password } = loginUserDto;

    const user = await User.createQueryBuilder('user')
      .addSelect('user.passwordHash') // Explicitly select passwordHash
      .where('user.email = :email', { email })
      .getOne();

    if (!user) {
      // Throw a generic error to prevent email enumeration
      // Using EntityNotFoundError might be too specific if it translates to 404.
      // A custom InvalidCredentialsError(401) would be better.
      // For now, using BadUserInputError with a generic message, aiming for 401 on controller.
      throw new BadUserInputError({ general: 'Invalid email or password.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new BadUserInputError({ general: 'Invalid email or password.' });
    }

    const userDto = new UserDto(user); // UserDto will exclude passwordHash
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return new AuthResponseDto(userDto, token);
  }
}
