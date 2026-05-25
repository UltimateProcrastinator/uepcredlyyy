```php
<?php
// requests.routes.php
// Handles all routes under /requests

global $method, $id;

require_once 'middleware/auth.php';
require_once 'controllers/RequestsController.php';

$controller = new RequestsController(getDB());

// -------------------------------------------------------------------------
// ROUTING
// -------------------------------------------------------------------------
match ($method) {

    // ---------------------------------------------------------------------
    // GET /requests
    // GET /requests/:id
    // ---------------------------------------------------------------------
    'GET' => $id !== null
        ? $controller->getOne((int) $id)
        : $controller->getAll(),

    // ---------------------------------------------------------------------
    // POST /requests
    // ---------------------------------------------------------------------
    'POST' => $controller->create(),

    // ---------------------------------------------------------------------
    // PUT /requests/:id
    // ---------------------------------------------------------------------
    'PUT' => $id !== null
        ? $controller->updateStatus((int) $id)
        : notFound(),

    // ---------------------------------------------------------------------
    // Unsupported methods
    // ---------------------------------------------------------------------
    default => notFound()
};
?>
```