const COLLEGE_EMAIL_REGEX = /^([^\s@]+\.(24|25)@bitmesra\.ac\.in|(admin|dummy)@bitmesra\.ac\.in)$/i;
export const MIN_ADMIN_PASSWORD_LENGTH = 12;
export const MAX_ADMIN_PASSWORD_BYTES = 72;

export function validateAdminPasswordPolicy(password) {
    if (typeof password !== 'string' || password.length === 0) {
        return 'New password is required.';
    }
    if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
        return `Use a password of at least ${MIN_ADMIN_PASSWORD_LENGTH} characters and at most ${MAX_ADMIN_PASSWORD_BYTES} bytes.`;
    }
    if (Buffer.byteLength(password, 'utf8') > MAX_ADMIN_PASSWORD_BYTES) {
        return `Use a password of at least ${MIN_ADMIN_PASSWORD_LENGTH} characters and at most ${MAX_ADMIN_PASSWORD_BYTES} bytes.`;
    }
    return null;
}

export function validateLoginInput(body) {
    const errors = [];

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return {
            valid: false,
            errors: ['A JSON request body is required.'],
        };
    }

    const { email, password } = body;

    if (typeof email !== 'string' || !email.trim()) {
        errors.push('Email is required.');
    } else if (
        email.length > 254 ||
        !COLLEGE_EMAIL_REGEX.test(email.trim())
    ) {
        errors.push(
            'Only emails ending with .24@bitmesra.ac.in or .25@bitmesra.ac.in are allowed.'
        );
    }

    if (typeof password !== 'string' || password.length === 0) {
        errors.push('Password is required.');
    } else if (password.length > 1024) {
        errors.push('Password is too long.');
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

export function validatePasswordChangeInput(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return {
            valid: false,
            message: 'A JSON request body is required.',
        };
    }

    const { currentPassword, newPassword, confirmPassword } = body;

    if (typeof currentPassword !== 'string' || currentPassword.length === 0) {
        return {
            valid: false,
            message: 'Current password is required.',
        };
    }
    if (currentPassword.length > 1024) {
        return {
            valid: false,
            message: 'Current password is too long.',
        };
    }

    const policyError = validateAdminPasswordPolicy(newPassword);
    if (policyError) {
        return {
            valid: false,
            message: policyError,
        };
    }

    if (confirmPassword !== undefined && confirmPassword !== newPassword) {
        return {
            valid: false,
            message: 'New password and confirmation do not match.',
        };
    }

    if (newPassword === currentPassword) {
        return {
            valid: false,
            message: 'New password must be different from your current password.',
        };
    }

    return {
        valid: true,
        currentPassword,
        newPassword,
    };
}

export function validateCreateAdminInput(body) {
    const loginValidation = validateLoginInput(body);
    if (!loginValidation.valid) {
        return {
            valid: false,
            message: loginValidation.errors[0],
        };
    }

    const { name, email, password, confirmPassword } = body;
    const rawLevel = body.adminLevel === undefined ? 2 : body.adminLevel;
    const parsedLevel = typeof rawLevel === 'number' ? rawLevel : Number.NaN;

    if (typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 150) {
        return {
            valid: false,
            message: 'Enter a name and select admin level 1 or 2.',
        };
    }

    if (![1, 2].includes(parsedLevel)) {
        return {
            valid: false,
            message: 'Enter a name and select admin level 1 or 2.',
        };
    }

    const policyError = validateAdminPasswordPolicy(password);
    if (policyError) {
        return {
            valid: false,
            message: policyError,
        };
    }

    if (confirmPassword !== undefined && confirmPassword !== password) {
        return {
            valid: false,
            message: 'Password and confirmation do not match.',
        };
    }

    return {
        valid: true,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        adminLevel: parsedLevel,
    };
}
