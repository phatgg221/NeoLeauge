import { Router } from 'express';
import { createSosEvent } from '../controllers/events.controller';
import { validateBody } from '../middleware/validate.middleware';
import { sosEventSchema } from '../validation/schemas';

export const eventsRouter = Router();

eventsRouter.post('/sos', validateBody(sosEventSchema), createSosEvent);