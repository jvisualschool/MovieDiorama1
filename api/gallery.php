<?php
header('Content-Type: application/json');
require_once '../db.php';

$result = $conn->query("SELECT id, movie_title, prompt_text, image_url, created_at FROM dioramas WHERE image_url IS NOT NULL AND image_url != '' ORDER BY created_at DESC LIMIT 50");

$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = $row;
}

echo json_encode(['items' => $items, 'count' => count($items)]);
$conn->close();
?>
