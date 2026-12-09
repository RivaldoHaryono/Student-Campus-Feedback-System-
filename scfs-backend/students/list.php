<?php
require_once __DIR__ . "/../database.php";
requireMethod("GET");
requireRole("admin");

$stmt = $pdo->query("SELECT StudentID, Name, Email, Username FROM students ORDER BY Name, StudentID");
respond($stmt->fetchAll());
