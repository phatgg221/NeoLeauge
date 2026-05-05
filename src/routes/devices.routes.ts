import { Router } from 'express';
import { registerDevice } from '../controllers/devices.controller';
import { validateBody } from '../middleware/validate.middleware';
import { deviceRegisterSchema } from '../validation/schemas';

export const devicesRouter = Router();

devicesRouter.post('/register', validateBody(deviceRegisterSchema), registerDevice);