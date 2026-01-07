<?php
// Database Configuration - VULNERABLE: Weak credentials and exposed config
define('DB_HOST', 'localhost');
define('DB_USER', 'root');  // Default MySQL user
define('DB_PASS', '');      // Default XAMPP/WAMP has no password (VULNERABLE!)
define('DB_NAME', 'technovation_ecommerce');

// Session Configuration - VULNERABLE: Weak session settings
ini_set('session.cookie_httponly', 0);  // XSS can steal cookies
ini_set('session.cookie_secure', 0);    // Works over HTTP
ini_set('session.use_strict_mode', 0);  // Session fixation possible
session_start();

// Database Connection - VULNERABLE: No prepared statements
function getDBConnection()
{
    $conn = @mysqli_connect(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if (!$conn) {
        $error = "Database connection failed: " . mysqli_connect_error();
        if (strpos($_SERVER['REQUEST_URI'], '/api/') !== false) {
            header('Content-Type: application/json');
            die(json_encode(['success' => false, 'message' => $error]));
        }
        die($error);
    }
    return $conn;
}

// Security Misconfiguration - VULNERABLE: Debug mode enabled
define('DEBUG_MODE', true);
if (DEBUG_MODE) {
    ini_set('display_errors', 1);
    ini_set('display_startup_errors', 1);
    error_reporting(E_ALL);
}

// Base URL
define('BASE_URL', 'http://localhost');
?>