"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const zod_1 = require("zod");
const app_error_1 = require("../errors/app-error");
const errorMiddleware = (error, _req, res, _next) => {
    if (error instanceof zod_1.ZodError) {
        res.status(400).json({
            error: 'ValidationError',
            message: 'Request payload is invalid',
            details: error.flatten(),
        });
        return;
    }
    if (error instanceof app_error_1.AppError) {
        res.status(error.statusCode).json({
            error: error.code,
            message: error.message,
            details: error.details,
        });
        return;
    }
    console.error(error);
    res.status(500).json({
        error: 'InternalServerError',
        message: 'Unexpected server error',
    });
};
exports.errorMiddleware = errorMiddleware;
