<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$studentId = stringField($data, "StudentID");
$name = stringField($data, "Name");
$email = stringField($data, "Email");
if ($studentId === "" || $name === "" || $email === "") fail("Student ID, name, and email are required.");
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail("Please enter a valid email address.");

$stmt = $pdo->prepare("UPDATE students SET Name = ?, Email = ? WHERE StudentID = ?");
$stmt->execute([$name, $email, $studentId]);
if ($stmt->rowCount() === 0) {
  $stmt = $pdo->prepare("SELECT StudentID FROM students WHERE StudentID = ?");
  $stmt->execute([$studentId]);
  if (!$stmt->fetch()) fail("Student not found.", 404);
}
respond(["message" => "Updated"]);
