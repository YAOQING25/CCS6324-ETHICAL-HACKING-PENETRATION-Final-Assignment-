import { useEffect, useState } from 'react';

interface Parameter {
    name: string;
    type: string;
    description: string;
    required: boolean;
}

interface Endpoint {
    id: string;
    category: string;
    name: string;
    method: 'GET' | 'POST';
    path: string;
    description: string;
    headers: Parameter[];
    body?: Parameter[];
    payload?: string;
    responses: {
        code: number;
        description: string;
        sample: string;
    }[];
}

const API_DATA: Endpoint[] = [
    {
        id: 'introduction',
        category: 'INFO',
        name: 'Introduction',
        method: 'GET',
        path: 'N/A (Documentation Only)',
        description: 'Welcome to the GGTech API documentation. This portal provides technical specifications for our secure asset management and tactical equipment catalog. Our API uses a unified endpoint structure with distinct operation codes to facilitate rapid mobile integration.',
        headers: [],
        body: [],
        responses: [
            {
                code: 200,
                description: 'Documentation correctly loaded',
                sample: '{ "welcome": "GGTech Secure API", "version": "1.0.42" }'
            }
        ]
    },
    // --- CATALOG ---
    {
        id: 'get-products',
        category: 'CATALOG',
        name: 'List All Products',
        method: 'GET',
        path: '/api/index.php?endpoint=products',
        description: 'Fetch the complete catalog of digital defense assets and security hardware. Use this to sync mobile inventory.',
        headers: [
            { name: 'X-API-Key', type: 'string', description: 'Internal simulation bypass key', required: false }
        ],
        body: [
            { name: 'search', type: 'string', description: 'Filter products by name or description (Vulnerable to SQLi)', required: false }
        ],
        payload: '{}',
        responses: [
            {
                code: 200,
                description: 'Successfully retrieved products list',
                sample: `{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "Laptop Pro 15",
      "price": "1299.99",
      "stock": "25"
    }
  ]
}`
            }
        ]
    },
    {
        id: 'get-product',
        category: 'CATALOG',
        name: 'Get Product Details',
        method: 'GET',
        path: '/api/index.php?endpoint=product&id={id}',
        description: 'Retrieve detailed specific information for a single asset, including stock status.',
        headers: [],
        body: [],
        payload: '',
        responses: [
            {
                code: 200,
                description: 'Product found',
                sample: `{
  "success": true,
  "data": {
    "id": "1",
    "name": "Biometric Lock",
    "description": "High-security fingerprint scanner",
    "price": "299.00",
    "stock": "10",
    "image": "lock.jpg"
  }
}`
            },
            {
                code: 200, // API returns 200 even for not found with success: false
                description: 'Product not found',
                sample: `{
  "success": false,
  "message": "Product not found"
}`
            }
        ]
    },
    {
        id: 'get-comments',
        category: 'CATALOG',
        name: 'Get Product Comments',
        method: 'GET',
        path: '/api/index.php?endpoint=comments&product_id={id}',
        description: 'Load user reviews and feedback for a specific product.',
        headers: [],
        body: [],
        payload: '',
        responses: [
            {
                code: 200,
                description: 'Comments retrieved',
                sample: `{
  "success": true,
  "data": [
    {
      "id": "1",
      "product_id": "1",
      "user_id": "2",
      "comment_text": "Great security!",
      "created_at": "2023-01-01 12:00:00",
      "username": "customer1"
    }
  ]
}`
            }
        ]
    },

    // --- AUTHENTICATION ---
    {
        id: 'user-login',
        category: 'AUTHENTICATION',
        name: 'User Login',
        method: 'POST',
        path: '/api/index.php?endpoint=login',
        description: 'Authenticate mobile users and receive a session token for further requests.',
        headers: [
            { name: 'Content-Type', type: 'string', description: 'application/x-www-form-urlencoded', required: true }
        ],
        body: [
            { name: 'username', type: 'string', description: 'User account username', required: true },
            { name: 'password', type: 'string', description: 'User account password', required: true }
        ],
        payload: `{
  "username": "testuser",
  "password": "password123"
}`,
        responses: [
            {
                code: 200,
                description: 'Authentication successful',
                sample: `{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "1", "username": "test", "email": "test@test.com", "role": "user" },
    "token": "a1b2c3d4e5f6..."
  }
}`
            },
            {
                code: 401,
                description: 'Invalid credentials provided',
                sample: `{
  "success": false,
  "message": "Invalid username or password"
}`
            }
        ]
    },

    // --- CART & ORDERING ---
    {
        id: 'add-to-cart',
        category: 'SHOPPING',
        name: 'Add to Cart',
        method: 'POST',
        path: '/api/index.php?endpoint=cart',
        description: 'Add a product to the user\'s temporary shopping session.',
        headers: [],
        body: [
            { name: 'user_id', type: 'int', description: 'User ID', required: true },
            { name: 'product_id', type: 'int', description: 'Product ID', required: true },
            { name: 'quantity', type: 'int', description: 'Quantity to add', required: true }
        ],
        payload: `{
  "user_id": 1,
  "product_id": 5,
  "quantity": 1
}`,
        responses: [
            {
                code: 200,
                description: 'Item added',
                sample: `{
  "success": true,
  "message": "Item added to cart",
  "data": {
    "product_id": 5,
    "quantity": 1
  }
}`
            }
        ]
    },
    {
        id: 'place-order',
        category: 'SHOPPING',
        name: 'Process Checkout',
        method: 'POST',
        path: '/api/index.php?endpoint=checkout',
        description: 'Submit mobile shopping cart items to the centralized order processing system.',
        headers: [
            { name: 'X-User-ID', type: 'string', description: 'Mobile User Identifier', required: true }
        ],
        body: [
            { name: 'items', type: 'json_string', description: 'Array of product IDs and quantities', required: true },
            { name: 'full_name', type: 'string', description: 'Shipping recipient name', required: true }
        ],
        payload: `{
  "user_id": 1,
  "cart": "[{\\"id\\": 1, \\"quantity\\": 2, \\"price\\": 299.99}]",
  "full_name": "John Doe"
}`,
        responses: [
            {
                code: 200,
                description: 'Order placed successfully',
                sample: `{
  "success": true,
  "message": "Order placed successfully",
  "order_id": 42
}`
            },
            {
                code: 400,
                description: 'Invalid request',
                sample: `{
  "success": false,
  "message": "Cart is empty"
}`
            }
        ]
    },

    // --- ACCOUNT MANAGEMENT ---
    {
        id: 'user-orders',
        category: 'ACCOUNT',
        name: 'Order History',
        method: 'GET',
        path: '/api/index.php?endpoint=user_orders&user_id={id}',
        description: 'Fetch the full list of past orders for the authenticated user.',
        headers: [],
        body: [],
        payload: '',
        responses: [
            {
                code: 200,
                description: 'History retrieved',
                sample: `{
  "success": true,
  "data": [
    {
      "id": "10",
      "user_id": "1",
      "total_price": "599.98",
      "status": "pending",
      "created_at": "2023-12-01 10:00:00"
    }
  ]
}`
            }
        ]
    },
    {
        id: 'get-order-details',
        category: 'ACCOUNT',
        name: 'Get Order Items',
        method: 'GET',
        path: '/api/index.php?endpoint=admin_order_details&order_id={id}',
        description: 'Retrieve specific line items for a given order ID.',
        headers: [],
        body: [],
        payload: '',
        responses: [
            {
                code: 200,
                description: 'Items retrieved',
                sample: `{
  "success": true,
  "data": [
    {
      "id": "5",
      "order_id": "10",
      "product_id": "1",
      "quantity": "2",
      "price": "299.99",
      "name": "Biometric Lock"
    }
  ]
}`
            }
        ]
    },
    {
        id: 'cancel-order',
        category: 'ACCOUNT',
        name: 'Cancel Order',
        method: 'POST',
        path: '/api/index.php?endpoint=user_cancel_order',
        description: 'Request cancellation of a pending order. Will fail if already completed.',
        headers: [],
        body: [
            { name: 'order_id', type: 'int', description: 'ID of the order to cancel', required: true }
        ],
        payload: `{
  "order_id": 10
}`,
        responses: [
            {
                code: 200,
                description: 'Cancellation successful',
                sample: `{
  "success": true,
  "message": "Order cancelled successfully"
}`
            },
            {
                code: 400,
                description: 'Cancellation failed',
                sample: `{
  "success": false,
  "message": "Order cannot be cancelled (maybe already completed)"
}`
            }
        ]
    },

    // --- SOCIAL ---
    {
        id: 'add-comment',
        category: 'SOCIAL',
        name: 'Post Comment',
        method: 'POST',
        path: '/api/index.php?endpoint=add_comment',
        description: 'Post a user review/comment on a product. (Vulnerable to Stored XSS)',
        headers: [],
        body: [
            { name: 'product_id', type: 'int', description: 'Target Product ID', required: true },
            { name: 'user_id', type: 'int', description: 'Author User ID', required: true },
            { name: 'comment_text', type: 'string', description: 'Review content (HTML allowed)', required: true }
        ],
        payload: `{
  "product_id": 1,
  "user_id": 2,
  "comment_text": "Great product! <script>alert(1)</script>"
}`,
        responses: [
            {
                code: 200,
                description: 'Comment saved',
                sample: `{
  "success": true,
  "message": "Comment added successfully",
  "comment_id": 15
}`
            }
        ]
    },

];

