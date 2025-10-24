import { Router } from 'express';
import { store } from '../data/store.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { toPublicUser } from '../utils/transform.js';

const router = Router();

router.get('/', authenticate, requireAdmin, (_req, res) => {
  const users = store.listUsers().map(toPublicUser);
  res.json({ users });
});

export default router;
