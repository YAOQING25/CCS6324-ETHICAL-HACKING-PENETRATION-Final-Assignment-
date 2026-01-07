<?php
require_once 'config.php';
require_once 'functions.php';

// Handle cart actions
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $action = $_POST['action'];
    $product_id = isset($_POST['product_id']) ? intval($_POST['product_id']) : 0;
    
    if (!isset($_SESSION['cart'])) {
        $_SESSION['cart'] = [];
    }
    
    switch ($action) {
        case 'add':
            $quantity = isset($_POST['quantity']) ? intval($_POST['quantity']) : 1;
            if (isset($_SESSION['cart'][$product_id])) {
                $_SESSION['cart'][$product_id] += $quantity;
            } else {
                $_SESSION['cart'][$product_id] = $quantity;
            }
            break;
            
        case 'update':
            $quantity = isset($_POST['quantity']) ? intval($_POST['quantity']) : 0;
            if ($quantity > 0) {
                $_SESSION['cart'][$product_id] = $quantity;
            } else {
                unset($_SESSION['cart'][$product_id]);
            }
            break;
            
        case 'remove':
            unset($_SESSION['cart'][$product_id]);
            break;
    }
    
    redirect('cart.php');
}

$cart = getCartItems();
$cart_products = [];
$total = 0;

if (!empty($cart)) {
    $conn = getDBConnection();
    
    foreach ($cart as $product_id => $quantity) {
        // VULNERABLE: SQL Injection
        $sql = "SELECT * FROM products WHERE id = $product_id";
        $result = mysqli_query($conn, $sql);
        
        if ($product = mysqli_fetch_assoc($result)) {
            $product['quantity'] = $quantity;
            $product['subtotal'] = $product['price'] * $quantity;
            $cart_products[] = $product;
            $total += $product['subtotal'];
        }
    }
    
    mysqli_close($conn);
}

include 'views/header.php';
?>

<div class="cart-container">
    <h1>Shopping Cart</h1>
    
    <?php if (empty($cart_products)): ?>
        <p>Your cart is empty. <a href="index.php">Continue shopping</a></p>
    <?php else: ?>
        <table class="cart-table">
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($cart_products as $product): ?>
                    <tr>
                        <td><?php echo htmlspecialchars($product['name']); ?></td>
                        <td>$<?php echo number_format($product['price'], 2); ?></td>
                        <td>
                            <form method="POST" action="cart.php" style="display:inline;">
                                <input type="hidden" name="action" value="update">
                                <input type="hidden" name="product_id" value="<?php echo $product['id']; ?>">
                                <input type="number" name="quantity" value="<?php echo $product['quantity']; ?>" min="0" max="<?php echo $product['stock']; ?>" style="width:60px;">
                                <button type="submit" class="btn btn-small">Update</button>
                            </form>
                        </td>
                        <td>$<?php echo number_format($product['subtotal'], 2); ?></td>
                        <td>
                            <form method="POST" action="cart.php" style="display:inline;">
                                <input type="hidden" name="action" value="remove">
                                <input type="hidden" name="product_id" value="<?php echo $product['id']; ?>">
                                <button type="submit" class="btn btn-danger">Remove</button>
                            </form>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="3"><strong>Total:</strong></td>
                    <td colspan="2"><strong>$<?php echo number_format($total, 2); ?></strong></td>
                </tr>
            </tfoot>
        </table>
        
        <div class="cart-actions">
            <a href="index.php" class="btn">Continue Shopping</a>
            <a href="checkout.php" class="btn btn-primary">Proceed to Checkout</a>
        </div>
    <?php endif; ?>
</div>

<?php include 'views/footer.php'; ?>
