import type { Product, User } from './types';

export const API_BASE = '/api/index.php'; // Proxy leads to http://localhost:8000/api/index.php

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}

export const api = {
    getProducts: async (search?: string): Promise<Product[]> => {
        try {
            const url = new URL(API_BASE, window.location.origin);
            url.searchParams.append('endpoint', 'products');
            if (search) url.searchParams.append('search', search);

            const res = await fetch(url.toString());
            if (!res.ok) {
                throw new Error(`Server error: ${res.status}`);
            }
            const json: ApiResponse<Product[]> = await res.json();

            if (json.success && json.data) {
                return json.data;
            }
            return [];
        } catch (e) {
            console.error("Failed to fetch products:", e);
            return [];
        }
    },

    getProduct: async (id: string): Promise<Product | null> => {
        try {
            const url = new URL(API_BASE, window.location.origin);
            url.searchParams.append('endpoint', 'product');
            url.searchParams.append('id', id);

            const res = await fetch(url.toString());
            if (!res.ok) {
                throw new Error(`Server error: ${res.status}`);
            }
            const json: ApiResponse<Product> = await res.json();

            if (json.success && json.data) {
                return json.data;
            }
            return null;
        } catch (e) {
            console.error("Failed to fetch product:", e);
            return null;
        }
    },

    login: async (identity: string, password: string): Promise<ApiResponse<{ user: User, token: string }>> => {
        try {
            const formData = new FormData();
            formData.append('username', identity);
            formData.append('password', password);

            const url = new URL(API_BASE, window.location.origin);
            url.searchParams.append('endpoint', 'login');

            const res = await fetch(url.toString(), {
                method: 'POST',
                body: formData,
            });

            const json: ApiResponse<{ user: User, token: string }> & { sql_error?: string } = await res.json();
            return json;
        } catch (e) {
            console.error("Login failed:", e);
            return { success: false, message: "System error connecting to API" };
        }
    }
};
