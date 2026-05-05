"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapsService = exports.MapsService = void 0;
const google_maps_services_js_1 = require("@googlemaps/google-maps-services-js");
const env_1 = require("../config/env");
const htmlTags = /<[^>]*>/g;
const normalizeInstruction = (instruction) => {
    return instruction.replace(htmlTags, '').replace(/\s+/g, ' ').trim();
};
class MapsService {
    client = new google_maps_services_js_1.Client({});
    async geocodeDestination(destination) {
        const response = await this.client.geocode({
            params: {
                address: destination,
                key: env_1.env.GOOGLE_MAPS_API_KEY,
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
    async createRoute(origin, destination) {
        const destinationLookup = await this.geocodeDestination(destination);
        const response = await this.client.directions({
            params: {
                origin: `${origin.lat},${origin.lng}`,
                destination: `${destinationLookup.coordinates.lat},${destinationLookup.coordinates.lng}`,
                key: env_1.env.GOOGLE_MAPS_API_KEY,
            },
        });
        const firstRoute = response.data.routes[0];
        const firstLeg = firstRoute?.legs[0];
        if (!firstLeg) {
            throw new Error('Directions API did not return a usable route');
        }
        const steps = firstLeg.steps.map((step) => ({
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
exports.MapsService = MapsService;
exports.mapsService = new MapsService();
