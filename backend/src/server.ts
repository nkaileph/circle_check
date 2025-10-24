import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import alertsRoutes from './routes/alerts.js';
import { store } from './data/store.js';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (config.corsOrigins.length === 0 || config.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }),
);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/alerts', alertsRoutes);

const start = async () => {
  await store.init();
  app.listen(config.port, () => {
    console.log(`API server running on port ${config.port}`);
  });
};

start().catch((error) => {
  console.error('Failed to start server', error);
  process.exitCode = 1;
});
