<?php
require_once __DIR__ . "/../database.php";
requireMethod("GET");
requireAuthenticated();

$stmt = $pdo->query("SELECT CategoryID, Name FROM categories ORDER BY Name, CategoryID");
respond($stmt->fetchAll());
