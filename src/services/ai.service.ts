import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env';
import type { Coordinates, NavigationStep } from '../types/navigation';

export interface SafetyContext {
  deviceId: string;
  eventType: 'SOS' | 'FALL' | 'TILT';
  currentLocation?: Coordinates;
  destination?: string;
  nextStep?: NavigationStep;
}

export class AiService {
  private readonly client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  private readonly model = 'gemini-2.0-flash';

  async generateSafetyPrompt(context: SafetyContext): Promise<string> {
    const prompt = [
      'You are Soulmate, an emergency and navigation assistant for an ESP32 wearable device.',
      'Return one short, calm, actionable spoken sentence.',
      `Event: ${context.eventType}`,
      `Device: ${context.deviceId}`,
      context.currentLocation ? `Current location: ${context.currentLocation.lat}, ${context.currentLocation.lng}` : undefined,
      context.destination ? `Destination: ${context.destination}` : undefined,
      context.nextStep ? `Next navigation instruction: ${context.nextStep.instruction}` : undefined,
      'Do not add markdown or bullet points.',
    ]
      .filter(Boolean)
      .join('\n');

    const response = await this.client.models.generateContent({
      model: this.model,
      contents: prompt,
    });

    const text = response.text?.trim();

    return text && text.length > 0 ? text : 'Please stay calm. Help is being prepared now.';
  }
}

export const aiService = new AiService();