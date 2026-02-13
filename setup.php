<?php
require_once 'db.php';

$sql = "CREATE TABLE IF NOT EXISTS dioramas (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movie_title VARCHAR(255) NOT NULL,
    prompt_text TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)";

if ($conn->query($sql) === TRUE) {
    echo "Table 'dioramas' created successfully";
} else {
    echo "Error creating table: " . $conn->error;
}

$conn->close();
?>
