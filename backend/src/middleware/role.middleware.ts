import jwt, { JwtPayload } from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { AuthenticationError, RequestError } from '../utils/globalErrorHandler';
import { findOneUser } from '../services/user.services';

interface DecodedToken extends JwtPayload {
  userId: string;
}

export const verifyAdmin = async (
  req: Request & { userId?: DecodedToken['userId'] },
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.header('Authorization');

  if (!authHeader) {
    return next(new AuthenticationError('Missing Authorization Header'));
  }

  // Extract token from "Bearer <token>" format
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  try {
    const secretKey: string = process.env.JWT_SECRET_KEY || '';
    const decoded = jwt.verify(token, secretKey) as DecodedToken;
    req.userId = decoded.userId;
    const existingUser = await findOneUser({ id: decoded.userId });

    // Allow only ADMIN role to access user management
    if (existingUser && existingUser.role === 'ADMIN') {
      next();
    } else {
      next(new RequestError(`Admin can access user management only. This user can't access`));
    }
  } catch (error) {
    next(new AuthenticationError('Invalid Token'));
  }
};
