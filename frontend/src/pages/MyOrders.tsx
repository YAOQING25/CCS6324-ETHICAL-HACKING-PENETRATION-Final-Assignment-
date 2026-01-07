import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface Order {
    id: string;
    total_price: string;
    status: string;
    created_at: string;
}

interface OrderItem {
    id: string;
    name: string;
    quantity: string;
    price: string;
}

export const MyOrders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
    const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadMyOrders();
    }, []);

    const loadMyOrders = async () => {
        const userData = localStorage.getItem('user');
        if (!userData) return;
        const user = JSON.parse(userData);

        setLoading(true);
        try {
            const res = await fetch(`/api/index.php?endpoint=user_orders&user_id=${user.id}`);
            const json = await res.json();

            if (json.success) {
                setOrders(json.data);
            }
        } catch (err) {
            console.error('Failed to load orders:', err);
        }
        setLoading(false);
    };

    const loadOrderDetails = async (orderId: string) => {
        try {
            const res = await fetch(`/api/index.php?endpoint=admin_order_details&order_id=${orderId}`);
            const json = await res.json();

            if (json.success) {
                setOrderItems(json.data);
                setSelectedOrder(orderId);
            }
        } catch (err) {
            console.error('Failed to load order details:', err);
        }
    };

    const handleCancelOrder = async (orderId: string) => {
        if (!confirm('Are you sure you want to cancel this order?')) return;

        const formData = new FormData();
        formData.append('order_id', orderId);

        try {
            const res = await fetch('/api/index.php?endpoint=user_cancel_order', {
                method: 'POST',
                body: formData
            });
            const json = await res.json();

            if (json.success) {
                // Update local status
                setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
                alert('Order cancelled successfully');
            } else {
                alert('Error: ' + json.message);
            }
        } catch (err) {
            console.error('Failed to cancel order:', err);
        }
    };

    if (loading) {
        return <div className="container" style={{ padding: '4rem 1.5rem' }}>Loading your orders...</div>;
    }

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed': return '#22c55e';
            case 'processing': return '#6366f1';
            case 'cancelled': return '#ef4444';
            default: return 'var(--color-text-muted)';
        }
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '4rem 1.5rem' }}>
            <div style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>My Orders</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Track your recent purchases and security asset acquisitions.</p>
            </div>

            {orders.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                    <h3>No orders yet</h3>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>You haven't placed any orders yet. Start shopping to see your history here!</p>
                    <Link to="/" className="btn btn-primary">Browse Catalog</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    {orders.map(order => (
                        <div key={order.id} className="card" style={{ borderLeft: `4px solid ${getStatusColor(order.status)}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                <div>
                                    <h3 style={{ marginBottom: '0.5rem' }}>Order #{order.id}</h3>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                        Placed on {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString()}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                        padding: '0.4rem 1rem',
                                        borderRadius: 'var(--radius-sm)',
                                        background: `${getStatusColor(order.status)}20`,
                                        color: getStatusColor(order.status),
                                        fontWeight: 'bold',
                                        fontSize: '0.85rem',
                                        textTransform: 'uppercase',
                                        marginBottom: '0.5rem',
                                        display: 'inline-block'
                                    }}>
                                        {order.status}
                                    </div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }} className="text-gradient">
                                        ${Number(order.total_price).toFixed(2)}
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '1rem' }}>
                                <button
                                    className="btn btn-outline"
                                    style={{ flex: 1 }}
                                    onClick={() => loadOrderDetails(order.id)}
                                >
                                    {selectedOrder === order.id ? 'Viewing Items...' : 'View Order Details'}
                                </button>

                                {(order.status === 'pending' || order.status === 'processing') && (
                                    <button
                                        className="btn"
                                        style={{
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            color: '#ef4444',
                                            border: '1px solid rgba(239, 68, 68, 0.3)',
                                            padding: '0.75rem 1.5rem',
                                            borderRadius: 'var(--radius-md)',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}
                                        onClick={() => handleCancelOrder(order.id)}
                                    >
                                        Cancel Order
                                    </button>
                                )}
                            </div>

                            {selectedOrder === order.id && (
                                <div className="animate-fade-in" style={{ marginTop: '1.5rem' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <tbody>
                                            {orderItems.map(item => (
                                                <tr key={item.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                    <td style={{ padding: '0.75rem 0' }}>{item.name} x {item.quantity}</td>
                                                    <td style={{ padding: '0.75rem 0', textAlign: 'right' }}>${(Number(item.price) * Number(item.quantity)).toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <button
                                        onClick={() => setSelectedOrder(null)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--color-text-muted)',
                                            marginTop: '1rem',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem',
                                            width: '100%'
                                        }}
                                    >
                                        Hide Details
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
