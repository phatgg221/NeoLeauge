import type { Request, Response } from 'express';
import { EventType, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/app-error';
import { emergencyService } from '../services/emergency.service';
import { trackingService } from '../services/tracking.service';

export const createSosEvent = async (req: Request, res: Response): Promise<void> => {
  const { deviceId, details } = req.body as {
    deviceId: string;
    details?: Record<string, unknown>;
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

  const eventLog = await prisma.eventLog.create({
    data: {
      deviceId,
      eventType: EventType.SOS,
      details: (details ?? {}) as Prisma.InputJsonValue,
    },
  });

  const currentLocation = trackingService.getLastLocation(deviceId) ?? undefined;
  const emergencyResult = await emergencyService.triggerEmergencyWorkflow({
    deviceId,
    eventType: 'SOS',
    currentLocation,
  });

  res.status(201).json({
    event: eventLog,
    emergency: emergencyResult,
    device: {
      id: device.id,
      macAddress: device.macAddress,
      user: device.user,
    },
  });
};