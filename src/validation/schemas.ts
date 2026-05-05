import { z } from 'zod';

export const deviceRegisterSchema = z.object({
  macAddress: z.string().min(1),
  user: z.object({
    name: z.string().min(1),
    emergencyContactPhone: z.string().min(5),
  }),
  status: z.enum(['ACTIVE', 'INACTIVE', 'OFFLINE']).default('ACTIVE').optional(),
});

export const sosEventSchema = z.object({
  deviceId: z.string().min(1),
  details: z.record(z.string(), z.unknown()).optional(),
});

export const navigationRouteSchema = z.object({
  deviceId: z.string().min(1),
  destination: z.string().min(1),
  origin: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
});

export const sensorAlertSchema = z.object({
  type: z.enum(['FALL', 'TILT']),
});

export const gpsTelemetrySchema = z.object({
  lat: z.number(),
  lng: z.number(),
  speed: z.number().optional(),
});