<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Panel - TechNovation</title>
    <link rel="stylesheet" href="<?php echo BASE_URL; ?>/public/style.css">
</head>
<body>
    <nav class="navbar admin-navbar">
        <div class="container">
            <a href="<?php echo BASE_URL; ?>/admin/dashboard.php" class="logo">TechNovation Admin</a>
            <ul class="nav-menu">
                <li><a href="<?php echo BASE_URL; ?>/admin/dashboard.php">Dashboard</a></li>
                <li><a href="<?php echo BASE_URL; ?>/admin/products.php">Products</a></li>
                <li><a href="<?php echo BASE_URL; ?>/admin/orders.php">Orders</a></li>
                <li><a href="<?php echo BASE_URL; ?>/index.php">Back to Site</a></li>
                <li><a href="<?php echo BASE_URL; ?>/logout.php">Logout</a></li>
            </ul>
        </div>
    </nav>
    
    <div class="container admin-container">
