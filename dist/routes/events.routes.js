"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventsRouter = void 0;
const express_1 = require("express");
const events_controller_1 = require("../controllers/events.controller");
const validate_middleware_1 = require("../middleware/validate.middleware");
const schemas_1 = require("../validation/schemas");
exports.eventsRouter = (0, express_1.Router)();
exports.eventsRouter.post('/sos', (0, validate_middleware_1.validateBody)(schemas_1.sosEventSchema), events_controller_1.createSosEvent);
