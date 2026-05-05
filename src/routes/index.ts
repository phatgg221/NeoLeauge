import { Router } from 'express';
import { devicesRouter } from './devices.routes';
import { eventsRouter } from './events.routes';
import { navigationRouter } from './navigation.routes';

export const apiRouter = Router();

apiRouter.use('/devices', devicesRouter);
apiRouter.use('/events', eventsRouter);
apiRouter.use('/navigation', navigationRouter);