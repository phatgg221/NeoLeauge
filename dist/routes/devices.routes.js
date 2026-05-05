"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.devicesRouter = void 0;
const express_1 = require("express");
const devices_controller_1 = require("../controllers/devices.controller");
const validate_middleware_1 = require("../middleware/validate.middleware");
const schemas_1 = require("../validation/schemas");
exports.devicesRouter = (0, express_1.Router)();
exports.devicesRouter.post('/register', (0, validate_middleware_1.validateBody)(schemas_1.deviceRegisterSchema), devices_controller_1.registerDevice);
