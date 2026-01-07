import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserLayout } from './components/UserLayout';
import { AdminLayout } from './components/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ProductList } from './pages/ProductList';
import { ProductDetail } from './pages/ProductDetail';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminProducts } from './pages/AdminProducts';
import { AdminOrders } from './pages/AdminOrders';
import { AdminLogin } from './pages/AdminLogin';
import { MyOrders } from './pages/MyOrders';
import { ApiDocs } from './pages/ApiDocs';
import { VulnerabilityLab } from './pages/VulnerabilityLab';

function App() {
  return (
    <Router>
      <Routes>
        {/* User / Public Routes */}
        <Route element={<UserLayout />}>
          <Route path="/" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/api-docs" element={<ApiDocs />} />

          {/* Shopping Protected Routes - Only for 'user' role */}
          <Route element={<ProtectedRoute role="user" />}>
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/my-orders" element={<MyOrders />} />
          </Route>
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin Routes */}
        <Route element={<ProtectedRoute role="admin" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/lab" element={<VulnerabilityLab />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
