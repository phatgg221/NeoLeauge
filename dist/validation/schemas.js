"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gpsTelemetrySchema = exports.sensorAlertSchema = exports.navigationRouteSchema = exports.sosEventSchema = exports.deviceRegisterSchema = void 0;
const zod_1 = require("zod");
exports.deviceRegisterSchema = zod_1.z.object({
    macAddress: zod_1.z.string().min(1),
    user: zod_1.z.object({
        name: zod_1.z.string().min(1),
        emergencyContactPhone: zod_1.z.string().min(5),
    }),
    status: zod_1.z.enum(['ACTIVE', 'INACTIVE', 'OFFLINE']).default('ACTIVE').optional(),
});
exports.sosEventSchema = zod_1.z.object({
    deviceId: zod_1.z.string().min(1),
    details: zod_1.z.record(zod_1.z.string(), zod_1.z.unknown()).optional(),
});
exports.navigationRouteSchema = zod_1.z.object({
    deviceId: zod_1.z.string().min(1),
    destination: zod_1.z.string().min(1),
    origin: zod_1.z
        .object({
        lat: zod_1.z.number(),
        lng: zod_1.z.number(),
    })
        .optional(),
});
exports.sensorAlertSchema = zod_1.z.object({
    type: zod_1.z.enum(['FALL', 'TILT']),
});
exports.gpsTelemetrySchema = zod_1.z.object({
    lat: zod_1.z.number(),
    lng: zod_1.z.number(),
    speed: zod_1.z.number().optional(),
});
