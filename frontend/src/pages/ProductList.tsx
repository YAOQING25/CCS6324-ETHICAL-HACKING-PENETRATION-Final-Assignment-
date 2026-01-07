import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';

export const ProductList = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const search = searchParams.get('search') || '';

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            const data = await api.getProducts(search);
            setProducts(data);
            setLoading(false);
        };
        load();
    }, [search]);

    return (
        <>
            <header style={{ textAlign: 'center', padding: '8rem 0 6rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '1000px',
                    height: '1000px',
                    background: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
                    zIndex: -1,
                    filter: 'blur(100px)'
                }}></div>

                <div className="animate-fade-in" style={{ opacity: 0.6, fontSize: '0.9rem', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '1rem', color: 'var(--color-primary)' }}>
                    Elite Defense Solutions
                </div>

                <h1 className="animate-fade-in" style={{ marginBottom: '1.5rem', fontSize: '4rem', fontWeight: 900 }}>
                    Secure Your <span className="text-gradient">Digital Frontier</span>
                </h1>

                <p className="animate-fade-in" style={{
                    animationDelay: '0.1s',
                    fontSize: '1.25rem',
                    color: 'var(--color-text-muted)',
                    maxWidth: '700px',
                    margin: '0 auto 3rem',
                    lineHeight: '1.6'
                }}>
                    Equip yourself with the industry's most advanced hardware and software solutions.
                    Built for security professionals who demand absolute performance.
                </p>

                <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    <button className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }} onClick={() => document.querySelector('.catalog-section')?.scrollIntoView({ behavior: 'smooth' })}>
                        Explore Inventory
                    </button>
                </div>
            </header>

            <section className="container catalog-section" style={{ paddingBottom: '6rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Catalog</h2>
                    {search && <p style={{ color: 'var(--color-text-muted)' }}>Results for "{search}"</p>}
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>Loading assets...</div>
                ) : (
                    <>
                        {products.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '4rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)' }}>
                                <p style={{ fontSize: '1.25rem' }}>No products found matching your criteria.</p>
                            </div>
                        ) : (
                            <div className="grid-products">
                                {products.map((p, i) => (
                                    <div key={p.id} style={{ animationDelay: `${i * 0.05}s` }} className="animate-fade-in">
                                        <ProductCard product={p} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </section>
        </>
    );
};
