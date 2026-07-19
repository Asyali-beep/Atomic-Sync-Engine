<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$db_file = 'database.json';

if (!file_exists($db_file)) {
    file_put_contents($db_file, json_encode([]));
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['sync_batch']) || !is_array($input['sync_batch'])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid payload"]);
    exit;
}

$current_data = json_decode(file_get_contents($db_file), true);

foreach ($input['sync_batch'] as $item) {
    $current_data[] = [
        "id" => $item['id'],
        "action" => $item['action'],
        "payload" => $item['payload'],
        "server_timestamp" => time() * 1000
    ];
}

file_put_contents($db_file, json_encode($current_data, JSON_PRETTY_PRINT));

echo json_encode(["status" => "success", "processed" => count($input['sync_batch'])]);