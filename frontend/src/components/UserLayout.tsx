import { useEffect } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export const UserLayout = () => {
    useEffect(() => {
        document.title = 'GGTech | Elite Defense Solutions';
    }, []);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
                <Outlet />
            </main>
            <footer className="container" style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--color-text-muted)', borderTop: '1px solid var(--color-border)' }}>
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.9rem' }}>
                    <Link to="/" style={{ color: 'inherit' }}>Home</Link>
                    <Link to="/api-docs" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Mobile API Integration</Link>
                    <Link to="/admin/login" style={{ color: 'inherit' }}>Management Portal</Link>
                </div>
                <p>© 2024 GGTech E-Commerce. Educational Purpose Only. <span style={{ opacity: 0.5 }}>v1.0.0</span></p>
            </footer>
        </div>
    );
};
