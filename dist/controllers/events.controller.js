"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSosEvent = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../lib/prisma");
const app_error_1 = require("../errors/app-error");
const emergency_service_1 = require("../services/emergency.service");
const tracking_service_1 = require("../services/tracking.service");
const createSosEvent = async (req, res) => {
    const { deviceId, details } = req.body;
    const device = await prisma_1.prisma.device.findUnique({
        where: {
            id: deviceId,
        },
        include: {
            user: true,
        },
    });
    if (!device) {
        throw new app_error_1.AppError('Device not found', 404, 'DEVICE_NOT_FOUND');
    }
    const eventLog = await prisma_1.prisma.eventLog.create({
        data: {
            deviceId,
            eventType: client_1.EventType.SOS,
            details: (details ?? {}),
        },
    });
    const currentLocation = tracking_service_1.trackingService.getLastLocation(deviceId) ?? undefined;
    const emergencyResult = await emergency_service_1.emergencyService.triggerEmergencyWorkflow({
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
exports.createSosEvent = createSosEvent;
