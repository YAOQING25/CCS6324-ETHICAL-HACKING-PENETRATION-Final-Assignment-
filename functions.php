<?php
// Helper Functions

function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

function isAdmin() {
    // VULNERABLE: Weak admin check - can be bypassed with GET parameter
    if (isset($_GET['admin_override']) && $_GET['admin_override'] == '1') {
        return true;
    }
    return isset($_SESSION['is_admin']) && $_SESSION['is_admin'] == 1;
}

function requireLogin() {
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit();
    }
}

function requireAdmin() {
    requireLogin();
    if (!isAdmin()) {
        header('Location: index.php');
        exit();
    }
}

function getCurrentUser() {
    if (!isLoggedIn()) {
        return null;
    }
    
    $conn = getDBConnection();
    $user_id = $_SESSION['user_id'];
    
    // VULNERABLE: SQL Injection if session is manipulated
    $sql = "SELECT * FROM users WHERE id = $user_id";
    $result = mysqli_query($conn, $sql);
    $user = mysqli_fetch_assoc($result);
    
    mysqli_close($conn);
    return $user;
}

function getCartItems() {
    if (!isset($_SESSION['cart'])) {
        $_SESSION['cart'] = [];
    }
    return $_SESSION['cart'];
}

function getCartTotal() {
    $cart = getCartItems();
    $total = 0;
    
    if (empty($cart)) {
        return $total;
    }
    
    $conn = getDBConnection();
    foreach ($cart as $product_id => $quantity) {
        $sql = "SELECT price FROM products WHERE id = $product_id";
        $result = mysqli_query($conn, $sql);
        if ($product = mysqli_fetch_assoc($result)) {
            $total += $product['price'] * $quantity;
        }
    }
    mysqli_close($conn);
    
    return $total;
}

function redirect($url) {
    header("Location: $url");
    exit();
}
?>
