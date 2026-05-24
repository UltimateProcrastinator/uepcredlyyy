<?php
// db.php
// This file creates a connection to our MySQL database using PDO.
// PDO (PHP Data Objects) is a safe way to talk to databases —
// it helps prevent SQL injection attacks automatically.

// ---------------------------------------------------------------------------
// DATABASE CONFIGURATION
// These are the credentials XAMPP uses to connect to MySQL.
// Make sure these match your Workbench connection settings.
// ---------------------------------------------------------------------------

define('DB_HOST', 'localhost'); // Where the database server is running
define('DB_PORT', '3306');      // Default MySQL port
define('DB_NAME', 'uepcredly'); // Your database name — change if different
define('DB_USER', 'root');      // Default XAMPP username
define('DB_PASS', '');          // Default XAMPP password (blank)

// ---------------------------------------------------------------------------
// CONNECTION FUNCTION
// We wrap the connection in a function so any file can call getDB()
// and get a fresh, ready-to-use database connection.
// ---------------------------------------------------------------------------

function getDB() {
    // DSN = Data Source Name — tells PDO where and what to connect to
    $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=utf8mb4";

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            // Throw exceptions on errors instead of silent failures
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,

            // Return rows as associative arrays e.g. $row['email']
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,

            // Disable emulated prepares — use real prepared statements
            // This makes queries safer against SQL injection
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);

        return $pdo;

    } catch (PDOException $e) {
        // If connection fails, stop everything and return a clear error.
        // In production you'd log this privately — never expose DB errors to users.
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database connection failed.',
            'error'   => $e->getMessage() // ← remove this line in production
        ]);
        exit;
    }
}
?>