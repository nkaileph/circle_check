import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AuthTokenPayload } from '../types.js';
import { store } from '../data/store.js';
import { toPublicUser } from '../utils/transform.js';

export interface AuthenticatedRequest extends Request {
  userId?: number;
  userRole?: string;
}

const getTokenFromRequest = (req: Request): string | null => {
  const authHeader = req.header('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring('Bearer '.length);
  }

  const cookieToken = req.cookies?.[config.cookieName];
  return typeof cookieToken === 'string' ? cookieToken : null;
};

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = getTokenFromRequest(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, config.jwtSecret) as AuthTokenPayload;
    const user = store.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.userId = user.id;
    req.userRole = user.role;
    res.locals.user = toPublicUser(user);
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Authentication failed' });
  }
};

export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Admin role required' });
  }

  return next();
};
