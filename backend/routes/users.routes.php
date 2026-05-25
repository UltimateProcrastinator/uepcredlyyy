<?php
// users.routes.php
// Routes under /users
//
//   GET /users        → getStaff()       returns all staff (for student staff selector)
//   GET /users/:id    → getProfile()     returns a user's full profile
//   PUT /users/:id    → updateProfile()  updates a user's profile

global $method, $id;

require_once 'middleware/auth.php';
require_once 'controllers/UsersController.php';

$controller = new UsersController(getDB());

match($method) {
    'GET' => $id
                ? $controller->getProfile($id)   // GET /users/5
                : $controller->getStaff(),        // GET /users  → staff list
    'PUT' => $id
                ? $controller->updateProfile($id) // PUT /users/5
                : notFound(),
    default => notFound()
};
?>