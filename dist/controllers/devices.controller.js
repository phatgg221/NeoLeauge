"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerDevice = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../lib/prisma");
const app_error_1 = require("../errors/app-error");
const registerDevice = async (req, res) => {
    const { macAddress, user, status } = req.body;
    const existingDevice = await prisma_1.prisma.device.findUnique({
        where: {
            macAddress,
        },
        include: {
            user: true,
        },
    });
    if (existingDevice) {
        const updatedDevice = await prisma_1.prisma.device.update({
            where: {
                macAddress,
            },
            data: {
                status: status ?? existingDevice.status,
                user: {
                    update: {
                        name: user.name,
                        emergencyContactPhone: user.emergencyContactPhone,
                    },
                },
            },
            include: {
                user: true,
            },
        });
        res.status(200).json({ device: updatedDevice });
        return;
    }
    const createdDevice = await prisma_1.prisma.device.create({
        data: {
            macAddress,
            status: status ?? client_1.DeviceStatus.ACTIVE,
            user: {
                create: {
                    name: user.name,
                    emergencyContactPhone: user.emergencyContactPhone,
                },
            },
        },
        include: {
            user: true,
        },
    });
    if (!createdDevice) {
        throw new app_error_1.AppError('Device registration failed', 500, 'DEVICE_REGISTRATION_FAILED');
    }
    res.status(201).json({ device: createdDevice });
};
exports.registerDevice = registerDevice;
