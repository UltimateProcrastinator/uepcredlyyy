<?php
// cors.php
// CORS headers are now handled by .htaccess.
// This file only needs to handle the OPTIONS preflight request —
// browsers send this before every real request to check if CORS is allowed.
// We respond immediately with 204 (No Content) so the real request can proceed.

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
?>