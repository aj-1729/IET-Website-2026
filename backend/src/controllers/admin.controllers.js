import { listAdmins } from '../repositories/admin.repository.js';
import { createAdminAccount } from '../services/auth.service.js';
import { validateCreateAdminInput } from '../validators/auth.validator.js';

export function getDashboard(req, res) {
    return res.json({
        success: true,
        message: 'Admin dashboard accessed successfully',
    });
}

export async function getAdminAccounts(req, res, next) {
    try {
        const admins = await listAdmins();
        return res.status(200).json({
            success: true,
            admins,
        });
    } catch (error) {
        return next(error);
    }
}

export async function createAdminAccountHandler(req, res, next) {
    try {
        const validation = validateCreateAdminInput(req.body);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: validation.message,
            });
        }

        const result = await createAdminAccount({
            name: validation.name,
            email: validation.email,
            password: validation.password,
            adminLevel: validation.adminLevel,
        });

        if (!result.ok) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
            });
        }

        return res.status(201).json({
            success: true,
            admin: result.admin,
        });
    } catch (error) {
        return next(error);
    }
}
