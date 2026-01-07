import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export const Navbar = () => {
    const [search, setSearch] = useState('');
    const [user, setUser] = useState<any>(null);
    const [cartCount, setCartCount] = useState(0);
    const navigate = useNavigate();
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        // Check if user is logged in
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }

        // Initialize theme
        const savedTheme = localStorage.getItem('theme');
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        const initialTheme = savedTheme || systemTheme;
        setTheme(initialTheme);
        document.documentElement.setAttribute('data-theme', initialTheme);

        // Update cart count
        const updateCartCount = () => {
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            const count = cart.reduce((sum: number, item: any) => sum + item.quantity, 0);
            setCartCount(count);
        };

        updateCartCount();

        // Listen for storage changes
        window.addEventListener('storage', updateCartCount);
        const interval = setInterval(updateCartCount, 1000);

        return () => {
            window.removeEventListener('storage', updateCartCount);
            clearInterval(interval);
        };
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        navigate(`/?search=${encodeURIComponent(search)}`);
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="container nav-content">
                <Link to="/" className="nav-logo">
                    GG<span className="text-gradient">Tech</span>
                </Link>

                <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '400px', margin: '0 2rem' }}>
                    <input
                        type="text"
                        placeholder="Search for exploits..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </form>

                <div className="nav-links">
                    <button
                        onClick={toggleTheme}
                        className="btn"
                        style={{
                            background: 'transparent',
                            padding: '0.5rem',
                            fontSize: '1.25rem',
                            color: 'var(--color-text)',
                            border: '1px solid var(--color-border)',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px'
                        }}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? '☀️' : '🌙'}
                    </button>
                    <Link to="/" style={{ color: 'var(--color-text)' }}>Home</Link>
                    {(!user || user.role !== 'admin') && (
                        <Link to="/cart" style={{ color: 'var(--color-text)', position: 'relative' }}>
                            Cart
                            {cartCount > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-12px',
                                    background: 'var(--color-secondary)',
                                    color: 'white',
                                    borderRadius: '50%',
                                    width: '20px',
                                    height: '20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold'
                                }}>
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                    )}

                    {user ? (
                        <>
                            {user.role === 'admin' && (
                                <Link to="/admin" style={{ color: 'var(--color-primary)' }}>Admin</Link>
                            )}
                            {user.role === 'user' && (
                                <Link to="/my-orders" style={{ color: 'var(--color-text)' }}>My Orders</Link>
                            )}
                            <span style={{ color: 'var(--color-text-muted)' }}>Hi, {user.username}</span>
                            <button
                                onClick={handleLogout}
                                className="btn btn-outline"
                                style={{ padding: '0.5rem 1.2rem', fontSize: '0.9rem' }}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1.2rem', fontSize: '0.9rem' }}>Login</Link>
                    )}
                </div>
            </div>
        </nav>
    );
};
