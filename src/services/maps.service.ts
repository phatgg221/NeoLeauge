import { Client } from '@googlemaps/google-maps-services-js';
import { env } from '../config/env';
import type { Coordinates, NavigationRoute, NavigationStep } from '../types/navigation';

const htmlTags = /<[^>]*>/g;

const normalizeInstruction = (instruction: string): string => {
  return instruction.replace(htmlTags, '').replace(/\s+/g, ' ').trim();
};

export class MapsService {
  private readonly client = new Client({});

  async geocodeDestination(destination: string): Promise<{ coordinates: Coordinates; formattedAddress: string }> {
    const response = await this.client.geocode({
      params: {
        address: destination,
        key: env.GOOGLE_MAPS_API_KEY,
      },
    });

    const firstResult = response.data.results[0];

    if (!firstResult?.geometry?.location) {
      throw new Error('Destination could not be resolved with Google Geocoding API');
    }

    return {
      coordinates: {
        lat: firstResult.geometry.location.lat,
        lng: firstResult.geometry.location.lng,
      },
      formattedAddress: firstResult.formatted_address,
    };
  }

  async createRoute(origin: Coordinates, destination: string): Promise<NavigationRoute> {
    const destinationLookup = await this.geocodeDestination(destination);

    const response = await this.client.directions({
      params: {
        origin: `${origin.lat},${origin.lng}`,
        destination: `${destinationLookup.coordinates.lat},${destinationLookup.coordinates.lng}`,
        key: env.GOOGLE_MAPS_API_KEY,
      },
    });

    const firstRoute = response.data.routes[0];
    const firstLeg = firstRoute?.legs[0];

    if (!firstLeg) {
      throw new Error('Directions API did not return a usable route');
    }

    const steps: NavigationStep[] = firstLeg.steps.map((step) => ({
      instruction: normalizeInstruction(step.html_instructions ?? ''),
      distanceMeters: step.distance?.value ?? 0,
      durationSeconds: step.duration?.value ?? 0,
      startLocation: {
        lat: step.start_location.lat,
        lng: step.start_location.lng,
      },
      endLocation: {
        lat: step.end_location.lat,
        lng: step.end_location.lng,
      },
      maneuver: step.maneuver,
    }));

    return {
      origin,
      destination: destinationLookup.coordinates,
      destinationLabel: destinationLookup.formattedAddress,
      steps,
    };
  }
}

export const mapsService = new MapsService();