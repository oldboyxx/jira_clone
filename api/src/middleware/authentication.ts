import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { catchErrors, InvalidTokenError } from '../errors'; // Assuming InvalidTokenError is suitable
import { User } from '../entities/User'; // Adjusted path if necessary

// Ensure JWT_SECRET is loaded from environment variables
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  // This should ideally prevent the application from starting if JWT_SECRET is not set.
  // For now, logging an error or throwing a startup error.
  console.error("FATAL ERROR: JWT_SECRET is not defined in environment variables.");
  // throw new Error("FATAL ERROR: JWT_SECRET is not defined."); // Or handle this more gracefully
}

interface DecodedToken {
  id: number; // Assuming user ID is stored as 'id' in the token payload
  email: string;
  iat: number;
  exp: number;
}

export const authenticateUser = catchErrors(async (req: Request, _res: Response, next: NextFunction) => {
  if (!JWT_SECRET) {
    // If JWT_SECRET was not found at startup, this prevents runtime errors.
    // A more robust solution would be to ensure the app doesn't start without JWT_SECRET.
    throw new Error("Authentication system is not configured: JWT_SECRET missing.");
  }

  const token = getAuthTokenFromRequest(req);
  if (!token) {
    throw new InvalidTokenError('Authentication token not found.');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken;

    if (!decoded || !decoded.id) {
      throw new InvalidTokenError('Authentication token is invalid: User ID missing from token.');
    }

    const user = await User.findOne({ where: { id: decoded.id } });
    if (!user) {
      // This case means the user ID in a valid token doesn't exist in DB anymore.
      throw new InvalidTokenError('Authentication token is invalid: User not found.');
    }

    // Attach user to request object
    // Ensure your Express.Request interface is extended to include currentUser
    // @ts-ignore // If 'currentUser' is not yet defined on Request type
    req.currentUser = user;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new InvalidTokenError('Authentication token has expired.');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      // Covers malformed tokens, invalid signatures, etc.
      throw new InvalidTokenError(`Authentication token is invalid: ${error.message}`);
    }
    // For other errors, or if InvalidTokenError was already thrown
    if (error instanceof InvalidTokenError) {
      throw error;
    }
    // Fallback for unexpected errors during token processing
    throw new InvalidTokenError('Failed to authenticate token.');
  }
});

const getAuthTokenFromRequest = (req: Request): string | null => {
  const header = req.get('Authorization');
  if (!header) {
    return null;
  }
  const [bearer, token] = header.split(' ');
  return bearer === 'Bearer' && token ? token : null;
};
