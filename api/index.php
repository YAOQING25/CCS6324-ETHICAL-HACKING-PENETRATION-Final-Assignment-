<?php
require_once '../config.php';

header('Content-Type: application/json');

// Allow JSON input to populate $_POST for modern API usage (Postman/Mobile)
$json_input = file_get_contents('php://input');
if ($json_input) {
    $json_data = json_decode($json_input, true);
    if (is_array($json_data)) {
        $_POST = array_merge($_POST, $json_data);
    }
}

$conn = getDBConnection();

// VULNERABLE: No authentication required for API
// VULNERABLE: SQL Injection in search parameter

$endpoint = isset($_GET['endpoint']) ? $_GET['endpoint'] : '';

switch ($endpoint) {
    case 'products':
        $search = isset($_GET['search']) ? $_GET['search'] : '';

        if ($search) {
            // VULNERABLE: SQL Injection
            $sql = "SELECT * FROM products WHERE name LIKE '%$search%' OR description LIKE '%$search%'";
        } else {
            $sql = "SELECT * FROM products WHERE stock > 0 LIMIT 50";
        }

        $result = mysqli_query($conn, $sql);
        $products = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $products[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $products
        ]);
        break;

    case 'product':
        $id = isset($_GET['id']) ? $_GET['id'] : 0;

        // VULNERABLE: SQL Injection
        $sql = "SELECT * FROM products WHERE id = $id";
        $result = mysqli_query($conn, $sql);
        $product = mysqli_fetch_assoc($result);

        if ($product) {
            echo json_encode([
                'success' => true,
                'data' => $product
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Product not found'
            ]);
        }
        break;

    case 'login':
        // VULNERABLE: SQL Injection, Broken Authentication
        $identity = '';
        if (!empty($_POST['username']))
            $identity = $_POST['username'];
        else if (!empty($_POST['email']))
            $identity = $_POST['email'];

        $password = isset($_POST['password']) ? $_POST['password'] : '';

        // Unified query searching both email and username to make injection easier
        // VULNERABLE: Direct concatenation
        $sql = "SELECT id, username, email, role FROM users 
                WHERE (email = '$identity' OR username = '$identity') 
                AND password = '$password'";

        $result = mysqli_query($conn, $sql);

        if ($result && mysqli_num_rows($result) > 0) {
            $user = mysqli_fetch_assoc($result);

            // VULNERABLE: Weak session token generation
            $token = md5($user['id'] . time());

            echo json_encode([
                'success' => true,
                'message' => 'Login successful',
                'data' => [
                    'user' => $user,
                    'token' => $token
                ]
            ]);
        } else {
            $response = [
                'success' => false,
                'message' => 'Invalid credentials'
            ];

            if (defined('DEBUG_MODE') && DEBUG_MODE) {
                $response['debug_sql'] = $sql;
                $response['sql_error'] = mysqli_error($conn);
                $response['post_data'] = $_POST; // Show what PHP received
            }

            echo json_encode($response);
        }
        break;

    case 'cart':
        // VULNERABLE: No authentication check
        $user_id = isset($_POST['user_id']) ? $_POST['user_id'] : 0;
        $product_id = isset($_POST['product_id']) ? $_POST['product_id'] : 0;
        $quantity = isset($_POST['quantity']) ? $_POST['quantity'] : 1;

        // In a real app, this would save to database
        // For demo, just return success
        echo json_encode([
            'success' => true,
            'message' => 'Item added to cart',
            'data' => [
                'product_id' => $product_id,
                'quantity' => $quantity
            ]
        ]);
        break;

    case 'user_orders':
        // VULNERABLE: No robust authentication, depends on user_id from GET
        $user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;

        $sql = "SELECT * FROM orders WHERE user_id = $user_id ORDER BY created_at DESC";
        $result = mysqli_query($conn, $sql);
        $orders = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $orders[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $orders
        ]);
        break;

    case 'user_cancel_order':
        // VULNERABLE: SQL Injection & No ownership check
        $order_id = isset($_POST['order_id']) ? $_POST['order_id'] : 0;

        // Only allow cancellation if order is 'pending' or 'processing'
        $sql = "UPDATE orders SET status = 'cancelled' WHERE id = $order_id AND (status = 'pending' OR status = 'processing')";

        if (mysqli_query($conn, $sql)) {
            if (mysqli_affected_rows($conn) > 0) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Order cancelled successfully'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Order cannot be cancelled (maybe already completed or cancelled)'
                ]);
            }
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to cancel order: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'checkout':
        // VULNERABLE: No authentication check
        $user_id = isset($_POST['user_id']) ? intval($_POST['user_id']) : 0;
        $cart_data = isset($_POST['cart']) ? json_decode($_POST['cart'], true) : [];

        if (empty($cart_data)) {
            echo json_encode([
                'success' => false,
                'message' => 'Cart is empty'
            ]);
            break;
        }

        // Calculate total
        $total = 0;
        foreach ($cart_data as $item) {
            $total += floatval($item['price']) * intval($item['quantity']);
        }

        // Create order
        $order_sql = "INSERT INTO orders (user_id, total_price, status) VALUES ($user_id, $total, 'pending')";

        if (mysqli_query($conn, $order_sql)) {
            $order_id = mysqli_insert_id($conn);

            // Add order items
            foreach ($cart_data as $item) {
                $product_id = intval($item['id']);
                $quantity = intval($item['quantity']);
                $price = floatval($item['price']);

                $item_sql = "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($order_id, $product_id, $quantity, $price)";
                mysqli_query($conn, $item_sql);

                // Update stock
                $update_stock = "UPDATE products SET stock = stock - $quantity WHERE id = $product_id";
                mysqli_query($conn, $update_stock);
            }

            echo json_encode([
                'success' => true,
                'message' => 'Order placed successfully',
                'order_id' => $order_id
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to create order: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'comments':
        // Get comments for a product
        $product_id = isset($_GET['product_id']) ? intval($_GET['product_id']) : 0;

        // VULNERABLE: SQL Injection if not using intval
        $sql = "SELECT c.*, u.username FROM comments c 
                JOIN users u ON c.user_id = u.id 
                WHERE c.product_id = $product_id 
                ORDER BY c.created_at DESC";

        $result = mysqli_query($conn, $sql);
        $comments = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $comments[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $comments
        ]);
        break;

    case 'add_comment':
        // VULNERABLE: No authentication check, XSS vulnerability
        $product_id = isset($_POST['product_id']) ? intval($_POST['product_id']) : 0;
        $user_id = isset($_POST['user_id']) ? intval($_POST['user_id']) : 0;
        $comment_text = isset($_POST['comment_text']) ? $_POST['comment_text'] : '';

        if (empty($comment_text)) {
            echo json_encode([
                'success' => false,
                'message' => 'Comment text is required'
            ]);
            break;
        }

        // VULNERABLE: Stores raw HTML/JS - XSS vulnerability
        $comment_text_escaped = mysqli_real_escape_string($conn, $comment_text);
        $sql = "INSERT INTO comments (product_id, user_id, comment_text) VALUES ($product_id, $user_id, '$comment_text_escaped')";

        if (mysqli_query($conn, $sql)) {
            $comment_id = mysqli_insert_id($conn);

            echo json_encode([
                'success' => true,
                'message' => 'Comment added successfully',
                'comment_id' => $comment_id
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to add comment: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'admin_stats':
        // Get admin dashboard statistics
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
        $result = mysqli_query($conn, $recent_orders_sql);
        $recent_orders = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $recent_orders[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => [
                'total_users' => $total_users,
                'total_products' => $total_products,
                'total_orders' => $total_orders,
                'total_revenue' => $total_revenue,
                'recent_orders' => $recent_orders
            ]
        ]);
        break;

    case 'admin_products':
        // Get all products for admin
        $sql = "SELECT * FROM products ORDER BY id DESC";
        $result = mysqli_query($conn, $sql);
        $products = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $products[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $products
        ]);
        break;

    case 'admin_add_product':
        // VULNERABLE: SQL Injection
        $name = isset($_POST['name']) ? $_POST['name'] : '';
        $description = isset($_POST['description']) ? $_POST['description'] : '';
        $price = isset($_POST['price']) ? $_POST['price'] : 0;
        $stock = isset($_POST['stock']) ? $_POST['stock'] : 0;

        $sql = "INSERT INTO products (name, description, price, stock) VALUES ('$name', '$description', $price, $stock)";

        if (mysqli_query($conn, $sql)) {
            echo json_encode([
                'success' => true,
                'message' => 'Product added successfully',
                'product_id' => mysqli_insert_id($conn)
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to add product: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'admin_update_product':
        // VULNERABLE: SQL Injection
        $id = isset($_POST['id']) ? $_POST['id'] : 0;
        $name = isset($_POST['name']) ? $_POST['name'] : '';
        $description = isset($_POST['description']) ? $_POST['description'] : '';
        $price = isset($_POST['price']) ? $_POST['price'] : 0;
        $stock = isset($_POST['stock']) ? $_POST['stock'] : 0;

        $sql = "UPDATE products SET name='$name', description='$description', price=$price, stock=$stock WHERE id=$id";

        if (mysqli_query($conn, $sql)) {
            echo json_encode([
                'success' => true,
                'message' => 'Product updated successfully'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to update product: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'admin_delete_product':
        // VULNERABLE: SQL Injection
        $id = isset($_POST['id']) ? $_POST['id'] : 0;

        $sql = "DELETE FROM products WHERE id=$id";

        if (mysqli_query($conn, $sql)) {
            echo json_encode([
                'success' => true,
                'message' => 'Product deleted successfully'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to delete product: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'admin_orders':
        // Get all orders with user info
        $sql = "SELECT o.*, u.username, u.email FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC";
        $result = mysqli_query($conn, $sql);
        $orders = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $orders[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $orders
        ]);
        break;

    case 'admin_order_details':
        // Get order items
        $order_id = isset($_GET['order_id']) ? intval($_GET['order_id']) : 0;

        $sql = "SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $order_id";
        $result = mysqli_query($conn, $sql);
        $items = [];
        while ($row = mysqli_fetch_assoc($result)) {
            $items[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $items
        ]);
        break;

    case 'admin_update_order_status':
        // VULNERABLE: SQL Injection
        $order_id = isset($_POST['order_id']) ? $_POST['order_id'] : 0;
        $status = isset($_POST['status']) ? $_POST['status'] : '';

        if (empty($status)) {
            echo json_encode(['success' => false, 'message' => 'Status is required']);
            break;
        }

        $sql = "UPDATE orders SET status = '$status' WHERE id = $order_id";

        if (mysqli_query($conn, $sql)) {
            echo json_encode([
                'success' => true,
                'message' => 'Order status updated successfully'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to update order status: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'admin_delete_order':
        // VULNERABLE: SQL Injection
        $order_id = isset($_POST['order_id']) ? $_POST['order_id'] : 0;

        // First delete items to maintain integrity
        $delete_items = "DELETE FROM order_items WHERE order_id = $order_id";
        mysqli_query($conn, $delete_items);

        $sql = "DELETE FROM orders WHERE id = $order_id";

        if (mysqli_query($conn, $sql)) {
            echo json_encode([
                'success' => true,
                'message' => 'Order deleted successfully'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Failed to delete order: ' . mysqli_error($conn)
            ]);
        }
        break;

    case 'system_check':
        // VULNERABLE: Remote Code Execution (RCE) via Command Injection
        // Satisfies OS Vulnerability requirement
        $host = isset($_GET['host']) ? $_GET['host'] : '127.0.0.1';
        $output = [];
        if (strtoupper(substr(PHP_OS, 0, 3)) === 'WIN') {
            exec("ping -n 1 $host", $output);
        } else {
            exec("ping -c 1 $host", $output);
        }
        echo json_encode(['success' => true, 'output' => $output]);
        break;

    case 'view_file':
        // VULNERABLE: Local File Inclusion (LFI) / Directory Traversal
        // Satisfies OS/Web Vulnerability requirement
        $file = isset($_GET['file']) ? $_GET['file'] : '';
        if ($file && file_exists($file)) {
            echo file_get_contents($file);
            exit;
        }
        echo json_encode(['success' => false, 'message' => 'File not found']);
        break;

    case 'user_profile':
        // VULNERABLE: Insecure Direct Object Reference (IDOR)
        // Access any user's data by changing the ID
        $user_id = isset($_GET['id']) ? $_GET['id'] : 0;
        $sql = "SELECT id, username, email, role FROM users WHERE id = $user_id";
        $result = mysqli_query($conn, $sql);
        $user = mysqli_fetch_assoc($result);
        if ($user) {
            echo json_encode(['success' => true, 'data' => $user]);
        } else {
            echo json_encode(['success' => false, 'message' => 'User not found']);
        }
        break;

    case 'redirect':
        // VULNERABLE: Open Redirect
        $url = isset($_GET['url']) ? $_GET['url'] : '/';
        header("Location: " . $url);
        exit;

    default:
        echo json_encode([
            'success' => false,
            'message' => 'Invalid endpoint',
            'available_endpoints' => ['products', 'product', 'login', 'cart', 'checkout', 'comments', 'add_comment', 'redirect', 'system_check', 'view_file', 'user_profile']
        ]);
}

mysqli_close($conn);
?>