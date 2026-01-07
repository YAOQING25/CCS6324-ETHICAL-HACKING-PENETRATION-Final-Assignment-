<?php
require_once 'config.php';
require_once 'functions.php';

$product_id = isset($_GET['id']) ? $_GET['id'] : 0;

$conn = getDBConnection();

// VULNERABLE: SQL Injection
$sql = "SELECT * FROM products WHERE id = $product_id";
$result = mysqli_query($conn, $sql);
$product = mysqli_fetch_assoc($result);

if (!$product) {
    die('Product not found');
}

// Handle comment submission
if ($_SERVER['REQUEST_METHOD'] == 'POST' && isset($_POST['comment'])) {
    requireLogin();
    
    $user_id = $_SESSION['user_id'];
    $comment_text = $_POST['comment'];
    
    // VULNERABLE: No XSS protection - stores raw input
    $comment_sql = "INSERT INTO comments (product_id, user_id, comment_text) VALUES ($product_id, $user_id, '$comment_text')";
    mysqli_query($conn, $comment_sql);
    
    redirect("product.php?id=$product_id");
}

// Get comments
$comments_sql = "SELECT c.*, u.username FROM comments c JOIN users u ON c.user_id = u.id WHERE c.product_id = $product_id ORDER BY c.created_at DESC";
$comments_result = mysqli_query($conn, $comments_sql);
$comments = mysqli_fetch_all($comments_result, MYSQLI_ASSOC);

include 'views/header.php';
?>

<div class="product-detail">
    <h1><?php echo htmlspecialchars($product['name']); ?></h1>
    
    <div class="product-info">
        <p class="price">$<?php echo number_format($product['price'], 2); ?></p>
        <p class="stock">Stock: <?php echo $product['stock']; ?> units available</p>
        
        <div class="description">
            <h3>Description</h3>
            <p><?php echo htmlspecialchars($product['description']); ?></p>
        </div>
        
        <form method="POST" action="cart.php">
            <input type="hidden" name="action" value="add">
            <input type="hidden" name="product_id" value="<?php echo $product['id']; ?>">
            <div class="form-group">
                <label>Quantity:</label>
                <input type="number" name="quantity" value="1" min="1" max="<?php echo $product['stock']; ?>">
            </div>
            <button type="submit" class="btn btn-primary">Add to Cart</button>
        </form>
    </div>
    
    <div class="comments-section">
        <h3>Customer Reviews</h3>
        
        <?php if (isLoggedIn()): ?>
            <form method="POST" action="product.php?id=<?php echo $product_id; ?>" class="comment-form">
                <textarea name="comment" placeholder="Write your review..." required></textarea>
                <button type="submit" class="btn">Submit Review</button>
            </form>
        <?php else: ?>
            <p><a href="login.php">Login</a> to write a review</p>
        <?php endif; ?>
        
        <div class="comments-list">
            <?php foreach ($comments as $comment): ?>
                <div class="comment">
                    <strong><?php echo htmlspecialchars($comment['username']); ?></strong>
                    <span class="date"><?php echo $comment['created_at']; ?></span>
                    <!-- VULNERABLE: XSS - No output escaping -->
                    <p><?php echo $comment['comment_text']; ?></p>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</div>

<?php
mysqli_close($conn);
include 'views/footer.php';
?>
