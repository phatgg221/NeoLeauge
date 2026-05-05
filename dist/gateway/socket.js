"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSocketGateway = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const ai_service_1 = require("../services/ai.service");
const emergency_service_1 = require("../services/emergency.service");
const tracking_service_1 = require("../services/tracking.service");
const schemas_1 = require("../validation/schemas");
const handshakeSchema = zod_1.z.object({
    deviceId: zod_1.z.string().min(1),
    macAddress: zod_1.z.string().min(1),
});
const sendCommand = (socket, payload) => {
    socket.emit('command', payload);
};
const registerSocketGateway = (io) => {
    io.use(async (socket, next) => {
        try {
            const auth = handshakeSchema.parse(socket.handshake.auth);
            const device = await prisma_1.prisma.device.findFirst({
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
        }
        catch (error) {
            next(error instanceof Error ? error : new Error('Invalid socket authentication'));
        }
    });
    io.on('connection', (socket) => {
        const device = socket.data.device;
        socket.emit('connected', { deviceId: device.id, macAddress: device.macAddress });
        socket.on('gps_telemetry', async (payload) => {
            try {
                const telemetry = schemas_1.gpsTelemetrySchema.parse(payload);
                const progress = tracking_service_1.trackingService.updateLocation(device.id, telemetry);
                await prisma_1.prisma.locationLog.create({
                    data: {
                        deviceId: device.id,
                        latitude: telemetry.lat,
                        longitude: telemetry.lng,
                    },
                });
                if (progress.shouldAnnounce && progress.nextStep) {
                    const text = await emergency_service_1.emergencyService.createVoicePrompt({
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
            }
            catch (error) {
                socket.emit('error', {
                    message: error instanceof Error ? error.message : 'Invalid gps_telemetry payload',
                });
            }
        });
        socket.on('sensor_alert', async (payload) => {
            try {
                const alert = schemas_1.sensorAlertSchema.parse(payload);
                const currentLocation = tracking_service_1.trackingService.getLastLocation(device.id) ?? undefined;
                await prisma_1.prisma.eventLog.create({
                    data: {
                        deviceId: device.id,
                        eventType: alert.type === 'FALL' ? client_1.EventType.FALL : client_1.EventType.SOS,
                        details: {
                            source: 'socket',
                            alertType: alert.type,
                        },
                    },
                });
                const emergencyText = await ai_service_1.aiService.generateSafetyPrompt({
                    deviceId: device.id,
                    eventType: alert.type,
                    currentLocation: currentLocation ?? undefined,
                });
                sendCommand(socket, {
                    action: 'speak',
                    text: emergencyText,
                });
            }
            catch (error) {
                socket.emit('error', {
                    message: error instanceof Error ? error.message : 'Invalid sensor_alert payload',
                });
            }
        });
    });
};
exports.registerSocketGateway = registerSocketGateway;
