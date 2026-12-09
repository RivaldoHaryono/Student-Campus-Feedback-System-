<?php
require_once __DIR__ . "/database.php";
requireMethod("POST");

$data     = input();
$username = stringField($data, "username");
$password = $data["password"] ?? "";
if (!is_string($password)) fail("Please enter your username and password.");

if ($username === "" || $password === "") {
  fail("Please enter your username and password.");
}

// 1) Cek di tabel admins
$stmt = $pdo->prepare("SELECT * FROM admins WHERE Username = ?");
$stmt->execute([$username]);
$admin = $stmt->fetch();

if ($admin && password_verify($password, $admin["Password"])) {
  session_regenerate_id(true);
  $user = ["role" => "admin", "id" => $admin["Username"], "name" => $admin["Name"]];
  $_SESSION["user"] = $user;
  respond($user);
}

// 2) Kalau bukan admin, cek di tabel students
$stmt = $pdo->prepare("SELECT * FROM students WHERE Username = ?");
$stmt->execute([$username]);
$student = $stmt->fetch();

if ($student && password_verify($password, $student["Password"])) {
  session_regenerate_id(true);
  $user = ["role" => "student", "id" => $student["StudentID"], "name" => $student["Name"]];
  $_SESSION["user"] = $user;
  respond($user);
}

fail("Invalid username or password.", 401);