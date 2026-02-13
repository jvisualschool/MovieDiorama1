<?php
header('Content-Type: application/json');
require_once '../db.php';

$data = json_decode(file_get_contents('php://input'), true);
$movieTitle = $data['movie_title'] ?? '';

if (empty($movieTitle)) {
    echo json_encode(['error' => 'Movie title is required']);
    echo json_encode(['error' => 'Movie title is required']);
    exit;
}

// Load .env
require_once __DIR__ . '/../env_loader.php';
loadEnv(__DIR__ . '/../.env');

$apiKey = getenv('GEMINI_API_KEY');
if (!$apiKey) {
    echo json_encode(['error' => 'API Key not configured']);
    exit;
}

$url = "https://generativelanguage.googleapis.com/v1beta/models/nano-banana-pro-preview:generateContent?key=" . $apiKey;

$prompt = "You are an expert prompt engineer for AI image generation.
Create a single, detailed English prompt for generating an isometric 3D miniature diorama of the movie '" . $movieTitle . "'.
The style MUST include: isometric view, 3D miniature diorama, tilt-shift photography effect, cute toy-like aesthetic, vibrant saturated colors, soft warm lighting, clay/plastic material look, extremely high detail, 4K resolution.
Describe the key iconic scene, recognizable characters (as tiny figurines), and important set elements.
Output ONLY the prompt text, nothing else. Keep it under 120 words.";

$body = [
    'contents' => [
        [
            'parts' => [
                ['text' => $prompt]
            ]
        ]
    ],
    'generationConfig' => [
        'responseModalities' => ['TEXT'],
        'temperature' => 0.9
    ]
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_TIMEOUT, 60);
curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($curlError) {
    echo json_encode(['error' => 'Curl error: ' . $curlError]);
    exit;
}

if ($httpCode !== 200) {
    echo json_encode(['error' => 'Gemini API error', 'http_code' => $httpCode, 'details' => $response]);
    exit;
}

$responseData = json_decode($response, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    echo json_encode(['error' => 'Invalid JSON', 'raw' => substr($response, 0, 500)]);
    exit;
}

// Search through ALL parts to find text (thinking models may have thought parts first)
$generatedPrompt = '';
$parts = $responseData['candidates'][0]['content']['parts'] ?? [];

foreach ($parts as $part) {
    // Skip thought parts (thinking model outputs)
    if (isset($part['thought']) && $part['thought'] === true) {
        continue;
    }
    // Get actual text content
    if (isset($part['text']) && !empty($part['text'])) {
        $generatedPrompt = trim($part['text']);
        break;
    }
}

if (empty($generatedPrompt)) {
    echo json_encode([
        'error' => 'No text found in response',
        'parts_count' => count($parts),
        'parts_keys' => array_map(function($p) { return array_keys($p); }, $parts)
    ]);
    exit;
}

// Save to database
$stmt = $conn->prepare("INSERT INTO dioramas (movie_title, prompt_text) VALUES (?, ?)");
$stmt->bind_param("ss", $movieTitle, $generatedPrompt);
$stmt->execute();
$lastId = $stmt->insert_id;
$stmt->close();

echo json_encode(['id' => $lastId, 'prompt' => $generatedPrompt]);
?>
