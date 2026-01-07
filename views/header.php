<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TechNovation E-Commerce</title>
    <link rel="stylesheet" href="<?php echo BASE_URL; ?>/public/style.css">
</head>

<body>
    <nav class="navbar">
        <div class="container">
            <a href="<?php echo BASE_URL; ?>/index.php" class="logo">TechNovation</a>
            <ul class="nav-menu">
                <li><a href="<?php echo BASE_URL; ?>/index.php">Home</a></li>
                <?php if (isLoggedIn()): ?>
                    <li><a href="<?php echo BASE_URL; ?>/cart.php">Cart</a></li>
                    <?php if (isAdmin()): ?>
                        <li><a href="<?php echo BASE_URL; ?>/admin/dashboard.php">Admin Panel</a></li>
                    <?php endif; ?>
                    <li><span>Welcome, <?php echo htmlspecialchars($_SESSION['username']); ?></span></li>
                    <li><a href="<?php echo BASE_URL; ?>/logout.php">Logout</a></li>
                <?php else: ?>
                    <li><a href="<?php echo BASE_URL; ?>/login.php">Login</a></li>
                    <li><a href="<?php echo BASE_URL; ?>/register.php">Register</a></li>
                <?php endif; ?>
            </ul>
        </div>
    </nav>

    <div class="container">