import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AuthTokenPayload } from '../types.js';

export const createToken = (payload: AuthTokenPayload): string =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: config.tokenExpiresIn });
