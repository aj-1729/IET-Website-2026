import { useEffect, useState } from 'react';
import { apiRequest } from '../../../lib/api';

const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_BYTES = 72;

function utf8ByteLength(value) {
    return new TextEncoder().encode(String(value ?? '')).length;
}

function EyeIcon({ open }) {
    return open ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.77 21.77 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

export default function AdminChangePasswordModal({ isOpen, adminEmail, onClose }) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const newBytes = utf8ByteLength(newPassword);
    const lengthOk = newPassword.length >= MIN_PASSWORD_LENGTH && newBytes <= MAX_PASSWORD_BYTES;

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setNotice('');

        if (!currentPassword) {
            setError('Enter your current password.');
            return;
        }
        if (!lengthOk) {
            setError(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters and at most ${MAX_PASSWORD_BYTES} bytes.`);
            return;
        }
        if (newPassword === currentPassword) {
            setError('New password must be different from your current password.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('New password and confirmation do not match.');
            return;
        }

        setSubmitting(true);
        try {
            const data = await apiRequest('/api/auth/password', {
                method: 'PUT',
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    confirmPassword,
                }),
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setNotice(data.message || 'Password updated successfully.');
        } catch (requestError) {
            setError(requestError.message || 'Failed to update password.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div
            className="admin-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-password-title"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className="admin-modal-card admin-modal-compact">
                <div className="admin-modal-header">
                    <div>
                        <span className="kicker">ACCOUNT SECURITY</span>
                        <h2 id="change-password-title">Change Password</h2>
                    </div>
                    <button
                        type="button"
                        className="admin-modal-close"
                        onClick={onClose}
                        aria-label="Close change password dialog"
                    >
                        ×
                    </button>
                </div>

                <form className="admin-modal-form" onSubmit={handleSubmit}>
                    <p className="section-desc">
                        Updating the password for <code>{adminEmail}</code> will rotate your session and sign out other active devices.
                    </p>

                    <div className="form-field">
                        <label htmlFor="admin-current-password">Current password</label>
                        <div className="admin-password-field">
                            <input
                                id="admin-current-password"
                                className="admin-input"
                                type={showCurrent ? 'text' : 'password'}
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                disabled={submitting}
                                required
                            />
                            <button
                                type="button"
                                className="admin-password-toggle"
                                onClick={() => setShowCurrent((prev) => !prev)}
                                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                            >
                                <EyeIcon open={showCurrent} />
                            </button>
                        </div>
                    </div>

                    <div className="form-field">
                        <label htmlFor="admin-new-password">New password</label>
                        <div className="admin-password-field">
                            <input
                                id="admin-new-password"
                                className="admin-input"
                                type={showNew ? 'text' : 'password'}
                                autoComplete="new-password"
                                minLength={MIN_PASSWORD_LENGTH}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                disabled={submitting}
                                required
                            />
                            <button
                                type="button"
                                className="admin-password-toggle"
                                onClick={() => setShowNew((prev) => !prev)}
                                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                            >
                                <EyeIcon open={showNew} />
                            </button>
                        </div>
                        <span className="admin-field-hint">
                            At least {MIN_PASSWORD_LENGTH} characters, max {MAX_PASSWORD_BYTES} bytes
                            {newPassword ? ` · ${newPassword.length} chars (${newBytes} bytes)` : ''}
                        </span>
                    </div>

                    <div className="form-field">
                        <label htmlFor="admin-confirm-password">Confirm new password</label>
                        <div className="admin-password-field">
                            <input
                                id="admin-confirm-password"
                                className="admin-input"
                                type={showConfirm ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={submitting}
                                required
                            />
                            <button
                                type="button"
                                className="admin-password-toggle"
                                onClick={() => setShowConfirm((prev) => !prev)}
                                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                            >
                                <EyeIcon open={showConfirm} />
                            </button>
                        </div>
                    </div>

                    {notice && (
                        <div className="admin-form-alert success" role="status">
                            ✓ {notice}
                        </div>
                    )}
                    {error && (
                        <div className="admin-form-alert error" role="alert">
                            ⚠ {error}
                        </div>
                    )}

                    <div className="admin-modal-footer">
                        <button
                            type="button"
                            className="btn-view-site"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            {notice ? 'Close' : 'Cancel'}
                        </button>
                        <button
                            type="submit"
                            className="btn-create-event"
                            disabled={submitting}
                        >
                            {submitting ? 'Updating…' : 'Update Password'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
