<?php
// auth.routes.php
// Handles all routes under /auth
//
// Available routes:
//   POST /auth/register  → creates a new user account
//   POST /auth/login     → checks credentials, returns a JWT token
//
// No authentication required for these routes —
// the user doesn't have a token yet when registering or logging in.

// These variables are defined in index.php before this file is loaded.
// We declare them here so Intelephense (the VS Code PHP linter) knows
// they exist — PHP itself shares the scope automatically via require_once.
global $action;

require_once 'controllers/AuthController.php';

$controller = new AuthController(getDB());

// Route to the correct method based on the action segment in the URL
// e.g. /auth/login → $action = 'login' → $controller->login()
match($action) {
    'register' => $controller->register(), // POST /auth/register
    'login'    => $controller->login(),    // POST /auth/login
    default    => notFound()               // anything else → 404
};
?>