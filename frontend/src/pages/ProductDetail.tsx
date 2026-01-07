import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Product } from '../types';

interface Comment {
    id: string;
    username: string;
    comment_text: string;
    created_at: string;
}

export const ProductDetail = () => {
    const { id } = useParams<{ id: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!id) return;
        const load = async () => {
            setLoading(true);
            const data = await api.getProduct(id);
            setProduct(data);

            // Load comments
            const res = await fetch(`/api/index.php?endpoint=comments&product_id=${id}`);
            const json = await res.json();
            if (json.success) {
                setComments(json.data);
            }

            setLoading(false);
        };
        load();
    }, [id]);

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();

        const userData = localStorage.getItem('user');
        if (!userData) {
            alert('Please login to add a comment');
            return;
        }

        const user = JSON.parse(userData);
        setSubmitting(true);

        const form = new FormData();
        form.append('product_id', id || '');
        form.append('user_id', user.id);
        form.append('comment_text', newComment);

        const res = await fetch('/api/index.php?endpoint=add_comment', {
            method: 'POST',
            body: form
        });

        const json = await res.json();

        if (json.success) {
            // Reload comments
            const commentsRes = await fetch(`/api/index.php?endpoint=comments&product_id=${id}`);
            const commentsJson = await commentsRes.json();
            if (commentsJson.success) {
                setComments(commentsJson.data);
            }
            setNewComment('');
        } else {
            alert('Failed to add comment: ' + json.message);
        }

        setSubmitting(false);
    };

    if (loading) return <div className="container" style={{ padding: '4rem' }}>Loading...</div>;
    if (!product) return <div className="container" style={{ padding: '4rem' }}>Product not found</div>;

    return (
        <div className="container animate-fade-in" style={{ padding: '4rem 1.5rem' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', marginBottom: '2rem', color: 'var(--color-text-muted)' }}>← Back to Catalog</Link>

            <div className="product-detail-grid">
                <div className="card" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8rem', background: 'rgba(255,255,255,0.02)' }}>
                    {['💻', '🔒', '📱', '🔌', '📡'][parseInt(product.id) % 5] || '📦'}
                </div>

                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{product.name}</h1>
                    <div style={{ fontSize: '2rem', color: 'var(--color-primary)', fontWeight: 'bold', marginBottom: '2rem' }}>
                        ${Number(product.price).toFixed(2)}
                    </div>

                    <div style={{ marginBottom: '2rem', lineHeight: '1.6', color: 'var(--color-text-muted)' }}>
                        {product.description}
                    </div>

                    <div style={{ padding: '1.5rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Stock Status:</span>
                            <span style={{ color: parseInt(product.stock as string) > 0 ? '#4ade80' : '#ef4444', fontWeight: 'bold' }}>
                                {parseInt(product.stock as string) > 0 ? 'In Stock' : 'Out of Stock'}
                            </span>
                        </div>
                        {(!localStorage.getItem('user') || JSON.parse(localStorage.getItem('user') || '{}').role !== 'admin') ? (
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                disabled={parseInt(product.stock as string) <= 0}
                                onClick={() => {
                                    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
                                    const existingItem = cart.find((item: any) => item.id === product.id);

                                    if (existingItem) {
                                        existingItem.quantity += 1;
                                    } else {
                                        cart.push({ ...product, quantity: 1 });
                                    }

                                    localStorage.setItem('cart', JSON.stringify(cart));
                                    alert('Product added to cart!');
                                }}
                            >
                                Add to Cart
                            </button>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '0.5rem', color: 'var(--color-primary)', fontSize: '0.9rem', fontWeight: 600 }}>
                                Admin Preview Mode
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Comments Section */}
            <div style={{ marginTop: '4rem' }}>
                <h2 style={{ marginBottom: '2rem' }}>Customer Reviews</h2>

                {/* Add Comment Form */}
                {(!localStorage.getItem('user') || JSON.parse(localStorage.getItem('user') || '{}').role !== 'admin') ? (
                    <div className="card" style={{ marginBottom: '2rem' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Write a Review</h3>
                        <form onSubmit={handleAddComment}>
                            <textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Share your thoughts about this product..."
                                disabled={submitting}
                                rows={4}
                                style={{ marginBottom: '1rem' }}
                            />
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Posting...' : 'Post Review'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                        Logged in as Administrator. Product reviews are disabled for management accounts.
                    </div>
                )}

                {/* Comments List */}
                <div>
                    {comments.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                            No reviews yet. Be the first to review this product!
                        </div>
                    ) : (
                        comments.map(comment => (
                            <div key={comment.id} className="card" style={{ marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <strong style={{ color: 'var(--color-primary)' }}>{comment.username}</strong>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                        {new Date(comment.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                                {/* VULNERABLE: Displaying raw HTML - XSS vulnerability */}
                                <div dangerouslySetInnerHTML={{ __html: comment.comment_text }} />
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
