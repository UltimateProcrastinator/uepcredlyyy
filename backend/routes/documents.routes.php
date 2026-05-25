<?php
// documents.routes.php
// Handles all routes under /documents
//
// Available routes:
//   GET /documents      → returns all available document types (TOR, Diploma, etc.)
//   GET /documents/:id  → returns details of one specific document type
//
// Authentication required — user must be logged in to access these routes.
// The auth middleware reads the JWT token from the Authorization header
// and stops the request if the token is missing or invalid.

// These variables are defined in index.php before this file is loaded.
// Declaring them here satisfies the VS Code linter (Intelephense).
global $method, $id;

require_once 'middleware/auth.php';
require_once 'controllers/DocumentsController.php';

$controller = new DocumentsController(getDB());

// Route based on HTTP method and whether an ID was provided
match($method) {
    'GET' => $id
                ? $controller->getOne($id)  // GET /documents/3 → one document
                : $controller->getAll(),    // GET /documents   → all documents
    default => notFound()                   // POST/PUT/DELETE not supported here
};
?>