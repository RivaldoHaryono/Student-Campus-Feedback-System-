<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
$user = requireRole("student");

$data = input();
$categoryId = stringField($data, "CategoryID");
$title = stringField($data, "Title");
$description = stringField($data, "Description");
if ($categoryId === "" || $title === "" || $description === "") fail("Category, title, and description are required.");
if (strlen($title) > 100) fail("Title must be 100 characters or fewer.");

$stmt = $pdo->prepare("SELECT CategoryID FROM categories WHERE CategoryID = ?");
$stmt->execute([$categoryId]);
if (!$stmt->fetch()) fail("Category not found.", 404);

$feedback = [
  "FeedbackID" => nextId("F", "feedback", "FeedbackID"),
  "StudentID" => $user["id"],
  "CategoryID" => $categoryId,
  "Title" => $title,
  "Description" => $description,
  "File" => "",
  "Status" => "Submitted",
  "Date" => date("Y-m-d"),
];
$stmt = $pdo->prepare(
  "INSERT INTO feedback (FeedbackID, StudentID, CategoryID, Title, Description, File, Status, Date)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
);
$stmt->execute(array_values($feedback));
respond($feedback, 201);
