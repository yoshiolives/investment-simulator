import express from 'express';
import cors from 'cors';
import { router as auth } from './routes/auth.routes';
import { router as strategies } from './routes/strategies.routes';

export const createServer = () => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/auth', auth);
  app.use('/strategies', strategies);   // 👈 make sure this line exists

  return app;
};

export default createServer;
