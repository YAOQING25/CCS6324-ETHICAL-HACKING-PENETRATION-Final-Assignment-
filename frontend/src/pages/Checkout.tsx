import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const Checkout = () => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '',
        card_number: '',
        expiry: '',
        cvv: ''
    });
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const total = cart.reduce((sum: number, item: any) => sum + (Number(item.price) * item.quantity), 0);

    if (cart.length === 0 && !success) {
        navigate('/cart');
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Get user data
            const userData = localStorage.getItem('user');
            const user = userData ? JSON.parse(userData) : null;
            const userId = user ? user.id : 0;

            // Prepare form data
            const form = new FormData();
            form.append('user_id', userId.toString());
            form.append('cart', JSON.stringify(cart));

            // Call checkout API
            const res = await fetch('/api/index.php?endpoint=checkout', {
                method: 'POST',
                body: form
            });

            const json = await res.json();

            if (json.success) {
                // Clear cart
                localStorage.removeItem('cart');
                setSuccess(true);
            } else {
                alert('Checkout failed: ' + json.message);
            }
        } catch (err) {
            alert('An error occurred during checkout');
        }

        setLoading(false);
    };

    if (success) {
        return (
            <div className="container" style={{ maxWidth: '600px', padding: '4rem 1.5rem', textAlign: 'center' }}>
                <div className="card animate-fade-in">
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                    <h2 style={{ marginBottom: '1rem', color: '#22c55e' }}>Order Placed Successfully!</h2>
                    <p style={{ marginBottom: '2rem', color: 'var(--color-text-muted)' }}>
                        Your order has been placed and saved to the database.
                    </p>
                    <a href="/" className="btn btn-primary">Continue Shopping</a>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '800px', padding: '4rem 1.5rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>Checkout</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem' }}>Order Summary</h3>
                    <div style={{ marginBottom: '1rem' }}>
                        {cart.map((item: any) => (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>
                                <span>{item.name} × {item.quantity}</span>
                                <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 'bold', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px solid var(--color-border)' }}>
                        <span>Total:</span>
                        <span className="text-gradient">${total.toFixed(2)}</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="card">
                    <h3 style={{ marginBottom: '1.5rem' }}>Shipping Information</h3>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Full Name:</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            disabled={loading}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Address:</label>
                        <textarea
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            disabled={loading}
                            rows={3}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Phone:</label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            disabled={loading}
                        />
                    </div>

                    <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Payment Information</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
                        Note: This is a demo. No real payment is processed.
                    </p>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Card Number:</label>
                        <input
                            type="text"
                            placeholder="1234 5678 9012 3456"
                            value={formData.card_number}
                            onChange={(e) => setFormData({ ...formData, card_number: e.target.value })}
                            disabled={loading}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Expiry Date:</label>
                            <input
                                type="text"
                                placeholder="MM/YY"
                                value={formData.expiry}
                                onChange={(e) => setFormData({ ...formData, expiry: e.target.value })}
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>CVV:</label>
                            <input
                                type="text"
                                placeholder="123"
                                value={formData.cvv}
                                onChange={(e) => setFormData({ ...formData, cvv: e.target.value })}
                                disabled={loading}
                                maxLength={3}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '2rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Processing Order...' : 'Place Order'}
                    </button>
                </form>
            </div>
        </div>
    );
};
