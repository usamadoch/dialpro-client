import React, { useState } from 'react';
import { loginUser } from '../services/api';
import { useAuth } from '../context/AuthContext';

const LoginScreen: React.FC = () => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await loginUser(email, password);
            login(res.data.token, res.data.user);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="lock-screen">
            <div className="lock-icon">🔒</div>
            <div className="lock-title">DialPro</div>
            <div className="lock-text">Sign in to access your dashboard</div>

            <form className="login-form" onSubmit={handleLogin}>
                <input
                    className="login-input"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    className="login-input"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                {error && <div className="error-msg">{error}</div>}
                <button className="activate-btn" type="submit" disabled={loading}>
                    {loading ? 'SIGNING IN...' : 'SIGN IN'}
                </button>
            </form>

            <div className="license-sub">DialPro Extension v1.0</div>
        </div>
    );
};

export default LoginScreen;
