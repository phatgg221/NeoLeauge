import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes';
import { errorMiddleware } from './middleware/error.middleware';

export const createApp = (): express.Express => {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/v1', apiRouter);
  app.use(errorMiddleware);

  return app;
};