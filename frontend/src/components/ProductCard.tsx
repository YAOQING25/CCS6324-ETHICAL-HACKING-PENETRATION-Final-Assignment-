import type { Product } from '../types';
import { Link } from 'react-router-dom';

interface ProductCardProps {
    product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
    return (
        <div className="card product-card animate-fade-in">
            <div className="product-card-image">
                {/* Placeholder icon based on id to vary it slightly */}
                {['💻', '🔒', '📱', '🔌', '📡'][parseInt(product.id) % 5] || '📦'}
            </div>

            <div className="product-card-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', gap: '1rem' }}>
                    <h3 style={{ fontSize: '1.2rem', margin: 0, lineHeight: 1.2 }}>{product.name}</h3>
                    <div className="text-gradient" style={{ fontWeight: 'bold', fontSize: '1.1rem', whiteSpace: 'nowrap' }}>
                        ${Number(product.price).toFixed(2)}
                    </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                    <span style={{
                        fontSize: '0.75rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        background: parseInt(product.stock as string) > 0 ? 'rgba(74, 222, 128, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: parseInt(product.stock as string) > 0 ? '#4ade80' : '#ef4444',
                        fontWeight: 600
                    }}>
                        {parseInt(product.stock as string) > 0 ? `${product.stock} IN STOCK` : 'OUT OF STOCK'}
                    </span>
                </div>

                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem', lineHeight: '1.5', flex: 1 }}>
                    {product.description.length > 100 ? product.description.substring(0, 100) + '...' : product.description}
                </p>

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'center' }}>
                    <Link to={`/product/${product.id}`} className="btn btn-outline" style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem', border: '1px solid var(--color-border)', color: 'var(--color-text)', minWidth: '140px' }}>
                        View Details <span style={{ marginLeft: '0.5rem', transition: 'transform 0.3s ease' }}>→</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};
