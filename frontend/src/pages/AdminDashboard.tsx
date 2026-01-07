import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface Stats {
    total_users: number;
    total_products: number;
    total_orders: number;
    total_revenue: number;
    recent_orders: Array<{
        id: string;
        username: string;
        total_price: string;
        status: string;
        created_at: string;
    }>;
}

export const AdminDashboard = () => {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch admin stats
        const loadStats = async () => {
            try {
                const res = await fetch('/api/index.php?endpoint=admin_stats');
                const json = await res.json();

                if (json.success) {
                    setStats(json.data);
                }
            } catch (err) {
                console.error('Failed to load stats:', err);
            }
            setLoading(false);
        };

        loadStats();
    }, []);

    if (loading) {
        return <div style={{ padding: '2rem' }}>Loading...</div>;
    }

    if (!stats) {
        return <div style={{ padding: '2rem' }}>Failed to load dashboard</div>;
    }

    return (
        <div className="animate-fade-in">
            <h1 style={{ marginBottom: '3rem' }}>Admin Dashboard</h1>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                <div className="card" style={{ textAlign: 'center' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Total Users</h3>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: 0 }} className="text-gradient">{stats.total_users}</p>
                </div>

                <div className="card" style={{ textAlign: 'center' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Total Products</h3>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: 0 }} className="text-gradient">{stats.total_products}</p>
                </div>

                <div className="card" style={{ textAlign: 'center' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Total Orders</h3>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: 0 }} className="text-gradient">{stats.total_orders}</p>
                </div>

                <div className="card" style={{ textAlign: 'center' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Total Revenue</h3>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: 0 }} className="text-gradient">${Number(stats.total_revenue).toFixed(2)}</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
                <Link to="/admin/products" className="btn btn-primary">Manage Products</Link>
                <Link to="/admin/orders" className="btn btn-primary">Manage Orders</Link>
            </div>

            {/* Recent Orders */}
            <div className="card">
                <h2 style={{ marginBottom: '2rem' }}>Recent Orders</h2>

                {stats.recent_orders.length === 0 ? (
                    <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                        No orders yet
                    </p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Order ID</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Customer</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Total</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Status</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recent_orders.map(order => (
                                <tr key={order.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td style={{ padding: '1rem' }}>#{order.id}</td>
                                    <td style={{ padding: '1rem' }}>{order.username}</td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>${Number(order.total_price).toFixed(2)}</td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: 'var(--radius-sm)',
                                            background: 'rgba(99, 102, 241, 0.1)',
                                            fontSize: '0.85rem'
                                        }}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};
