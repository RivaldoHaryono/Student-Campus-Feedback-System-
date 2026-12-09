<?php
require_once __DIR__ . "/../database.php";
requireMethod("GET");
$user = requireAuthenticated();

$feedbackId = stringField($_GET, "FeedbackID");
if ($feedbackId === "") fail("Feedback ID is required.");
$stmt = $pdo->prepare(
  "SELECT f.*, c.Name AS CategoryName, s.Name AS StudentName
   FROM feedback f
   JOIN categories c ON c.CategoryID = f.CategoryID
   JOIN students s ON s.StudentID = f.StudentID
   WHERE f.FeedbackID = ?"
);
$stmt->execute([$feedbackId]);
$feedback = $stmt->fetch();
if (!$feedback) fail("Feedback not found.", 404);
if ($user["role"] === "student" && $feedback["StudentID"] !== $user["id"]) {
  fail("You do not have permission to view this feedback.", 403);
}
respond($feedback);
