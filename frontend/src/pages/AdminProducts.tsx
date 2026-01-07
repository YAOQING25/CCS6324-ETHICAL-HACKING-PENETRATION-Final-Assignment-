import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface Product {
    id: string;
    name: string;
    description: string;
    price: string;
    stock: string;
}

export const AdminProducts = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: ''
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/index.php?endpoint=admin_products');
            const json = await res.json();

            if (json.success) {
                setProducts(json.data);
            }
        } catch (err) {
            console.error('Failed to load products:', err);
        }
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const form = new FormData();
        form.append('name', formData.name);
        form.append('description', formData.description);
        form.append('price', formData.price);
        form.append('stock', formData.stock);

        const endpoint = editingProduct ? 'admin_update_product' : 'admin_add_product';

        if (editingProduct) {
            form.append('id', editingProduct.id);
        }

        try {
            const res = await fetch(`/api/index.php?endpoint=${endpoint}`, {
                method: 'POST',
                body: form
            });

            const json = await res.json();

            if (json.success) {
                alert(json.message);
                setFormData({ name: '', description: '', price: '', stock: '' });
                setEditingProduct(null);
                loadProducts();
            } else {
                alert('Error: ' + json.message);
            }
        } catch (err) {
            alert('An error occurred');
        }

        setSubmitting(false);
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            stock: product.stock
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        const form = new FormData();
        form.append('id', id);

        try {
            const res = await fetch('/api/index.php?endpoint=admin_delete_product', {
                method: 'POST',
                body: form
            });

            const json = await res.json();

            if (json.success) {
                alert(json.message);
                loadProducts();
            } else {
                alert('Error: ' + json.message);
            }
        } catch (err) {
            alert('An error occurred');
        }
    };

    const handleCancel = () => {
        setEditingProduct(null);
        setFormData({ name: '', description: '', price: '', stock: '' });
    };

    if (loading) {
        return <div style={{ padding: '2rem' }}>Loading...</div>;
    }

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Product Management</h1>
                <Link to="/admin" className="btn btn-outline">← Back to Dashboard</Link>
            </div>

            {/* Add/Edit Product Form */}
            <div className="card" style={{ marginBottom: '3rem' }}>
                <h2 style={{ marginBottom: '1.5rem' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Product Name:</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            disabled={submitting}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Description:</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            disabled={submitting}
                            rows={4}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Price:</label>
                            <input
                                type="number"
                                step="0.01"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                disabled={submitting}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Stock:</label>
                            <input
                                type="number"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                disabled={submitting}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                        >
                            {submitting ? 'Saving...' : (editingProduct ? 'Update Product' : 'Add Product')}
                        </button>
                        {editingProduct && (
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Products List */}
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ margin: 0 }}>All Products</h2>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <input
                            type="text"
                            placeholder="Search products..."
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
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>ID</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Name</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Price</th>
                            <th style={{ padding: '1rem', textAlign: 'center' }}>Stock</th>
                            <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.filter(p =>
                            p.name.toLowerCase().includes(search.toLowerCase()) ||
                            p.description.toLowerCase().includes(search.toLowerCase()) ||
                            p.id.toString().includes(search)
                        ).map(product => (
                            <tr key={product.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <td style={{ padding: '1rem' }}>{product.id}</td>
                                <td style={{ padding: '1rem' }}>{product.name}</td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>${Number(product.price).toFixed(2)}</td>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>{product.stock}</td>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                    <button
                                        onClick={() => handleEdit(product)}
                                        className="btn btn-outline"
                                        style={{ padding: '0.5rem 1rem', marginRight: '0.5rem' }}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        className="btn"
                                        style={{ padding: '0.5rem 1rem', background: '#ef4444', color: 'white' }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
