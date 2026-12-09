<?php
require_once __DIR__ . "/../database.php";
requireMethod("GET");

$user = requireRole("student");
$studentId = stringField($_GET, "StudentID");
if ($studentId !== $user["id"]) fail("You do not have permission to view this feedback.", 403);

$stmt = $pdo->prepare(
  "SELECT f.*, c.Name AS CategoryName, s.Name AS StudentName
   FROM feedback f
   JOIN categories c ON c.CategoryID = f.CategoryID
   JOIN students s ON s.StudentID = f.StudentID
   WHERE f.StudentID = ?
   ORDER BY f.Date DESC, f.FeedbackID DESC"
);
$stmt->execute([$studentId]);
respond($stmt->fetchAll());
