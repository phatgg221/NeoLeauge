import type { Server, Socket } from 'socket.io';
import { EventType } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { aiService } from '../services/ai.service';
import { emergencyService } from '../services/emergency.service';
import { trackingService } from '../services/tracking.service';
import { gpsTelemetrySchema, sensorAlertSchema } from '../validation/schemas';

const handshakeSchema = z.object({
  deviceId: z.string().min(1),
  macAddress: z.string().min(1),
});

const sendCommand = (socket: Socket, payload: Record<string, unknown>): void => {
  socket.emit('command', payload);
};

export const registerSocketGateway = (io: Server): void => {
  io.use(async (socket, next) => {
    try {
      const auth = handshakeSchema.parse(socket.handshake.auth);
      const device = await prisma.device.findFirst({
        where: {
          id: auth.deviceId,
          macAddress: auth.macAddress,
        },
        include: {
          user: true,
        },
      });

      if (!device) {
        next(new Error('Unauthorized device'));
        return;
      }

      socket.data.device = device;
      next();
    } catch (error) {
      next(error instanceof Error ? error : new Error('Invalid socket authentication'));
    }
  });

  io.on('connection', (socket) => {
    const device = socket.data.device as {
      id: string;
      macAddress: string;
      userId: string;
      user: { id: string; name: string; emergencyContactPhone: string };
    };

    socket.emit('connected', { deviceId: device.id, macAddress: device.macAddress });

    socket.on('gps_telemetry', async (payload) => {
      try {
        const telemetry = gpsTelemetrySchema.parse(payload);
        const progress = trackingService.updateLocation(device.id, telemetry);

        await prisma.locationLog.create({
          data: {
            deviceId: device.id,
            latitude: telemetry.lat,
            longitude: telemetry.lng,
          },
        });

        if (progress.shouldAnnounce && progress.nextStep) {
          const text = await emergencyService.createVoicePrompt({
            deviceId: device.id,
            eventType: 'TILT',
            currentLocation: telemetry,
            nextStep: progress.nextStep,
          });

          sendCommand(socket, {
            action: 'speak',
            text: text || progress.nextStep.instruction,
            routeProgress: progress,
          });
        }

        if (progress.completed) {
          sendCommand(socket, {
            action: 'speak',
            text: 'Navigation complete. You have arrived at your destination.',
            routeProgress: progress,
          });
        }

        socket.emit('route_progress', progress);
      } catch (error) {
        socket.emit('error', {
          message: error instanceof Error ? error.message : 'Invalid gps_telemetry payload',
        });
      }
    });

    socket.on('sensor_alert', async (payload) => {
      try {
        const alert = sensorAlertSchema.parse(payload);
        const currentLocation = trackingService.getLastLocation(device.id) ?? undefined;

        await prisma.eventLog.create({
          data: {
            deviceId: device.id,
            eventType: alert.type === 'FALL' ? EventType.FALL : EventType.SOS,
            details: {
              source: 'socket',
              alertType: alert.type,
            },
          },
        });

        const emergencyText = await aiService.generateSafetyPrompt({
          deviceId: device.id,
          eventType: alert.type,
          currentLocation: currentLocation ?? undefined,
        });

        sendCommand(socket, {
          action: 'speak',
          text: emergencyText,
        });
      } catch (error) {
        socket.emit('error', {
          message: error instanceof Error ? error.message : 'Invalid sensor_alert payload',
        });
      }
    });
  });
};