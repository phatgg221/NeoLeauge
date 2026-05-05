import { Router } from 'express';
import { createNavigationRoute } from '../controllers/navigation.controller';
import { validateBody } from '../middleware/validate.middleware';
import { navigationRouteSchema } from '../validation/schemas';

export const navigationRouter = Router();

navigationRouter.post('/route', validateBody(navigationRouteSchema), createNavigationRoute);