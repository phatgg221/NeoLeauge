"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.navigationRouter = void 0;
const express_1 = require("express");
const navigation_controller_1 = require("../controllers/navigation.controller");
const validate_middleware_1 = require("../middleware/validate.middleware");
const schemas_1 = require("../validation/schemas");
exports.navigationRouter = (0, express_1.Router)();
exports.navigationRouter.post('/route', (0, validate_middleware_1.validateBody)(schemas_1.navigationRouteSchema), navigation_controller_1.createNavigationRoute);
