<?php
require_once '../config.php';
require_once '../functions.php';

requireAdmin();

$conn = getDBConnection();
$message = '';

// Handle product actions
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $action = $_POST['action'];
    
    switch ($action) {
        case 'add':
            $name = $_POST['name'];
            $description = $_POST['description'];
            $price = $_POST['price'];
            $stock = $_POST['stock'];
            
            // VULNERABLE: SQL Injection
            $sql = "INSERT INTO products (name, description, price, stock) VALUES ('$name', '$description', $price, $stock)";
            if (mysqli_query($conn, $sql)) {
                $message = 'Product added successfully!';
            }
            break;
            
        case 'edit':
            $id = $_POST['id'];
            $name = $_POST['name'];
            $description = $_POST['description'];
            $price = $_POST['price'];
            $stock = $_POST['stock'];
            
            // VULNERABLE: SQL Injection
            $sql = "UPDATE products SET name='$name', description='$description', price=$price, stock=$stock WHERE id=$id";
            if (mysqli_query($conn, $sql)) {
                $message = 'Product updated successfully!';
            }
            break;
            
        case 'delete':
            $id = $_POST['id'];
            // VULNERABLE: SQL Injection
            $sql = "DELETE FROM products WHERE id=$id";
            if (mysqli_query($conn, $sql)) {
                $message = 'Product deleted successfully!';
            }
            break;
    }
}

// Get all products
$products_sql = "SELECT * FROM products ORDER BY id DESC";
$products = mysqli_fetch_all(mysqli_query($conn, $products_sql), MYSQLI_ASSOC);

// Get product for editing if requested
$edit_product = null;
if (isset($_GET['edit'])) {
    $edit_id = $_GET['edit'];
    $edit_sql = "SELECT * FROM products WHERE id = $edit_id";
    $edit_result = mysqli_query($conn, $edit_sql);
    $edit_product = mysqli_fetch_assoc($edit_result);
}

mysqli_close($conn);

include '../views/admin_header.php';
?>

<div class="admin-products">
    <h1>Product Management</h1>
    
    <?php if ($message): ?>
        <div class="success"><?php echo $message; ?></div>
    <?php endif; ?>
    
    <div class="product-form">
        <h2><?php echo $edit_product ? 'Edit Product' : 'Add New Product'; ?></h2>
        <form method="POST" action="products.php">
            <input type="hidden" name="action" value="<?php echo $edit_product ? 'edit' : 'add'; ?>">
            <?php if ($edit_product): ?>
                <input type="hidden" name="id" value="<?php echo $edit_product['id']; ?>">
            <?php endif; ?>
            
            <div class="form-group">
                <label>Product Name:</label>
                <input type="text" name="name" value="<?php echo $edit_product ? htmlspecialchars($edit_product['name']) : ''; ?>" required>
            </div>
            
            <div class="form-group">
                <label>Description:</label>
                <textarea name="description" required><?php echo $edit_product ? htmlspecialchars($edit_product['description']) : ''; ?></textarea>
            </div>
            
            <div class="form-group">
                <label>Price:</label>
                <input type="number" step="0.01" name="price" value="<?php echo $edit_product ? $edit_product['price'] : ''; ?>" required>
            </div>
            
            <div class="form-group">
                <label>Stock:</label>
                <input type="number" name="stock" value="<?php echo $edit_product ? $edit_product['stock'] : ''; ?>" required>
            </div>
            
            <button type="submit" class="btn btn-primary"><?php echo $edit_product ? 'Update Product' : 'Add Product'; ?></button>
            <?php if ($edit_product): ?>
                <a href="products.php" class="btn">Cancel</a>
            <?php endif; ?>
        </form>
    </div>
    
    <div class="products-list">
        <h2>All Products</h2>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($products as $product): ?>
                    <tr>
                        <td><?php echo $product['id']; ?></td>
                        <td><?php echo htmlspecialchars($product['name']); ?></td>
                        <td>$<?php echo number_format($product['price'], 2); ?></td>
                        <td><?php echo $product['stock']; ?></td>
                        <td>
                            <a href="products.php?edit=<?php echo $product['id']; ?>" class="btn btn-small">Edit</a>
                            <form method="POST" action="products.php" style="display:inline;">
                                <input type="hidden" name="action" value="delete">
                                <input type="hidden" name="id" value="<?php echo $product['id']; ?>">
                                <button type="submit" class="btn btn-danger btn-small" onclick="return confirm('Are you sure?')">Delete</button>
                            </form>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php include '../views/admin_footer.php'; ?>
