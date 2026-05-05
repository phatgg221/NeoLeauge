export interface Coordinates {
  lat: number;
  lng: number;
}

export interface NavigationStep {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
  startLocation: Coordinates;
  endLocation: Coordinates;
  maneuver?: string;
}

export interface NavigationRoute {
  origin: Coordinates;
  destination: Coordinates;
  destinationLabel: string;
  steps: NavigationStep[];
}