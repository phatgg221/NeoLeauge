"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.haversineDistanceMeters = void 0;
const EARTH_RADIUS_METERS = 6_371_000;
const haversineDistanceMeters = (from, to) => {
    const toRadians = (value) => (value * Math.PI) / 180;
    const latitudeDelta = toRadians(to.lat - from.lat);
    const longitudeDelta = toRadians(to.lng - from.lng);
    const a = Math.sin(latitudeDelta / 2) ** 2 +
        Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(longitudeDelta / 2) ** 2;
    return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
exports.haversineDistanceMeters = haversineDistanceMeters;
