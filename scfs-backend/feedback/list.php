<?php
require_once __DIR__ . "/../database.php";
requireMethod("GET");
requireRole("admin");

$stmt = $pdo->query(
  "SELECT f.*, c.Name AS CategoryName, s.Name AS StudentName
   FROM feedback f
   JOIN categories c ON c.CategoryID = f.CategoryID
   JOIN students s ON s.StudentID = f.StudentID
   ORDER BY f.Date DESC, f.FeedbackID DESC"
);
respond($stmt->fetchAll());
