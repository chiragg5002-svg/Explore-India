<?php
$host = "localhost";
$dbname = "tourism_project";
$user = "root";
$pass = "";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $user, $pass);
    echo "Database Connection Successful!";
} catch (PDOException $e) {
    echo "Database Connection Failed: " . $e->getMessage();
}
