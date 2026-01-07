import { Link, useNavigate } from 'react-router-dom';

export const AdminNavbar = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
    };

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <nav className="navbar" style={{
            background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
            borderBottom: '2px solid rgba(139, 92, 246, 0.3)'
        }}>
            <div className="container nav-content">
                <Link to="/admin" className="nav-logo" style={{ color: '#a78bfa' }}>
                    <span style={{ fontSize: '1.5rem', marginRight: '0.5rem' }}>⚙️</span>
                    Admin <span className="text-gradient">Panel</span>
                </Link>

                <div className="nav-links" style={{ gap: '2rem' }}>
                    <Link to="/admin" style={{ color: 'var(--color-text)' }}>
                        📊 Dashboard
                    </Link>
                    <Link to="/admin/products" style={{ color: 'var(--color-text)' }}>
                        📦 Products
                    </Link>
                    <Link to="/admin/orders" style={{ color: 'var(--color-text)' }}>
                        🛒 Orders
                    </Link>
                    <Link to="/" style={{ color: 'var(--color-text-muted)' }}>
                        👁️ View Site
                    </Link>

                    <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '2rem', marginLeft: '1rem' }}>
                        <span style={{ color: '#a78bfa', marginRight: '1rem' }}>
                            👤 {user.username}
                        </span>
                        <button
                            onClick={handleLogout}
                            className="btn"
                            style={{
                                padding: '0.5rem 1.2rem',
                                fontSize: '0.9rem',
                                background: 'rgba(239, 68, 68, 0.2)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                color: '#fca5a5'
                            }}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};
