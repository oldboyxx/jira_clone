import { IsEmail, IsString, MinLength, MaxLength, IsNotEmpty } from 'class-validator';
import { Exclude, Expose } from 'class-transformer';

export class UserDto {
  @Expose()
  id: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  name: string;

  @Expose()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @Expose()
  avatarUrl?: string | null;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  // Exclude passwordHash by default, and any other sensitive fields
  @Exclude()
  passwordHash: string;

  constructor(partial: Partial<UserDto>) {
    Object.assign(this, partial);
  }
}

export class RegisterUserDto {
  @IsString({ message: 'Name must be a string.' })
  @IsNotEmpty({ message: 'Name is required.' })
  @MaxLength(100, { message: 'Name must be shorter than or equal to 100 characters.' })
  name: string;

  @IsEmail({}, { message: 'Email must be a valid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  @MaxLength(255, { message: 'Email must be shorter than or equal to 255 characters.' })
  email: string;

  @IsString({ message: 'Password must be a string.' })
  @IsNotEmpty({ message: 'Password is required.' })
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @MaxLength(100, { message: 'Password must be shorter than or equal to 100 characters.' }) // Max length for password, can be adjusted
  password: string;
}

export class LoginUserDto {
  @IsEmail({}, { message: 'Email must be a valid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  email: string;

  @IsString({ message: 'Password must be a string.' })
  @IsNotEmpty({ message: 'Password is required.' })
  password: string;
}

export class AuthResponseDto {
  user: UserDto;
  token: string;

  constructor(user: UserDto, token: string) {
    this.user = user;
    this.token = token;
  }
}
