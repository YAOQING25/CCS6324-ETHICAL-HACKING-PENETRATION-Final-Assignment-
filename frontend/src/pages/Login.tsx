import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Login | GGTech';
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const response = await api.login(username, password);

        if (response.success && response.data) {
            // VULNERABLE: Not checking for admin role, allowing admin bypass from user portal
            // Store user data in localStorage
            localStorage.setItem('user', JSON.stringify(response.data.user));
            localStorage.setItem('token', response.data.token);

            // Redirect users to home page
            navigate('/');
        } else {
            let msg = response.message || 'Invalid username or password';
            // @ts-ignore - sql_error is added dynamically by API if debug mode is on
            if (response.sql_error) {
                // @ts-ignore
                msg += ` (SQL Error: ${response.sql_error})`;
            }
            setError(msg);
        }

        setLoading(false);
    };

    return (
        <div className="container" style={{ maxWidth: '500px', padding: '4rem 1.5rem' }}>
            <div className="card animate-fade-in">
                <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Welcome Back</h2>

                {error && (
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '1.5rem',
                        color: '#ef4444'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Username:</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="username"
                            disabled={loading}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Password:</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--color-text-muted)' }}>
                    Don't have an account? <Link to="/register">Register here</Link>
                </p>

                <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: 'rgba(99, 102, 241, 0.1)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.85rem'
                }}>
                    <strong>Demo User Account:</strong><br />
                    Username: <code>testuser</code><br />
                    Password: <code>password123</code>
                </div>
            </div>
        </div>
    );
};
