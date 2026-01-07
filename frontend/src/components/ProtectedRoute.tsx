import { Navigate, Outlet } from 'react-router-dom';

interface ProtectedRouteProps {
    role?: 'admin' | 'user';
}

export const ProtectedRoute = ({ role }: ProtectedRouteProps) => {
    const userData = localStorage.getItem('user');
    const searchParams = new URLSearchParams(window.location.search);
    const adminOverride = searchParams.get('admin_override') === '1';

    // If not logged in and no override
    if (!userData && !adminOverride) {
        return <Navigate to={role === 'admin' ? "/admin/login" : "/login"} replace />;
    }

    // VULNERABLE: Role-based access control check removed
    // Anyone logged in can access any protected route (A01:2021)
    return <Outlet />;
};
