<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
requireRole("admin");

$data = input();
$feedbackId = stringField($data, "FeedbackID");
$replyText = stringField($data, "ReplyText");
if ($feedbackId === "" || $replyText === "") fail("Feedback ID and reply are required.");

$stmt = $pdo->prepare("SELECT FeedbackID FROM feedback WHERE FeedbackID = ?");
$stmt->execute([$feedbackId]);
if (!$stmt->fetch()) fail("Feedback not found.", 404);

$reply = [
  "ReplyID" => nextId("R", "replies", "ReplyID"),
  "FeedbackID" => $feedbackId,
  "ReplyText" => $replyText,
  "Date" => date("Y-m-d"),
];
$stmt = $pdo->prepare("INSERT INTO replies (ReplyID, FeedbackID, ReplyText, `Date`) VALUES (?, ?, ?, ?)");
$stmt->execute(array_values($reply));
respond($reply, 201);
