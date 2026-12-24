import bcrypt from 'bcryptjs';
import {
    createAdmin,
    findAdminAuthById,
    findAdminByEmail,
    findActiveAdminById,
    updateAdminPasswordHash,
} from '../repositories/admin.repository.js';

export async function authenticateAdmin(email, password) {
    const admin = await findAdminByEmail(email);

    if (
        !admin
        || !admin.is_active
        || admin.role !== 'admin'
        || typeof admin.password_hash !== 'string'
        || !admin.password_hash
    ) {
        return null;
    }

    const passwordMatches = await bcrypt.compare(
        password,
        admin.password_hash
    );

    if (!passwordMatches) {
        return null;
    }

    return {
        id: admin.id,
        name: admin.name,
        email: admin.email || admin.college_email,
        role: 'admin',
        accountType: 'admin',
        adminLevel: admin.admin_level,
    };
}

export async function getAuthenticatedAdmin(userId) {
    if (!userId) {
        return null;
    }

    const admin = await findActiveAdminById(userId);

    if (!admin || !admin.is_active || admin.role !== 'admin') {
        return null;
    }

    return {
        id: admin.id,
        name: admin.name,
        email: admin.email || admin.college_email,
        role: 'admin',
        accountType: 'admin',
        adminLevel: admin.admin_level,
    };
}

export async function changeAdminPassword(adminId, currentPassword, newPassword) {
    const admin = await findAdminAuthById(adminId);
    if (
        !admin
        || !admin.is_active
        || admin.role !== 'admin'
        || typeof admin.password_hash !== 'string'
        || !admin.password_hash
    ) {
        return {
            ok: false,
            status: 401,
            message: 'Authentication required.',
        };
    }

    const currentMatches = await bcrypt.compare(currentPassword, admin.password_hash);
    if (!currentMatches) {
        return {
            ok: false,
            status: 401,
            message: 'Current password is incorrect.',
        };
    }

    if (currentPassword === newPassword) {
        return {
            ok: false,
            status: 400,
            message: 'New password must be different from your current password.',
        };
    }

    if (bcrypt.truncates(newPassword)) {
        return {
            ok: false,
            status: 400,
            message: 'Use a password of at least 12 characters and at most 72 bytes.',
        };
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    const updated = await updateAdminPasswordHash(admin.id, passwordHash);
    if (!updated) {
        return {
            ok: false,
            status: 401,
            message: 'Authentication required.',
        };
    }

    return {
        ok: true,
        admin: updated,
    };
}

export async function createAdminAccount({ name, email, password, adminLevel }) {
    if (bcrypt.truncates(password)) {
        return {
            ok: false,
            status: 400,
            message: 'Use a password of at least 12 characters and at most 72 bytes.',
        };
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await createAdmin({ name, email, passwordHash, adminLevel });
    if (!admin) {
        return {
            ok: false,
            status: 409,
            message: 'An account already exists for this email.',
        };
    }

    return {
        ok: true,
        admin,
    };
}
