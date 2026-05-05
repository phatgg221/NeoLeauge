import type { Coordinates, NavigationRoute, NavigationStep } from '../types/navigation';
import { haversineDistanceMeters } from '../utils/haversine';

export interface LocationSnapshot extends Coordinates {
  speed?: number;
  updatedAt: Date;
}

export interface RouteProgress {
  activeRoute: NavigationRoute | null;
  nextStepIndex: number | null;
  nextStep: NavigationStep | null;
  distanceToNextTurnMeters: number | null;
  completed: boolean;
  shouldAnnounce: boolean;
}

interface RouteSession {
  route: NavigationRoute;
  nextStepIndex: number;
  lastAnnouncedStepIndex: number | null;
}

const TURN_THRESHOLD_METERS = 35;

export class TrackingService {
  private readonly locations = new Map<string, LocationSnapshot>();
  private readonly routes = new Map<string, RouteSession>();

  setActiveRoute(deviceId: string, route: NavigationRoute): void {
    this.routes.set(deviceId, {
      route,
      nextStepIndex: 0,
      lastAnnouncedStepIndex: null,
    });
  }

  getLastLocation(deviceId: string): LocationSnapshot | null {
    return this.locations.get(deviceId) ?? null;
  }

  updateLocation(deviceId: string, location: Coordinates & { speed?: number }): RouteProgress {
    this.locations.set(deviceId, {
      ...location,
      updatedAt: new Date(),
    });

    return this.getRouteProgress(deviceId);
  }

  getRouteProgress(deviceId: string): RouteProgress {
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
      const distanceToNextTurnMeters = haversineDistanceMeters(currentLocation, currentStep.endLocation);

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

export const trackingService = new TrackingService();