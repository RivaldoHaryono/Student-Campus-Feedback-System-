<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$name = stringField($data, "Name");
if ($name === "") fail("Category name is required.");
if (strlen($name) > 100) fail("Category name must be 100 characters or fewer.");

$stmt = $pdo->prepare("SELECT CategoryID FROM categories WHERE LOWER(Name) = LOWER(?)");
$stmt->execute([$name]);
if ($stmt->fetch()) fail("This category already exists.", 409);

$category = ["CategoryID" => nextId("C", "categories", "CategoryID"), "Name" => $name];
$stmt = $pdo->prepare("INSERT INTO categories (CategoryID, Name) VALUES (?, ?)");
$stmt->execute([$category["CategoryID"], $category["Name"]]);
respond($category, 201);
