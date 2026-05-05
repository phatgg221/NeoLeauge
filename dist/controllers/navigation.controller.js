"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNavigationRoute = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../lib/prisma");
const app_error_1 = require("../errors/app-error");
const maps_service_1 = require("../services/maps.service");
const tracking_service_1 = require("../services/tracking.service");
const createNavigationRoute = async (req, res) => {
    const { deviceId, destination, origin } = req.body;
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
    const currentLocation = origin ?? tracking_service_1.trackingService.getLastLocation(deviceId);
    if (!currentLocation) {
        throw new app_error_1.AppError('Current location is required to calculate a route', 400, 'LOCATION_REQUIRED');
    }
    const route = await maps_service_1.mapsService.createRoute(currentLocation, destination);
    tracking_service_1.trackingService.setActiveRoute(deviceId, route);
    const eventLog = await prisma_1.prisma.eventLog.create({
        data: {
            deviceId,
            eventType: client_1.EventType.NAVIGATION_START,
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
exports.createNavigationRoute = createNavigationRoute;
