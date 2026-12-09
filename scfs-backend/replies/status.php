<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$feedbackId = stringField($data, "FeedbackID");
$status = stringField($data, "Status");
$statuses = ["Submitted", "In Progress", "Resolved"];
if ($feedbackId === "" || !in_array($status, $statuses, true)) fail("A valid feedback ID and status are required.");

$stmt = $pdo->prepare("UPDATE feedback SET Status = ? WHERE FeedbackID = ?");
$stmt->execute([$status, $feedbackId]);
if ($stmt->rowCount() === 0) {
  $stmt = $pdo->prepare("SELECT FeedbackID FROM feedback WHERE FeedbackID = ?");
  $stmt->execute([$feedbackId]);
  if (!$stmt->fetch()) fail("Feedback not found.", 404);
}
respond(["message" => "Status updated"]);
