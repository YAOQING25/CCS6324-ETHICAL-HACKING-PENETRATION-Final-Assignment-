import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export const AdminLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Admin Login | GGTech';
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('username', username);
            formData.append('password', password);

            const url = new URL('/api/index.php?endpoint=login', window.location.origin);
            const res = await fetch(url.toString(), {
                method: 'POST',
                body: formData
            });

            const json = await res.json();

            if (json.success) {
                // VULNERABLE: No longer verifying if the user is actually an admin
                localStorage.setItem('user', JSON.stringify(json.data.user));
                localStorage.setItem('token', json.data.token);
                navigate('/admin/dashboard');
            } else {
                let msg = json.message || 'Invalid credentials';
                if (json.sql_error) msg += ` (SQL Error: ${json.sql_error})`;
                setError(msg);
            }
        } catch (err) {
            console.error(err);
            setError('System error connecting to API. Check if PHP server is running.');
        }

        setLoading(false);
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--color-background)',
            backgroundImage: 'var(--color-bg-mesh)',
            backgroundAttachment: 'fixed',
            backgroundSize: 'cover'
        }}>
            <div className="card animate-fade-in" style={{ maxWidth: '400px', width: '100%', padding: '2.5rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{
                        fontSize: '2.5rem',
                        marginBottom: '1rem',
                        background: 'linear-gradient(to right, #6366f1, #a855f7)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 800
                    }}>
                        ADMIN
                    </div>
                    <p style={{ color: 'var(--color-text-muted)' }}>Secure Access Portal</p>
                </div>

                {error && (
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '1.5rem',
                        color: '#ef4444',
                        fontSize: '0.9rem',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Admin username"
                            disabled={loading}
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                    <Link to="/" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                        ← Return to public site
                    </Link>
                </div>
            </div>
        </div>
    );
};
