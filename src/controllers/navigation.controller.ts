import type { Request, Response } from 'express';
import { EventType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/app-error';
import { mapsService } from '../services/maps.service';
import { trackingService } from '../services/tracking.service';

export const createNavigationRoute = async (req: Request, res: Response): Promise<void> => {
  const { deviceId, destination, origin } = req.body as {
    deviceId: string;
    destination: string;
    origin?: { lat: number; lng: number };
  };

  const device = await prisma.device.findUnique({
    where: {
      id: deviceId,
    },
    include: {
      user: true,
    },
  });

  if (!device) {
    throw new AppError('Device not found', 404, 'DEVICE_NOT_FOUND');
  }

  const currentLocation = origin ?? trackingService.getLastLocation(deviceId);

  if (!currentLocation) {
    throw new AppError('Current location is required to calculate a route', 400, 'LOCATION_REQUIRED');
  }

  const route = await mapsService.createRoute(currentLocation, destination);

  trackingService.setActiveRoute(deviceId, route);

  const eventLog = await prisma.eventLog.create({
    data: {
      deviceId,
      eventType: EventType.NAVIGATION_START,
      details: {
        destination,
        routeSteps: route.steps.length,
      },
    },
  });

  res.status(200).json({
    route,
    event: eventLog,
  });
};