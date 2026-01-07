import { useState, useEffect } from 'react';
import type { CartItem } from '../types';

export const Cart = () => {
    const [cart, setCart] = useState<CartItem[]>([]);

    useEffect(() => {
        // Load cart from localStorage
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            setCart(JSON.parse(savedCart));
        }
    }, []);

    const updateQuantity = (productId: string, newQuantity: number) => {
        const updatedCart = cart.map(item =>
            item.id === productId ? { ...item, quantity: newQuantity } : item
        ).filter(item => item.quantity > 0);

        setCart(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
    };

    const removeItem = (productId: string) => {
        const updatedCart = cart.filter(item => item.id !== productId);
        setCart(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
    };

    const total = cart.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

    return (
        <div className="container" style={{ padding: '4rem 1.5rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>Shopping Cart</h1>

            {cart.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Your cart is empty.</p>
                    <a href="/" className="btn btn-primary">Continue Shopping</a>
                </div>
            ) : (
                <>
                    <div className="card">
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Product</th>
                                    <th style={{ padding: '1rem', textAlign: 'right' }}>Price</th>
                                    <th style={{ padding: '1rem', textAlign: 'center' }}>Quantity</th>
                                    <th style={{ padding: '1rem', textAlign: 'right' }}>Subtotal</th>
                                    <th style={{ padding: '1rem', textAlign: 'center' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cart.map(item => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '1rem' }}>{item.name}</td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>${Number(item.price).toFixed(2)}</td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 0)}
                                                min="0"
                                                max={item.stock as number}
                                                style={{ width: '80px', textAlign: 'center' }}
                                            />
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            ${(Number(item.price) * item.quantity).toFixed(2)}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <button
                                                onClick={() => removeItem(item.id)}
                                                className="btn"
                                                style={{ background: '#ef4444', color: 'white', padding: '0.5rem 1rem' }}
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan={3} style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>
                                        Total:
                                    </td>
                                    <td colSpan={2} style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', fontSize: '1.25rem' }}>
                                        ${total.toFixed(2)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'flex-end' }}>
                        <a href="/" className="btn btn-outline">Continue Shopping</a>
                        <a href="/checkout" className="btn btn-primary">Proceed to Checkout</a>
                    </div>
                </>
            )}
        </div>
    );
};
