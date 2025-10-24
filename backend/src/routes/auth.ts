import { Router, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { store } from '../data/store.js';
import { createToken } from '../utils/token.js';
import { toPublicUser } from '../utils/transform.js';
import { config } from '../config.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  location: z.string().min(1).max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const sendAuthResponse = (
  res: Response,
  token: string,
  user: ReturnType<typeof toPublicUser>,
) => {
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24,
  });

  res.json({
    token,
    user,
  });
};

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid input', issues: parsed.error.flatten() });
  }

  const { name, email, password, location } = parsed.data;

  const existing = store.findByEmail(email);
  if (existing) {
    return res.status(409).json({ message: 'An account with that email already exists' });
  }

  const user = await store.createUser({ name, email, password, location });
  const token = createToken({ sub: user.id, role: user.role });

  const publicUser = toPublicUser(user);
  sendAuthResponse(res, token, publicUser);
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  const { email, password } = parsed.data;
  const user = store.findByEmail(email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = createToken({ sub: user.id, role: user.role });
  const publicUser = toPublicUser(user);
  sendAuthResponse(res, token, publicUser);
});

router.post('/logout', (req, res) => {
  res.clearCookie(config.cookieName);
  res.status(204).send();
});

router.get('/me', authenticate, (req: AuthenticatedRequest, res) => {
  return res.json({ user: res.locals.user });
});

export default router;
