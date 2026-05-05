import type { Request, Response } from 'express';
import { DeviceStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/app-error';

export const registerDevice = async (req: Request, res: Response): Promise<void> => {
  const { macAddress, user, status } = req.body as {
    macAddress: string;
    user: { name: string; emergencyContactPhone: string };
    status?: DeviceStatus;
  };

  const existingDevice = await prisma.device.findUnique({
    where: {
      macAddress,
    },
    include: {
      user: true,
    },
  });

  if (existingDevice) {
    const updatedDevice = await prisma.device.update({
      where: {
        macAddress,
      },
      data: {
        status: status ?? existingDevice.status,
        user: {
          update: {
            name: user.name,
            emergencyContactPhone: user.emergencyContactPhone,
          },
        },
      },
      include: {
        user: true,
      },
    });

    res.status(200).json({ device: updatedDevice });
    return;
  }

  const createdDevice = await prisma.device.create({
    data: {
      macAddress,
      status: status ?? DeviceStatus.ACTIVE,
      user: {
        create: {
          name: user.name,
          emergencyContactPhone: user.emergencyContactPhone,
        },
      },
    },
    include: {
      user: true,
    },
  });

  if (!createdDevice) {
    throw new AppError('Device registration failed', 500, 'DEVICE_REGISTRATION_FAILED');
  }

  res.status(201).json({ device: createdDevice });
};