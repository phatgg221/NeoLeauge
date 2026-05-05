import { aiService } from './ai.service';
import type { Coordinates, NavigationStep } from '../types/navigation';

export interface EmergencyContext {
  deviceId: string;
  eventType: 'SOS' | 'FALL' | 'TILT';
  currentLocation?: Coordinates;
  destination?: string;
  nextStep?: NavigationStep;
}

export class EmergencyService {
  async createVoicePrompt(context: EmergencyContext): Promise<string> {
    return aiService.generateSafetyPrompt(context);
  }

  async triggerEmergencyWorkflow(context: EmergencyContext): Promise<{ text: string; smsQueued: boolean }> {
    const text = await this.createVoicePrompt(context);

    return {
      text,
      smsQueued: false,
    };
  }
}

export const emergencyService = new EmergencyService();