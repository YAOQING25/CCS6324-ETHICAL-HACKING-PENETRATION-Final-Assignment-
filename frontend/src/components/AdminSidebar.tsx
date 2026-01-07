import { Link, useLocation, useNavigate } from 'react-router-dom';

export const AdminSidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path: string) => {
        return location.pathname === path ? 'active' : '';
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/admin/login');
    };

    return (
        <aside className="admin-sidebar">
            <div className="sidebar-logo">
                <Link to="/admin/dashboard">
                    GG<span className="text-gradient">Tech Admin</span>
                </Link>
            </div>

            <nav className="sidebar-nav" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Link to="/admin/dashboard" className={`sidebar-link ${isActive('/admin/dashboard')}`}>
                    <span className="icon">📊</span> Dashboard
                </Link>
                <Link to="/admin/products" className={`sidebar-link ${isActive('/admin/products')}`}>
                    <span className="icon">📦</span> Products
                </Link>
                <Link to="/admin/orders" className={`sidebar-link ${isActive('/admin/orders')}`}>
                    <span className="icon">🛒</span> Orders
                </Link>
                <Link to="/admin/lab" className={`sidebar-link ${isActive('/admin/lab')}`}>
                    <span className="icon">🧪</span> Security Lab
                </Link>

                <div className="sidebar-divider"></div>

                <Link to="/" className="sidebar-link">
                    <span className="icon">🏠</span> Back to Store
                </Link>

                <div style={{ paddingTop: '2rem' }}>
                    <button
                        onClick={handleLogout}
                        className="sidebar-link"
                        style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            width: '100%',
                            cursor: 'pointer',
                            textAlign: 'left',
                            color: '#ef4444',
                            padding: '1rem'
                        }}
                    >
                        <span className="icon">🚪</span> <strong>Logout Session</strong>
                    </button>
                </div>
            </nav>
        </aside>
    );
};
