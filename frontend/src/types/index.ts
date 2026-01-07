export interface Product {
    id: string;
    name: string;
    description: string;
    price: string | number;
    stock: string | number;
    created_at?: string;
}

export interface User {
    id: string;
    username: string;
    email: string;
    role?: string;
    is_admin?: boolean;
}

export interface CartItem extends Product {
    quantity: number;
}
