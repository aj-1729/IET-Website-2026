import { useState } from 'react';
import Arrow from '../../../components/Arrow';
import { apiRequest } from '../../../lib/api';

export default function AdminSignInForm({ onSignIn }) {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function signIn(event) {
        event.preventDefault();
        setError('');
        setLoading(true);
        const fields = new FormData(event.currentTarget);
        try {
            const data = await apiRequest('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({
                    email: fields.get('email'),
                    password: fields.get('password'),
                }),
            });
            window.dispatchEvent(new CustomEvent('iet-auth-change', { detail: data.admin }));
            onSignIn(data.admin);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="login-form" onSubmit={signIn}>
            {error && <div className="login-alert error" role="alert">{error}</div>}
            <div className="form-group">
                <label className="form-label" htmlFor="admin-email">College email</label>
                <input className="member-profile-input" id="admin-email" name="email" type="email" autoComplete="username" required />
            </div>
            <div className="form-group">
                <label className="form-label" htmlFor="admin-password">Password</label>
                <div className="member-password-field">
                    <input
                        className="member-profile-input"
                        id="admin-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                    />
                    <button
                        type="button"
                        className="member-password-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                    >
                        {showPassword ? (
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
                        )}
                    </button>
                </div>
            </div>
            <button className="login-submit-btn" type="submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in as administrator'} <Arrow />
            </button>
        </form>
    );
}
