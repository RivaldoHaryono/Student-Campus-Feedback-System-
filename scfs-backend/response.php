<?php
session_start();                                         
header("Content-Type: application/json; charset=utf-8"); 

function respond($data, $code = 200) {
  http_response_code($code);
  echo json_encode($data);
  exit;
}

function fail($message, $code = 400) {
  respond(["message" => $message], $code);
}

function input() {
  $data = json_decode(file_get_contents("php://input"), true);
  return is_array($data) ? $data : [];
}

function requireMethod($method) {
  if ($_SERVER["REQUEST_METHOD"] !== $method) fail("Method not allowed.", 405);
}

try {
  $pdo = new PDO(
    "mysql:host=127.0.0.1;dbname=scfs_db;charset=utf8mb4",
    "root",
    "",
    [
      PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]
  );
} catch (PDOException $e) {
  fail("Database connection failed.", 500);
}