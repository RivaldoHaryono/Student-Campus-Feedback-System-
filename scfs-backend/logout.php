<?php
require_once __DIR__ . "/database.php";
requireMethod("POST");

$_SESSION = [];
session_destroy();
respond(["message" => "Logged out"]);