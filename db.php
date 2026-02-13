<?php
require_once __DIR__ . '/env_loader.php';

// Load .env
loadEnv(__DIR__ . '/.env');

// Database Connection
$servername = getenv('DB_HOST') ?: 'localhost';
$username = getenv('DB_USER') ?: 'root';
$password = getenv('DB_PASS');
$dbname = getenv('DB_NAME') ?: 'DIORAMA1';

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>