export const ApiDocs = () => {
    const [activeId, setActiveId] = useState('introduction');
    const activeEp = API_DATA.find(e => e.id === activeId) || API_DATA[0];
    const [selectedCode, setSelectedCode] = useState(activeEp.responses[0].code);
    const [copied, setCopied] = useState('');

    useEffect(() => {
        document.title = 'API Documentation | GGTech';
    }, []);

    useEffect(() => {
        const ep = API_DATA.find(e => e.id === activeId) || API_DATA[0];
        setSelectedCode(ep.responses[0].code);
        setCopied('');
    }, [activeId]);

    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopied(id);
        setTimeout(() => setCopied(''), 2000);
    };

    const activeResponse = activeEp.responses.find(r => r.code === selectedCode) || activeEp.responses[0];
    const categories = Array.from(new Set(API_DATA.map(e => e.category)));

    return (
        <div style={{ display: 'flex', minHeight: 'calc(100vh - 64px)', background: 'var(--color-background)', color: 'var(--color-text)', transition: 'var(--transition)' }}>
            {/* Sidebar */}
            <aside style={{ width: '280px', borderRight: '1px solid var(--color-border)', padding: '2rem 1.5rem', background: 'var(--color-nav)', overflowY: 'auto', maxHeight: 'calc(100vh - 64px)', transition: 'var(--transition)' }}>
                <div style={{ marginBottom: '2rem', fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-text)' }}>
                    GG<span style={{ color: '#6366f1' }}>Tech</span> API
                </div>

                <button
                    onClick={() => setActiveId('introduction')}
                    style={{
                        textAlign: 'left',
                        padding: '0',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: activeId === 'introduction' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                        letterSpacing: '0.1em',
                        marginBottom: '1.5rem',
                        textTransform: 'uppercase',
                        transition: 'all 0.2s'
                    }}
                >
                    Introduction
                </button>

                {categories.filter(cat => cat !== 'INFO').map(cat => (
                    <div key={cat} style={{ marginBottom: '2rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-muted)', letterSpacing: '0.1em', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                            {cat}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            {API_DATA.filter(e => e.category === cat).map(e => (
                                <button
                                    key={e.id}
                                    onClick={() => setActiveId(e.id)}
                                    style={{
                                        textAlign: 'left',
                                        padding: '0.5rem 0.75rem',
                                        borderRadius: '6px',
                                        background: activeId === e.id ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                                        color: activeId === e.id ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem',
                                        fontWeight: activeId === e.id ? 600 : 400,
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {activeId === e.id && <span style={{ marginRight: '0.5rem' }}>•</span>}
                                    {e.name}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </aside>

            {/* Middle Content */}
            <main style={{ flex: 1, padding: '4rem 3rem', overflowY: 'auto', maxWidth: '800px', maxHeight: 'calc(100vh - 64px)' }}>
                <div style={{ marginBottom: '3rem' }}>
                    <h1 style={{ fontSize: '2.5rem', color: 'var(--color-text)', marginBottom: '1rem' }}>{activeEp.name}</h1>
                    <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', lineHeight: '1.6' }}>{activeEp.description}</p>
                </div>

                {activeEp.headers.length > 0 && (
                    <section style={{ marginBottom: '3rem' }}>
                        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                            Header Parameters
                        </h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <th style={{ padding: '0.75rem 0', color: 'var(--color-text)' }}>Parameter</th>
                                    <th style={{ padding: '0.75rem 0', color: 'var(--color-text)' }}>Type</th>
                                    <th style={{ padding: '0.75rem 0', color: 'var(--color-text)' }}>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeEp.headers.map(p => (
                                    <tr key={p.name} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '1rem 0' }}>
                                            <code style={{ color: '#ec4899', fontWeight: 600 }}>{p.name}</code>
                                            {p.required && <span style={{ color: '#ef4444', fontSize: '0.7rem', verticalAlign: 'top', marginLeft: '4px' }}>required</span>}
                                        </td>
                                        <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{p.type}</td>
                                        <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{p.description}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                {activeEp.body && activeEp.body.length > 0 && (
                    <section style={{ marginBottom: '3rem' }}>
                        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                            Request Body Schema <span style={{ marginLeft: '1rem', textTransform: 'none', fontWeight: 400, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>application/json</span>
                        </h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <th style={{ padding: '0.75rem 0', color: 'var(--color-text)' }}>Field</th>
                                    <th style={{ padding: '0.75rem 0', color: 'var(--color-text)' }}>Type</th>
                                    <th style={{ padding: '0.75rem 0', color: 'var(--color-text)' }}>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeEp.body.map(p => (
                                    <tr key={p.name} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1rem 0' }}>
                                            <code style={{ color: '#4f46e5', fontWeight: 600 }}>{p.name}</code>
                                            {p.required && <span style={{ color: '#ef4444', fontSize: '0.7rem', verticalAlign: 'top', marginLeft: '4px' }}>required</span>}
                                        </td>
                                        <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{p.type}</td>
                                        <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{p.description}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                <section>
                    <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                        Responses
                    </h3>
                    {activeEp.responses.map(res => (
                        <div key={res.code} style={{ marginBottom: '1rem', borderLeft: `4px solid ${res.code < 400 ? '#22c55e' : '#ef4444'}`, background: res.code < 400 ? '#f0fdf4' : '#fef2f2', padding: '1rem 1.5rem', borderRadius: '4px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontWeight: 800, color: res.code < 400 ? '#166534' : '#991b1b' }}>{res.code}</span>
                                <span style={{ color: 'var(--color-text)', fontSize: '0.95rem' }}>{res.description}</span>
                            </div>
                        </div>
                    ))}
                </section>
            </main>

            {/* Right Panel (Code) */}
            <aside style={{ width: '450px', background: '#0f172a', padding: '4rem 2rem', color: '#fff', overflowY: 'auto', maxHeight: 'calc(100vh - 64px)' }}>
                <div style={{ background: '#1e293b', borderRadius: '8px', overflow: 'hidden', border: '1px solid #334155', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem 1.25rem', background: '#111827', display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid #334155' }}>
                        <span style={{
                            background: activeEp.method === 'GET' ? '#065f46' : '#3730a3',
                            color: activeEp.method === 'GET' ? '#34d399' : '#a5b4fc',
                            fontSize: '0.7rem',
                            fontWeight: 900,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px'
                        }}>
                            {activeEp.method}
                        </span>
                        <code style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{activeEp.path}</code>
                    </div>
                    <div style={{ padding: '1.25rem', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        <div style={{ color: '#94a3b8', marginBottom: '1rem' }}>HTTP URL:</div>
                        <div style={{ color: '#38bdf8', wordBreak: 'break-all' }}>http://localhost:8000{activeEp.path}</div>
                    </div>
                </div>

                {activeEp.payload && activeEp.payload !== '{}' && (
                    <div style={{ marginBottom: '2.5rem', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', margin: 0 }}>Request Body Sample</h4>
                            <button
                                onClick={() => handleCopy(activeEp.payload || '', 'req')}
                                style={{ background: 'transparent', border: 'none', color: copied === 'req' ? '#34d399' : '#94a3b8', cursor: 'pointer', fontSize: '0.75rem' }}
                            >
                                {copied === 'req' ? 'Copied!' : 'Copy'}
                            </button>
                        </div>
                        <pre style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '8px', border: '1px solid #334155', margin: 0, fontSize: '0.85rem', color: '#e2e8f0', overflowX: 'auto' }}>
                            {activeEp.payload}
                        </pre>
                    </div>
                )}

                <div style={{ position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', margin: 0 }}>Response Samples</h4>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {activeEp.responses.map(res => (
                                <button
                                    key={res.code}
                                    onClick={() => setSelectedCode(res.code)}
                                    style={{
                                        background: selectedCode === res.code ? '#334155' : 'transparent',
                                        border: `1px solid ${selectedCode === res.code ? '#475569' : 'transparent'}`,
                                        color: selectedCode === res.code ? '#fff' : '#94a3b8',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {res.code}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => handleCopy(activeResponse.sample, 'res')}
                            style={{ position: 'absolute', top: '1rem', right: '1rem', background: '#334155', border: 'none', color: copied === 'res' ? '#34d399' : '#fff', cursor: 'pointer', fontSize: '0.75rem', padding: '0.25rem 0.5rem', borderRadius: '4px' }}
                        >
                            {copied === 'res' ? 'Copied!' : 'Copy'}
                        </button>
                        <pre style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '8px', border: '1px solid #334155', margin: 0, fontSize: '0.85rem', color: '#34d399', overflowX: 'auto', minHeight: '100px' }}>
                            {activeResponse.sample}
                        </pre>
                    </div>
                </div>
            </aside>
        </div>
    );
};
