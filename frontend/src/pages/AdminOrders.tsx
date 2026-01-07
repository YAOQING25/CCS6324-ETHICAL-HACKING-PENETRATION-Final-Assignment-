import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface Order {
    id: string;
    username: string;
    email: string;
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

export const AdminOrders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
    const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/index.php?endpoint=admin_orders');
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

    const handleStatusUpdate = async (orderId: string, newStatus: string) => {
        const formData = new FormData();
        formData.append('order_id', orderId);
        formData.append('status', newStatus);

        try {
            const res = await fetch('/api/index.php?endpoint=admin_update_order_status', {
                method: 'POST',
                body: formData
            });
            const json = await res.json();

            if (json.success) {
                // Update local state
                setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            } else {
                alert('Error updating status: ' + json.message);
            }
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    const handleDeleteOrder = async (orderId: string) => {
        if (!confirm('Are you sure you want to delete this order? This action cannot be undone.')) return;

        const formData = new FormData();
        formData.append('order_id', orderId);

        try {
            const res = await fetch('/api/index.php?endpoint=admin_delete_order', {
                method: 'POST',
                body: formData
            });
            const json = await res.json();

            if (json.success) {
                setOrders(orders.filter(o => o.id !== orderId));
                if (selectedOrder === orderId) setSelectedOrder(null);
            } else {
                alert('Error deleting order: ' + json.message);
            }
        } catch (err) {
            console.error('Failed to delete order:', err);
        }
    };

    if (loading) {
        return <div style={{ padding: '2rem' }}>Loading...</div>;
    }

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Order Management</h1>
                <Link to="/admin" className="btn btn-outline">← Back to Dashboard</Link>
            </div>

            {/* Orders List */}
            <div className="card" style={{ marginBottom: selectedOrder ? '2rem' : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ margin: 0 }}>All Orders</h2>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ position: 'relative', width: '300px' }}>
                            <input
                                type="text"
                                placeholder="Search by ID, customer or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{
                                    padding: '0.6rem 1rem',
                                    paddingLeft: '2.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--color-input)',
                                    border: '1px solid var(--color-border)',
                                    color: 'var(--color-text)',
                                    width: '100%',
                                    transition: 'var(--transition)'
                                }}
                            />
                            <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
                        </div>
                        <button onClick={loadOrders} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Refresh List</button>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                        No orders yet
                    </p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Order ID</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Customer</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Email</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Total</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Status</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Date</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.filter(o =>
                                o.id.toString().includes(search) ||
                                o.username.toLowerCase().includes(search.toLowerCase()) ||
                                o.email.toLowerCase().includes(search.toLowerCase()) ||
                                o.status.toLowerCase().includes(search.toLowerCase())
                            ).map(order => (
                                <tr
                                    key={order.id}
                                    style={{
                                        borderBottom: '1px solid var(--color-border)',
                                        background: selectedOrder === order.id ? 'rgba(99, 102, 241, 0.05)' : 'transparent'
                                    }}
                                >
                                    <td style={{ padding: '1rem' }}>#{order.id}</td>
                                    <td style={{ padding: '1rem' }}>{order.username}</td>
                                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{order.email}</td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>${Number(order.total_price).toFixed(2)}</td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <select
                                            value={order.status}
                                            onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                            style={{
                                                background: 'var(--color-input)',
                                                border: '1px solid var(--color-border)',
                                                borderRadius: 'var(--radius-sm)',
                                                color: 'var(--color-primary)',
                                                padding: '0.25rem 0.5rem',
                                                fontSize: '0.85rem',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                outline: 'none',
                                                transition: 'var(--transition)'
                                            }}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                        <button
                                            onClick={() => loadOrderDetails(order.id)}
                                            className="btn btn-outline"
                                            style={{ padding: '0.5rem 1rem' }}
                                        >
                                            View Details
                                        </button>
                                        <button
                                            onClick={() => handleDeleteOrder(order.id)}
                                            className="btn"
                                            style={{ padding: '0.5rem 1rem', background: '#ef4444', color: 'white', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Order Details */}
            {selectedOrder && orderItems.length > 0 && (
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2>Order #{selectedOrder} Details</h2>
                        <button
                            onClick={() => setSelectedOrder(null)}
                            className="btn btn-outline"
                        >
                            Close
                        </button>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Product</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Quantity</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Price</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orderItems.map(item => (
                                <tr key={item.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td style={{ padding: '1rem' }}>{item.name}</td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>{item.quantity}</td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>${Number(item.price).toFixed(2)}</td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>
                                        ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr style={{ borderTop: '2px solid var(--color-border)' }}>
                                <td colSpan={3} style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>
                                    Total:
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', fontSize: '1.25rem' }} className="text-gradient">
                                    ${orderItems.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0).toFixed(2)}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </div>
    );
};
