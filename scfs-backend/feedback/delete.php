<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$feedbackId = stringField($data, "FeedbackID");
if ($feedbackId === "") fail("Feedback ID is required.");

$stmt = $pdo->prepare("DELETE FROM feedback WHERE FeedbackID = ?");
$stmt->execute([$feedbackId]);
if ($stmt->rowCount() === 0) fail("Feedback not found.", 404);
respond(["message" => "Deleted"]);
