<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");

$data = input();
$studentId = stringField($data, "StudentID");
$name = stringField($data, "Name");
$email = stringField($data, "Email");
$username = stringField($data, "Username");
$password = $data["Password"] ?? "";
if (!is_string($password)) fail("Password must be text.");

if ($studentId === "" || $name === "" || $email === "" || $username === "" || $password === "") {
  fail("Please complete all registration fields.");
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail("Please enter a valid email address.");
if (strlen($password) < 6) fail("Password must be at least 6 characters.");
if (strlen($studentId) > 10 || strlen($name) > 100 || strlen($email) > 100 || strlen($username) > 50) {
  fail("One or more fields exceed the allowed length.");
}

$stmt = $pdo->prepare("SELECT StudentID FROM students WHERE StudentID = ? OR Username = ?");
$stmt->execute([$studentId, $username]);
foreach ($stmt->fetchAll() as $existing) {
  if ($existing["StudentID"] === $studentId) fail("This Student ID is already registered.", 409);
  fail("This username is already taken.", 409);
}

$stmt = $pdo->prepare(
  "INSERT INTO students (StudentID, Name, Email, Username, Password) VALUES (?, ?, ?, ?, ?)"
);
$stmt->execute([$studentId, $name, $email, $username, password_hash($password, PASSWORD_DEFAULT)]);
respond(["message" => "Registered"]);
