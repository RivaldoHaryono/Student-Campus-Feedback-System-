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

function stringField($data, $key) {
  $value = $data[$key] ?? "";
  return is_scalar($value) ? trim((string)$value) : "";
}

function requireMethod($method) {
  if ($_SERVER["REQUEST_METHOD"] !== $method) fail("Method not allowed.", 405);
}

function requireRole($role) {
  if (!isset($_SESSION["user"])) fail("Please log in to continue.", 401);
  if ($_SESSION["user"]["role"] !== $role) fail("You do not have permission to do this.", 403);
  return $_SESSION["user"];
}

function requireAuthenticated() {
  if (!isset($_SESSION["user"])) fail("Please log in to continue.", 401);
  return $_SESSION["user"];
}

function nextId($prefix, $table, $column) {
  $idFields = [
    "categories" => "CategoryID",
    "feedback" => "FeedbackID",
    "replies" => "ReplyID",
  ];
  if (!isset($idFields[$table]) || $idFields[$table] !== $column) {
    fail("Invalid ID configuration.", 500);
  }

  global $pdo;
  $stmt = $pdo->prepare("SELECT `$column` FROM `$table` WHERE `$column` LIKE ?");
  $stmt->execute([$prefix . "%"]);

  $highest = 0;
  foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $id) {
    if (preg_match('/^' . preg_quote($prefix, '/') . '(\d+)$/', $id, $match)) {
      $highest = max($highest, (int)$match[1]);
    }
  }

  return $prefix . str_pad((string)($highest + 1), 3, "0", STR_PAD_LEFT);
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