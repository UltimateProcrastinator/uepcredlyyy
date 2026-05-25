<?php
// UsersController.php
// Routes handled:
//   GET /users          → getStaff()       returns all staff members (for student staff selector)
//   GET /users/:id      → getProfile()     returns a user's profile details
//   PUT /users/:id      → updateProfile()  updates a user's profile details

class UsersController {

    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // -------------------------------------------------------------------------
    // GET STAFF LIST
    // Returns all users with role = 'staff' or 'admin'.
    // Used by the student request form to populate the "Assign Staff" dropdown.
    //
    // Route: GET /users  (no :id, triggered when $id is null in users.routes.php)
    //
    // Example response:
    // {
    //   "success": true,
    //   "data": [
    //     { "user_id": 5, "full_name": "Maria Santos", "position": "Registrar Clerk" },
    //     ...
    //   ]
    // }
    // -------------------------------------------------------------------------
    public function getStaff(): void {

        requireRole(['student', 'alumni', 'staff', 'admin']);

        try {
            $stmt = $this->db->prepare('
                SELECT
                    u.user_id,
                    CONCAT(u.first_name, " ", u.last_name) AS full_name,
                    s.position
                FROM users u
                JOIN staffs s ON s.user_id = u.user_id
                WHERE u.role IN ("staff", "admin")
                ORDER BY u.first_name ASC
            ');
            $stmt->execute();
            $staff = $stmt->fetchAll();

            $this->respond(200, true, 'Staff retrieved successfully.', $staff);

        } catch (Exception $e) {
            $this->respond(500, false, 'Failed to retrieve staff: ' . $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------
    // GET PROFILE
    // -------------------------------------------------------------------------
    public function getProfile(int $userId): void {

        requireRole(['student', 'alumni', 'staff', 'admin']);

        $currentUser = getAuthUser();

        if ($userId <= 0) {
            $this->respond(400, false, 'Invalid user ID.');
            return;
        }

        if (
            in_array($currentUser['role'], ['student', 'alumni']) &&
            $currentUser['user_id'] !== $userId
        ) {
            $this->respond(403, false, 'You can only view your own profile.');
            return;
        }

        try {
            $stmt = $this->db->prepare('
                SELECT
                    user_id,
                    first_name,
                    last_name,
                    middle_name,
                    username,
                    email,
                    role,
                    is_verified,
                    created_at
                FROM users
                WHERE user_id = ?
            ');
            $stmt->execute([$userId]);
            $user = $stmt->fetch();

            if (!$user) {
                $this->respond(404, false, 'User not found.');
                return;
            }

            $user['is_verified'] = (bool) $user['is_verified'];

            switch ($user['role']) {
                case 'student':
                    $stmt = $this->db->prepare('
                        SELECT student_number, course, year_level, valid_id_path
                        FROM students WHERE user_id = ?
                    ');
                    $stmt->execute([$userId]);
                    $roleData = $stmt->fetch();
                    break;

                case 'alumni':
                    $stmt = $this->db->prepare('
                        SELECT alumni_number, course, year_graduated, valid_id_path
                        FROM alumnis WHERE user_id = ?
                    ');
                    $stmt->execute([$userId]);
                    $roleData = $stmt->fetch();
                    break;

                case 'staff':
                case 'admin':
                    $stmt = $this->db->prepare('
                        SELECT employee_number, position, valid_id_path
                        FROM staffs WHERE user_id = ?
                    ');
                    $stmt->execute([$userId]);
                    $roleData = $stmt->fetch();
                    break;

                default:
                    $roleData = [];
            }

            $profile = array_merge($user, $roleData ?: []);
            $this->respond(200, true, 'Profile retrieved successfully.', $profile);

        } catch (Exception $e) {
            $this->respond(500, false, 'Failed to retrieve profile: ' . $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------
    // UPDATE PROFILE
    // -------------------------------------------------------------------------
    public function updateProfile(int $userId): void {

        requireRole(['student', 'alumni', 'staff', 'admin']);

        $currentUser = getAuthUser();

        if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
            $this->respond(405, false, 'Method not allowed.');
            return;
        }

        if ($userId <= 0) {
            $this->respond(400, false, 'Invalid user ID.');
            return;
        }

        if (
            in_array($currentUser['role'], ['student', 'alumni']) &&
            $currentUser['user_id'] !== $userId
        ) {
            $this->respond(403, false, 'You can only update your own profile.');
            return;
        }

        $body = json_decode(file_get_contents('php://input'), true);

        if (!$body) {
            $this->respond(400, false, 'No data provided.');
            return;
        }

        try {
            $stmt = $this->db->prepare('SELECT user_id, role FROM users WHERE user_id = ?');
            $stmt->execute([$userId]);
            $user = $stmt->fetch();

            if (!$user) {
                $this->respond(404, false, 'User not found.');
                return;
            }

            $this->db->beginTransaction();

            $userFields = [];
            $userValues = [];

            if (isset($body['first_name'])) {
                $firstName = trim($body['first_name']);
                if (empty($firstName)) { $this->respond(400, false, 'First name cannot be empty.'); return; }
                $userFields[] = 'first_name = ?';
                $userValues[] = $firstName;
            }

            if (isset($body['last_name'])) {
                $lastName = trim($body['last_name']);
                if (empty($lastName)) { $this->respond(400, false, 'Last name cannot be empty.'); return; }
                $userFields[] = 'last_name = ?';
                $userValues[] = $lastName;
            }

            if (isset($body['middle_name'])) {
                $userFields[] = 'middle_name = ?';
                $userValues[] = trim($body['middle_name']) ?: null;
            }

            if (isset($body['username'])) {
                $username = trim($body['username']);
                if (!empty($username)) {
                    $stmt = $this->db->prepare('SELECT user_id FROM users WHERE username = ? AND user_id != ?');
                    $stmt->execute([$username, $userId]);
                    if ($stmt->fetch()) { $this->respond(409, false, 'Username is already taken.'); return; }
                }
                $userFields[] = 'username = ?';
                $userValues[] = $username ?: null;
            }

            if (isset($body['password'])) {
                $password = $body['password'];
                if (strlen($password) < 8) { $this->respond(400, false, 'Password must be at least 8 characters.'); return; }
                $userFields[] = 'password_hash = ?';
                $userValues[] = password_hash($password, PASSWORD_DEFAULT);
            }

            if (!empty($userFields)) {
                $userValues[] = $userId;
                $stmt = $this->db->prepare('UPDATE users SET ' . implode(', ', $userFields) . ' WHERE user_id = ?');
                $stmt->execute($userValues);
            }

            $roleFields = [];
            $roleValues = [];

            switch ($user['role']) {
                case 'student':
                    if (isset($body['course']))     { $roleFields[] = 'course = ?';     $roleValues[] = trim($body['course']); }
                    if (isset($body['year_level'])) {
                        $allowed = ['1st','2nd','3rd','4th','5th','6th'];
                        if (!in_array($body['year_level'], $allowed)) { $this->respond(400, false, 'Invalid year level.'); return; }
                        $roleFields[] = 'year_level = ?';
                        $roleValues[] = $body['year_level'];
                    }
                    if (!empty($roleFields)) {
                        $roleValues[] = $userId;
                        $stmt = $this->db->prepare('UPDATE students SET ' . implode(', ', $roleFields) . ' WHERE user_id = ?');
                        $stmt->execute($roleValues);
                    }
                    break;

                case 'alumni':
                    if (isset($body['course']))         { $roleFields[] = 'course = ?';         $roleValues[] = trim($body['course']); }
                    if (isset($body['year_graduated'])) { $roleFields[] = 'year_graduated = ?'; $roleValues[] = (int) $body['year_graduated']; }
                    if (!empty($roleFields)) {
                        $roleValues[] = $userId;
                        $stmt = $this->db->prepare('UPDATE alumnis SET ' . implode(', ', $roleFields) . ' WHERE user_id = ?');
                        $stmt->execute($roleValues);
                    }
                    break;

                case 'staff':
                case 'admin':
                    if (isset($body['position'])) { $roleFields[] = 'position = ?'; $roleValues[] = trim($body['position']); }
                    if (!empty($roleFields)) {
                        $roleValues[] = $userId;
                        $stmt = $this->db->prepare('UPDATE staffs SET ' . implode(', ', $roleFields) . ' WHERE user_id = ?');
                        $stmt->execute($roleValues);
                    }
                    break;
            }

            $this->db->commit();
            $this->respond(200, true, 'Profile updated successfully.');

        } catch (Exception $e) {
            $this->db->rollBack();
            $this->respond(500, false, 'Failed to update profile: ' . $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------
    // HELPER: RESPOND
    // -------------------------------------------------------------------------
    private function respond(int $statusCode, bool $success, string $message, array $data = []): void {
        http_response_code($statusCode);
        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data'    => empty($data) ? null : $data
        ]);
        exit;
    }
}
?>