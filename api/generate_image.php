<?php
header('Content-Type: application/json');
require_once '../db.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? 0;
$promptText = $data['prompt_text'] ?? '';

if (empty($id) || empty($promptText)) {
    echo json_encode(['error' => 'ID and Prompt are required']);
    echo json_encode(['error' => 'ID and Prompt are required']);
    exit;
}

// Load .env if not already loaded by db.php
// (db.php requires env_loader.php but db connection happens inside db.php)
if (!function_exists('loadEnv')) {
    require_once __DIR__ . '/../env_loader.php';
}
loadEnv(__DIR__ . '/../.env');

$apiKey = getenv('GEMINI_API_KEY');
if (!$apiKey) {
    echo json_encode(['error' => 'API Key not configured']);
    exit;
}

$imageUrl = '';

// ===== Nano Banana Pro: Image Generation =====
// Force IMAGE modality output
$url = "https://generativelanguage.googleapis.com/v1beta/models/nano-banana-pro-preview:generateContent?key=" . $apiKey;

$body = [
    'contents' => [
        [
            'parts' => [
                ['text' => $promptText]
            ]
        ]
    ],
    'generationConfig' => [
        'responseModalities' => ['IMAGE', 'TEXT'],
        'temperature' => 1.0
    ]
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_TIMEOUT, 120); // Image generation can take longer
curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if (!$curlError && $httpCode === 200) {
    $responseData = json_decode($response, true);
    $parts = $responseData['candidates'][0]['content']['parts'] ?? [];

    foreach ($parts as $part) {
        if (isset($part['thought']) && $part['thought'] === true) continue;
        if (isset($part['inlineData'])) {
            $base64Image = $part['inlineData']['data'];
            $mimeType = $part['inlineData']['mimeType'] ?? 'image/png';

            // Determine file extension
            $ext = 'png';
            if (strpos($mimeType, 'jpeg') !== false || strpos($mimeType, 'jpg') !== false) $ext = 'jpg';
            if (strpos($mimeType, 'webp') !== false) $ext = 'webp';

            // Save image to file
            $filename = 'diorama_' . $id . '_' . time() . '.' . $ext;
            $savePath = __DIR__ . '/../uploads/' . $filename;

            // Create uploads dir if needed
            if (!is_dir(__DIR__ . '/../uploads')) {
                mkdir(__DIR__ . '/../uploads', 0755, true);
            }

            file_put_contents($savePath, base64_decode($base64Image));
            $imageUrl = 'uploads/' . $filename; // Relative URL
            break;
        }
    }
}

// ===== Fallback: Imagen 4.0 =====
if (empty($imageUrl)) {
    $imagenUrl = "https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-preview-06-06:predict?key=" . $apiKey;
    $imagenBody = [
        'instances' => [
            ['prompt' => $promptText]
        ],
        'parameters' => [
            'sampleCount' => 1,
            'aspectRatio' => '1:1'
        ]
    ];

    $ch2 = curl_init($imagenUrl);
    curl_setopt($ch2, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch2, CURLOPT_POST, true);
    curl_setopt($ch2, CURLOPT_POSTFIELDS, json_encode($imagenBody));
    curl_setopt($ch2, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch2, CURLOPT_TIMEOUT, 120);

    $response2 = curl_exec($ch2);
    $httpCode2 = curl_getinfo($ch2, CURLINFO_HTTP_CODE);
    curl_close($ch2);

    if ($httpCode2 === 200) {
        $responseData2 = json_decode($response2, true);
        if (isset($responseData2['predictions'][0]['bytesBase64Encoded'])) {
            $base64Image = $responseData2['predictions'][0]['bytesBase64Encoded'];
            $mimeType = $responseData2['predictions'][0]['mimeType'] ?? 'image/png';
            $ext = (strpos($mimeType, 'jpeg') !== false) ? 'jpg' : 'png';

            $filename = 'diorama_' . $id . '_' . time() . '.' . $ext;
            $savePath = __DIR__ . '/../uploads/' . $filename;

            if (!is_dir(__DIR__ . '/../uploads')) {
                mkdir(__DIR__ . '/../uploads', 0755, true);
            }

            file_put_contents($savePath, base64_decode($base64Image));
            $imageUrl = 'uploads/' . $filename;
        }
    }
}

// ===== Final: Error response if both failed =====
if (empty($imageUrl)) {
    echo json_encode([
        'error' => 'Image generation failed',
        'nano_http' => $httpCode ?? 0,
        'nano_curl_err' => $curlError ?? '',
        'imagen_http' => $httpCode2 ?? 0,
        'nano_response' => substr($response ?? '', 0, 500)
    ]);
    exit;
}

// Update database
$conn->query("ALTER TABLE dioramas MODIFY COLUMN image_url LONGTEXT");
$stmt = $conn->prepare("UPDATE dioramas SET image_url = ? WHERE id = ?");
$stmt->bind_param("si", $imageUrl, $id);
$stmt->execute();
$stmt->close();

echo json_encode(['id' => $id, 'image_url' => $imageUrl, 'status' => 'completed']);
?>
