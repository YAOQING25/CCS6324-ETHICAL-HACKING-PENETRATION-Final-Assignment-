<?php
require_once '../config.php';
require_once '../functions.php';

requireAdmin();

$conn = getDBConnection();

// Get statistics
$total_users_sql = "SELECT COUNT(*) as count FROM users WHERE role = 'user'";
$total_products_sql = "SELECT COUNT(*) as count FROM products";
$total_orders_sql = "SELECT COUNT(*) as count FROM orders";
$total_revenue_sql = "SELECT SUM(total_price) as revenue FROM orders WHERE status != 'cancelled'";

$total_users = mysqli_fetch_assoc(mysqli_query($conn, $total_users_sql))['count'];
$total_products = mysqli_fetch_assoc(mysqli_query($conn, $total_products_sql))['count'];
$total_orders = mysqli_fetch_assoc(mysqli_query($conn, $total_orders_sql))['count'];
$total_revenue = mysqli_fetch_assoc(mysqli_query($conn, $total_revenue_sql))['revenue'] ?? 0;

// Recent orders
$recent_orders_sql = "SELECT o.*, u.username FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 10";
$recent_orders = mysqli_fetch_all(mysqli_query($conn, $recent_orders_sql), MYSQLI_ASSOC);

mysqli_close($conn);

include '../views/admin_header.php';
?>

<div class="admin-dashboard">
    <h1>Admin Dashboard</h1>
    
    <div class="stats-grid">
        <div class="stat-card">
            <h3>Total Users</h3>
            <p class="stat-number"><?php echo $total_users; ?></p>
        </div>
        
        <div class="stat-card">
            <h3>Total Products</h3>
            <p class="stat-number"><?php echo $total_products; ?></p>
        </div>
        
        <div class="stat-card">
            <h3>Total Orders</h3>
            <p class="stat-number"><?php echo $total_orders; ?></p>
        </div>
        
        <div class="stat-card">
            <h3>Total Revenue</h3>
            <p class="stat-number">$<?php echo number_format($total_revenue, 2); ?></p>
        </div>
    </div>
    
    <div class="recent-orders">
        <h2>Recent Orders</h2>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($recent_orders as $order): ?>
                    <tr>
                        <td>#<?php echo $order['id']; ?></td>
                        <td><?php echo htmlspecialchars($order['username']); ?></td>
                        <td>$<?php echo number_format($order['total_price'], 2); ?></td>
                        <td><?php echo htmlspecialchars($order['status']); ?></td>
                        <td><?php echo $order['created_at']; ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php include '../views/admin_footer.php'; ?>
