<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$categoryId = stringField($data, "CategoryID");
$name = stringField($data, "Name");
if ($categoryId === "" || $name === "") fail("Category ID and name are required.");
if (strlen($name) > 100) fail("Category name must be 100 characters or fewer.");

$stmt = $pdo->prepare("SELECT CategoryID FROM categories WHERE LOWER(Name) = LOWER(?) AND CategoryID <> ?");
$stmt->execute([$name, $categoryId]);
if ($stmt->fetch()) fail("This category already exists.", 409);

$stmt = $pdo->prepare("UPDATE categories SET Name = ? WHERE CategoryID = ?");
$stmt->execute([$name, $categoryId]);
if ($stmt->rowCount() === 0) {
  $stmt = $pdo->prepare("SELECT CategoryID FROM categories WHERE CategoryID = ?");
  $stmt->execute([$categoryId]);
  if (!$stmt->fetch()) fail("Category not found.", 404);
}
respond(["CategoryID" => $categoryId, "Name" => $name]);
