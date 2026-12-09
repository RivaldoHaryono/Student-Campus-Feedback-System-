<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$categoryId = stringField($data, "CategoryID");
if ($categoryId === "") fail("Category ID is required.");

$stmt = $pdo->prepare("SELECT CategoryID FROM categories WHERE CategoryID = ?");
$stmt->execute([$categoryId]);
if (!$stmt->fetch()) fail("Category not found.", 404);

$stmt = $pdo->prepare("SELECT FeedbackID FROM feedback WHERE CategoryID = ? LIMIT 1");
$stmt->execute([$categoryId]);
if ($stmt->fetch()) fail("This category is used by existing feedback.", 409);

$stmt = $pdo->prepare("DELETE FROM categories WHERE CategoryID = ?");
$stmt->execute([$categoryId]);
respond(["message" => "Deleted"]);
