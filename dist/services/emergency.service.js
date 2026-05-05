"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emergencyService = exports.EmergencyService = void 0;
const ai_service_1 = require("./ai.service");
class EmergencyService {
    async createVoicePrompt(context) {
        return ai_service_1.aiService.generateSafetyPrompt(context);
    }
    async triggerEmergencyWorkflow(context) {
        const text = await this.createVoicePrompt(context);
        return {
            text,
            smsQueued: false,
        };
    }
}
exports.EmergencyService = EmergencyService;
exports.emergencyService = new EmergencyService();
