import { Router } from 'express';
import {
    login,
    logout,
    changePassword,
    getCurrentAdmin,
    getSessionStatus,
} from '../controllers/auth.controllers.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { loginLimiter, passwordChangeLimiter } from '../middleware/loginLimiter.js';
import { rejectUntrustedOrigin, requireTrustedOrigin } from '../config/security.js';

const router = Router();

router.post('/login', rejectUntrustedOrigin, loginLimiter, login);
router.post('/logout', rejectUntrustedOrigin, requireAdmin, logout);
router.put('/password', requireTrustedOrigin, passwordChangeLimiter, requireAdmin, changePassword);
router.get('/session', getSessionStatus);
router.get('/me', requireAdmin, getCurrentAdmin);

export default router;
