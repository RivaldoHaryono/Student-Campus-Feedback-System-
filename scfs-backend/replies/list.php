<?php
require_once __DIR__ . "/../database.php";
requireMethod("GET");
$user = requireAuthenticated();

$feedbackId = stringField($_GET, "FeedbackID");
if ($feedbackId === "") fail("Feedback ID is required.");
$stmt = $pdo->prepare("SELECT StudentID FROM feedback WHERE FeedbackID = ?");
$stmt->execute([$feedbackId]);
$feedback = $stmt->fetch();
if (!$feedback) fail("Feedback not found.", 404);
if ($user["role"] === "student" && $feedback["StudentID"] !== $user["id"]) {
  fail("You do not have permission to view these replies.", 403);
}

$stmt = $pdo->prepare("SELECT ReplyID, FeedbackID, ReplyText, `Date` FROM replies WHERE FeedbackID = ? ORDER BY `Date`, ReplyID");
$stmt->execute([$feedbackId]);
respond($stmt->fetchAll());
