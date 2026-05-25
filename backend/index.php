<?php
require_once 'middleware/cors.php';
require_once 'config/db.php';

header('Content-Type: application/json');

// ---------------------------------------------------------------------------
// Parse the request path
// .htaccess rewrites everything to index.php but keeps the original URI
// e.g. /backend/users/1 → segments: ['users', '1']
// ---------------------------------------------------------------------------
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$basePath   = '/backend';

// Remove base path and trim slashes
$path   = trim(str_replace($basePath, '', $requestUri), '/');
$method = $_SERVER['REQUEST_METHOD'];

// Split into segments
// e.g. "users/1"    → ['users', '1']
// e.g. "auth/login" → ['auth', 'login']
$segments = array_values(array_filter(explode('/', $path)));

$resource = $segments[0] ?? '';
$action   = $segments[1] ?? '';

// $id is the numeric segment — check both position 1 and 2
// For /users/1      → segments = ['users', '1']     → id = 1
// For /users        → segments = ['users']           → id = null
// For /auth/login   → segments = ['auth', 'login']  → id = null
// For /requests/5   → segments = ['requests', '5']  → id = 5
$id = null;
if (isset($segments[1]) && is_numeric($segments[1])) {
    $id = (int) $segments[1]; // e.g. /users/1
} elseif (isset($segments[2]) && is_numeric($segments[2])) {
    $id = (int) $segments[2]; // fallback
}

switch ($resource) {

    case 'auth':
        require_once 'controllers/AuthController.php';
        $controller = new AuthController(getDB());
        match($action) {
            'register' => $controller->register(),
            'login'    => $controller->login(),
            default    => notFound()
        };
        break;

    case 'documents':
        require_once 'middleware/auth.php';
        require_once 'controllers/DocumentsController.php';
        $controller = new DocumentsController(getDB());
        match($method) {
            'GET'   => $id ? $controller->getOne($id) : $controller->getAll(),
            default => notFound()
        };
        break;

    case 'requests':
        require_once 'middleware/auth.php';
        require_once 'controllers/RequestsController.php';
        $controller = new RequestsController(getDB());
        match($method) {
            'GET'   => $id ? $controller->getOne($id) : $controller->getAll(),
            'POST'  => $controller->create(),
            'PUT'   => $controller->updateStatus($id),
            default => notFound()
        };
        break;

    case 'users':
        require_once 'middleware/auth.php';
        require_once 'controllers/UsersController.php';
        $controller = new UsersController(getDB());
        match($method) {
            // FIX: GET /users (no ID) → getStaff() for the student staff selector
            //      GET /users/:id      → getProfile() for profile pages
            'GET' => $id ? $controller->getProfile($id) : $controller->getStaff(),
            'PUT' => $id ? $controller->updateProfile($id) : notFound(),
            default => notFound()
        };
        break;

    default:
        notFound();
        break;
}

function notFound() {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'Route not found.'
    ]);
    exit;
}
?>