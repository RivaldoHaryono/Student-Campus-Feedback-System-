<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$feedbackId = stringField($data, "FeedbackID");
$categoryId = stringField($data, "CategoryID");
$title = stringField($data, "Title");
$description = stringField($data, "Description");
if ($feedbackId === "" || $categoryId === "" || $title === "" || $description === "") {
  fail("Feedback ID, category, title, and description are required.");
}
if (strlen($title) > 100) fail("Title must be 100 characters or fewer.");

$stmt = $pdo->prepare("SELECT CategoryID FROM categories WHERE CategoryID = ?");
$stmt->execute([$categoryId]);
if (!$stmt->fetch()) fail("Category not found.", 404);

$stmt = $pdo->prepare(
  "UPDATE feedback SET CategoryID = ?, Title = ?, Description = ? WHERE FeedbackID = ?"
);
$stmt->execute([$categoryId, $title, $description, $feedbackId]);
if ($stmt->rowCount() === 0) {
  $stmt = $pdo->prepare("SELECT FeedbackID FROM feedback WHERE FeedbackID = ?");
  $stmt->execute([$feedbackId]);
  if (!$stmt->fetch()) fail("Feedback not found.", 404);
}
respond(["message" => "Updated"]);
