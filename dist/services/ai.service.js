"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiService = exports.AiService = void 0;
const genai_1 = require("@google/genai");
const env_1 = require("../config/env");
class AiService {
    client = new genai_1.GoogleGenAI({ apiKey: env_1.env.GEMINI_API_KEY });
    model = 'gemini-2.0-flash';
    async generateSafetyPrompt(context) {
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
exports.AiService = AiService;
exports.aiService = new AiService();
