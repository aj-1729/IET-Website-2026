import { Router } from 'express';
import { requireTrustedOrigin } from '../config/security.js';
import { adminAccountLimiter } from '../middleware/loginLimiter.js';
import { requireAdmin, requireLevelOneAdmin } from '../middleware/requireAdmin.js';
import {
    createAdminAccountHandler,
    getAdminAccounts,
    getDashboard,
} from '../controllers/admin.controllers.js';

const router = Router();

router.get('/dashboard', requireAdmin, getDashboard);
router.get('/accounts', requireAdmin, requireLevelOneAdmin, getAdminAccounts);
router.post(
    '/accounts',
    requireTrustedOrigin,
    adminAccountLimiter,
    requireAdmin,
    requireLevelOneAdmin,
    createAdminAccountHandler
);

export default router;
