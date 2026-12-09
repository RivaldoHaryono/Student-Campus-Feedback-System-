<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$studentId = stringField($data, "StudentID");
if ($studentId === "") fail("Student ID is required.");

$stmt = $pdo->prepare("DELETE FROM students WHERE StudentID = ?");
$stmt->execute([$studentId]);
if ($stmt->rowCount() === 0) fail("Student not found.", 404);
respond(["message" => "Deleted"]);
