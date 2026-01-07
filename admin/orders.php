<?php
require_once '../config.php';
require_once '../functions.php';

requireAdmin();

$conn = getDBConnection();

// Get all orders with user info
$orders_sql = "SELECT o.*, u.username, u.email FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC";
$orders = mysqli_fetch_all(mysqli_query($conn, $orders_sql), MYSQLI_ASSOC);

// Get order items if viewing details
$order_items = [];
if (isset($_GET['view'])) {
    $order_id = $_GET['view'];
    $items_sql = "SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $order_id";
    $order_items = mysqli_fetch_all(mysqli_query($conn, $items_sql), MYSQLI_ASSOC);
}

mysqli_close($conn);

include '../views/admin_header.php';
?>

<div class="admin-orders">
    <h1>Order Management</h1>
    
    <table class="admin-table">
        <thead>
            <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($orders as $order): ?>
                <tr>
                    <td>#<?php echo $order['id']; ?></td>
                    <td><?php echo htmlspecialchars($order['username']); ?></td>
                    <td><?php echo htmlspecialchars($order['email']); ?></td>
                    <td>$<?php echo number_format($order['total_price'], 2); ?></td>
                    <td><?php echo htmlspecialchars($order['status']); ?></td>
                    <td><?php echo $order['created_at']; ?></td>
                    <td>
                        <a href="orders.php?view=<?php echo $order['id']; ?>" class="btn btn-small">View Details</a>
                    </td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
    
    <?php if (!empty($order_items)): ?>
        <div class="order-details">
            <h2>Order #<?php echo $_GET['view']; ?> Details</h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($order_items as $item): ?>
                        <tr>
                            <td><?php echo htmlspecialchars($item['name']); ?></td>
                            <td><?php echo $item['quantity']; ?></td>
                            <td>$<?php echo number_format($item['price'], 2); ?></td>
                            <td>$<?php echo number_format($item['price'] * $item['quantity'], 2); ?></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
            <a href="orders.php" class="btn">Back to Orders</a>
        </div>
    <?php endif; ?>
</div>

<?php include '../views/admin_footer.php'; ?>
