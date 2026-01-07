<?php
require_once 'config.php';

echo "<h1>Backend Diagnostic</h1>";
echo "<p>PHP Version: " . phpversion() . "</p>";

$conn = mysqli_init();
if (!$conn) {
    echo "<p style='color:red'>mysqli_init failed</p>";
} else {
    echo "<p style='color:green'>mysqli initialized</p>";

    $connected = @mysqli_real_connect($conn, DB_HOST, DB_USER, DB_PASS, DB_NAME);

    if ($connected) {
        echo "<p style='color:green'>Database connected successfully!</p>";
        $result = mysqli_query($conn, "SELECT COUNT(*) as count FROM products");
        if ($result) {
            $row = mysqli_fetch_assoc($result);
            echo "<p style='color:green'>Products found in database: " . $row['count'] . "</p>";
        } else {
            echo "<p style='color:red'>Failed to query products: " . mysqli_error($conn) . "</p>";
        }
    } else {
        echo "<p style='color:red'>Database connection failed: " . mysqli_connect_error() . "</p>";
        echo "<p>Ensure you have created the database 'technovation_ecommerce' and imported 'database/schema.sql'.</p>";
    }
}
?>