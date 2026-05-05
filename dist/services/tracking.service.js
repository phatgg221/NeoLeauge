"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trackingService = exports.TrackingService = void 0;
const haversine_1 = require("../utils/haversine");
const TURN_THRESHOLD_METERS = 35;
class TrackingService {
    locations = new Map();
    routes = new Map();
    setActiveRoute(deviceId, route) {
        this.routes.set(deviceId, {
            route,
            nextStepIndex: 0,
            lastAnnouncedStepIndex: null,
        });
    }
    getLastLocation(deviceId) {
        return this.locations.get(deviceId) ?? null;
    }
    updateLocation(deviceId, location) {
        this.locations.set(deviceId, {
            ...location,
            updatedAt: new Date(),
        });
        return this.getRouteProgress(deviceId);
    }
    getRouteProgress(deviceId) {
        const session = this.routes.get(deviceId);
        if (!session) {
            return {
                activeRoute: null,
                nextStepIndex: null,
                nextStep: null,
                distanceToNextTurnMeters: null,
                completed: false,
                shouldAnnounce: false,
            };
        }
        const currentLocation = this.locations.get(deviceId);
        if (!currentLocation) {
            return {
                activeRoute: session.route,
                nextStepIndex: session.nextStepIndex,
                nextStep: session.route.steps[session.nextStepIndex] ?? null,
                distanceToNextTurnMeters: null,
                completed: false,
                shouldAnnounce: false,
            };
        }
        while (session.nextStepIndex < session.route.steps.length) {
            const currentStep = session.route.steps[session.nextStepIndex];
            const distanceToNextTurnMeters = (0, haversine_1.haversineDistanceMeters)(currentLocation, currentStep.endLocation);
            if (distanceToNextTurnMeters > TURN_THRESHOLD_METERS) {
                return {
                    activeRoute: session.route,
                    nextStepIndex: session.nextStepIndex,
                    nextStep: currentStep,
                    distanceToNextTurnMeters,
                    completed: false,
                    shouldAnnounce: false,
                };
            }
            if (session.lastAnnouncedStepIndex === session.nextStepIndex) {
                session.nextStepIndex += 1;
                continue;
            }
            session.lastAnnouncedStepIndex = session.nextStepIndex;
            session.nextStepIndex += 1;
            return {
                activeRoute: session.route,
                nextStepIndex: session.nextStepIndex,
                nextStep: currentStep,
                distanceToNextTurnMeters,
                completed: false,
                shouldAnnounce: true,
            };
        }
        this.routes.delete(deviceId);
        return {
            activeRoute: session.route,
            nextStepIndex: null,
            nextStep: null,
            distanceToNextTurnMeters: 0,
            completed: true,
            shouldAnnounce: false,
        };
    }
}
exports.TrackingService = TrackingService;
exports.trackingService = new TrackingService();
