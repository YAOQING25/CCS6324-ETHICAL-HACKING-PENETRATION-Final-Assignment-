<?php
require_once 'config.php';
require_once 'functions.php';

requireLogin();

$cart = getCartItems();

if (empty($cart)) {
    redirect('cart.php');
}

$success = false;

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $conn = getDBConnection();
    $user_id = $_SESSION['user_id'];
    $total = getCartTotal();
    
    // Create order
    $order_sql = "INSERT INTO orders (user_id, total_price, status) VALUES ($user_id, $total, 'pending')";
    
    if (mysqli_query($conn, $order_sql)) {
        $order_id = mysqli_insert_id($conn);
        
        // Add order items
        foreach ($cart as $product_id => $quantity) {
            $product_sql = "SELECT price FROM products WHERE id = $product_id";
            $result = mysqli_query($conn, $product_sql);
            $product = mysqli_fetch_assoc($result);
            
            $price = $product['price'];
            $item_sql = "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($order_id, $product_id, $quantity, $price)";
            mysqli_query($conn, $item_sql);
            
            // Update stock
            $update_stock = "UPDATE products SET stock = stock - $quantity WHERE id = $product_id";
            mysqli_query($conn, $update_stock);
        }
        
        // Clear cart
        $_SESSION['cart'] = [];
        $success = true;
    }
    
    mysqli_close($conn);
}

include 'views/header.php';
?>

<div class="checkout-container">
    <h1>Checkout</h1>
    
    <?php if ($success): ?>
        <div class="success">
            <h2>Order Placed Successfully!</h2>
            <p>Your order has been placed and is being processed.</p>
            <a href="index.php" class="btn btn-primary">Continue Shopping</a>
        </div>
    <?php else: ?>
        <div class="checkout-summary">
            <h3>Order Summary</h3>
            <p><strong>Total: $<?php echo number_format(getCartTotal(), 2); ?></strong></p>
        </div>
        
        <form method="POST" action="checkout.php">
            <h3>Shipping Information</h3>
            
            <div class="form-group">
                <label>Full Name:</label>
                <input type="text" name="name" required>
            </div>
            
            <div class="form-group">
                <label>Address:</label>
                <textarea name="address" required></textarea>
            </div>
            
            <div class="form-group">
                <label>Phone:</label>
                <input type="tel" name="phone" required>
            </div>
            
            <h3>Payment Information</h3>
            <p class="note">Note: This is a demo. No real payment is processed.</p>
            
            <div class="form-group">
                <label>Card Number:</label>
                <input type="text" name="card_number" placeholder="1234 5678 9012 3456" required>
            </div>
            
            <div class="form-group">
                <label>Expiry Date:</label>
                <input type="text" name="expiry" placeholder="MM/YY" required>
            </div>
            
            <div class="form-group">
                <label>CVV:</label>
                <input type="text" name="cvv" placeholder="123" required>
            </div>
            
            <button type="submit" class="btn btn-primary">Place Order</button>
        </form>
    <?php endif; ?>
</div>

<?php include 'views/footer.php'; ?>
