<?php
require_once 'config.php';
require_once 'functions.php';

$conn = getDBConnection();

// VULNERABLE: SQL Injection in search
$search = isset($_GET['search']) ? $_GET['search'] : '';
if ($search) {
    // Direct string concatenation - SQL Injection vulnerability
    $sql = "SELECT * FROM products WHERE name LIKE '%$search%' OR description LIKE '%$search%'";
} else {
    $sql = "SELECT * FROM products WHERE stock > 0 ORDER BY id DESC LIMIT 20";
}

$result = mysqli_query($conn, $sql);
$products = mysqli_fetch_all($result, MYSQLI_ASSOC);

include 'views/header.php';
?>

<div class="hero">
    <h1>Welcome to TechNovation E-Commerce</h1>
    <p>Your trusted source for technology products</p>
</div>

<div class="search-bar">
    <form method="GET" action="index.php">
        <input type="text" name="search" placeholder="Search products..." value="<?php echo $search; ?>">
        <button type="submit">Search</button>
    </form>
</div>

<div class="products-grid">
    <?php if (empty($products)): ?>
        <p>No products found.</p>
    <?php else: ?>
        <?php foreach ($products as $product): ?>
            <div class="product-card">
                <h3><?php echo htmlspecialchars($product['name']); ?></h3>
                <p class="price">$<?php echo number_format($product['price'], 2); ?></p>
                <p><?php echo htmlspecialchars(substr($product['description'], 0, 100)); ?>...</p>
                <p class="stock">Stock: <?php echo $product['stock']; ?></p>
                <a href="product.php?id=<?php echo $product['id']; ?>" class="btn">View Details</a>
                <form method="POST" action="cart.php" style="display:inline;">
                    <input type="hidden" name="action" value="add">
                    <input type="hidden" name="product_id" value="<?php echo $product['id']; ?>">
                    <button type="submit" class="btn btn-primary">Add to Cart</button>
                </form>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
</div>

<?php
mysqli_close($conn);
include 'views/footer.php';
?>
