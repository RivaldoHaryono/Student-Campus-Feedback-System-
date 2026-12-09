<?php
require_once __DIR__ . "/../database.php";
requireMethod("POST");
$user = requireRole("student");

$feedbackId = stringField($_POST, "FeedbackID");
if ($feedbackId === "" || !isset($_FILES["File"])) fail("Feedback ID and file are required.");
$upload = $_FILES["File"];
if ($upload["error"] !== UPLOAD_ERR_OK) fail("File upload failed.");
if (!is_uploaded_file($upload["tmp_name"])) fail("Invalid file upload.");
if ($upload["size"] > 5 * 1024 * 1024) fail("The file is too large (maximum 5 MB).");

$stmt = $pdo->prepare("SELECT StudentID FROM feedback WHERE FeedbackID = ?");
$stmt->execute([$feedbackId]);
$feedback = $stmt->fetch();
if (!$feedback) fail("Feedback not found.", 404);
if ($feedback["StudentID"] !== $user["id"]) fail("You do not have permission to attach a file.", 403);

$originalName = basename(str_replace("\\", "/", $upload["name"]));
$originalName = preg_replace('/[\x00-\x1F\x7F]/', '', $originalName);
if ($originalName === "" || strlen($originalName) > 255) fail("Invalid file name.");

$uploadDirectory = __DIR__ . "/../uploads";
if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0750, true) && !is_dir($uploadDirectory)) {
  fail("Could not save uploaded file.", 500);
}
$storedName = bin2hex(random_bytes(16)) . ".upload";
if (!move_uploaded_file($upload["tmp_name"], $uploadDirectory . "/" . $storedName)) {
  fail("Could not save uploaded file.", 500);
}

$stmt = $pdo->prepare("UPDATE feedback SET `File` = ? WHERE FeedbackID = ?");
$stmt->execute([$originalName, $feedbackId]);
respond(["message" => "File attached"]);
