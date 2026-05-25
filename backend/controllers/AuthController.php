<?php
// AuthController.php
// Handles everything related to authentication:
//   - register(): creates a new user account
//   - login():    checks credentials and returns a JWT token
//
// The frontend will call these endpoints:
//   POST /auth/register  → register a new student, alumni, or staff
//   POST /auth/login     → log in and get a token back

class AuthController {

    // $db holds our PDO database connection
    // It gets passed in from index.php when we do: new AuthController(getDB())
    private $db;

    public function __construct($db)    {
        $this->db = $db;
    }

    // -------------------------------------------------------------------------
    // REGISTER
    // Creates a new user. The frontend sends different fields depending on role:
    //   student → student_number, course, year_level, valid_id
    //   alumni  → alumni_number, course, year_graduated, valid_id
    //   staff   → employee_number, position, valid_id
    // -------------------------------------------------------------------------
    public function register() {

        // Only accept POST requests
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, false, 'Method not allowed.');
            return;
        }

        // ---------------------------------------------------------------------
        // STEP 1: READ INCOMING DATA
        // Registration uses multipart/form-data because it includes a file upload
        // (valid ID photo), so we read from $_POST and $_FILES, not php://input
        // ---------------------------------------------------------------------
        $firstName  = trim($_POST['first_name']  ?? '');
        $lastName   = trim($_POST['last_name']   ?? '');
        $middleName = trim($_POST['middle_name'] ?? '');
        $username   = trim($_POST['username']    ?? '');
        $email      = trim($_POST['email']       ?? '');
        $password   = $_POST['password']         ?? '';
        $role       = trim($_POST['role']        ?? '');

        // ---------------------------------------------------------------------
        // STEP 2: VALIDATE REQUIRED FIELDS
        // Check that nothing critical is missing before touching the database
        // ---------------------------------------------------------------------
        $required = compact('firstName', 'lastName', 'email', 'password', 'role');
        foreach ($required as $field => $value) {
            if (empty($value)) {
                $this->respond(400, false, "Field '$field' is required.");
                return;
            }
        }

        // Make sure role is one we actually support
        $allowedRoles = ['student', 'alumni', 'staff'];
        if (!in_array($role, $allowedRoles)) {
            $this->respond(400, false, 'Invalid role. Must be student, alumni, or staff.');
            return;
        }

        // Validate email format
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->respond(400, false, 'Invalid email format.');
            return;
        }

        // Password must be at least 8 characters
        if (strlen($password) < 8) {
            $this->respond(400, false, 'Password must be at least 8 characters.');
            return;
        }

        // ---------------------------------------------------------------------
        // STEP 3: CHECK FOR DUPLICATES
        // Make sure email and username aren't already taken
        // ---------------------------------------------------------------------
        $stmt = $this->db->prepare('SELECT user_id FROM users WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            $this->respond(409, false, 'Email is already registered.');
            return;
        }

        if (!empty($username)) {
            $stmt = $this->db->prepare('SELECT user_id FROM users WHERE username = ?');
            $stmt->execute([$username]);
            if ($stmt->fetch()) {
                $this->respond(409, false, 'Username is already taken.');
                return;
            }
        }

        // ---------------------------------------------------------------------
        // STEP 4: HANDLE VALID ID FILE UPLOAD
        // Every role uploads a valid ID photo during registration.
        // We save it to uploads/valid_ids/ and store the path in the DB.
        // ---------------------------------------------------------------------
        if (empty($_FILES['valid_id']) || $_FILES['valid_id']['error'] !== UPLOAD_ERR_OK) {
            $this->respond(400, false, 'Valid ID file is required.');
            return;
        }

        $validIdPath = $this->uploadFile(
            $_FILES['valid_id'],
            'uploads/valid_ids/',
            ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
        );

        if (!$validIdPath) {
            $this->respond(400, false, 'Invalid file type. Only JPG, PNG, WEBP, or PDF allowed.');
            return;
        }

        // ---------------------------------------------------------------------
        // STEP 5: SAVE TO DATABASE
        // We use a transaction so if anything fails, nothing gets saved halfway.
        // A transaction means: do ALL of this, or do NONE of it.
        // ---------------------------------------------------------------------
        try {
            $this->db->beginTransaction();

            // Hash the password — never store plain text passwords
            // PASSWORD_DEFAULT uses bcrypt, which is safe and slow (hard to crack)
            $passwordHash = password_hash($password, PASSWORD_DEFAULT);

            // Insert into the main users table
            $stmt = $this->db->prepare('
                INSERT INTO users
                    (first_name, last_name, middle_name, username, password_hash, email, role)
                VALUES
                    (?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                $firstName,
                $lastName,
                $middleName ?: null, // store NULL if empty
                $username   ?: null,
                $passwordHash,
                $email,
                $role
            ]);

            // Get the ID that was just created so we can link the role table
            $userId = $this->db->lastInsertId();

            // Insert into the role-specific table based on what role they chose
            switch ($role) {

                case 'student':
                    $studentNumber = trim($_POST['student_number'] ?? '');
                    $course        = trim($_POST['course']         ?? '');
                    $yearLevel     = trim($_POST['year_level']     ?? '');

                    if (empty($studentNumber) || empty($course) || empty($yearLevel)) {
                        throw new Exception('student_number, course, and year_level are required for students.');
                    }

                    $stmt = $this->db->prepare('
                        INSERT INTO students (user_id, student_number, course, year_level, valid_id_path)
                        VALUES (?, ?, ?, ?, ?)
                    ');
                    $stmt->execute([$userId, $studentNumber, $course, $yearLevel, $validIdPath]);
                    break;

                case 'alumni':
                    $alumniNumber  = trim($_POST['alumni_number']   ?? '');
                    $course        = trim($_POST['course']          ?? '');
                    $yearGraduated = trim($_POST['year_graduated']  ?? '');

                    if (empty($alumniNumber) || empty($course) || empty($yearGraduated)) {
                        throw new Exception('alumni_number, course, and year_graduated are required for alumni.');
                    }

                    $stmt = $this->db->prepare('
                        INSERT INTO alumnis (user_id, alumni_number, course, year_graduated, valid_id_path)
                        VALUES (?, ?, ?, ?, ?)
                    ');
                    $stmt->execute([$userId, $alumniNumber, $course, $yearGraduated, $validIdPath]);
                    break;

                case 'staff':
                    $employeeNumber = trim($_POST['employee_number'] ?? '');
                    $position       = trim($_POST['position']        ?? '');

                    if (empty($employeeNumber) || empty($position)) {
                        throw new Exception('employee_number and position are required for staff.');
                    }

                    $stmt = $this->db->prepare('
                        INSERT INTO staffs (user_id, employee_number, position, valid_id_path)
                        VALUES (?, ?, ?, ?)
                    ');
                    $stmt->execute([$userId, $employeeNumber, $position, $validIdPath]);
                    break;
            }

            // All inserts succeeded — save everything to the database
            $this->db->commit();

            $this->respond(201, true, 'Registration successful. Please wait for account verification.', [
                'user_id' => $userId,
                'role'    => $role,
                'email'   => $email
            ]);

        } catch (Exception $e) {
            // Something went wrong — undo everything we just did
            $this->db->rollBack();

            // Delete the uploaded file since we're rolling back
            if (file_exists($validIdPath)) {
                unlink($validIdPath);
            }

            $this->respond(500, false, 'Registration failed: ' . $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------
    // LOGIN
    // Checks email + password, then returns a JWT token if correct.
    // The frontend stores this token and sends it with every future request.
    // -------------------------------------------------------------------------
    public function login() {

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, false, 'Method not allowed.');
            return;
        }

        // ---------------------------------------------------------------------
        // STEP 1: READ INCOMING DATA
        // Login sends JSON (not form data), so we read from php://input
        // ---------------------------------------------------------------------
        $body     = json_decode(file_get_contents('php://input'), true);
        $email    = trim($body['email']    ?? '');
        $password = $body['password']      ?? '';

        if (empty($email) || empty($password)) {
            $this->respond(400, false, 'Email and password are required.');
            return;
        }

        // ---------------------------------------------------------------------
        // STEP 2: FIND THE USER
        // Look up the user by email and check the password hash
        // ---------------------------------------------------------------------
        $stmt = $this->db->prepare('
            SELECT user_id, first_name, last_name, email, role, password_hash, is_verified
            FROM users
            WHERE email = ?
        ');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        // password_verify() safely compares the plain password to the stored hash
        if (!$user || !password_verify($password, $user['password_hash'])) {
            // Intentionally vague — don't tell them which one was wrong
            $this->respond(401, false, 'Invalid email or password.');
            return;
        }

        // ---------------------------------------------------------------------
        // STEP 3: CHECK VERIFICATION STATUS
        // Unverified accounts can't log in yet — staff must verify them first
        // ---------------------------------------------------------------------
        if (!$user['is_verified']) {
            $this->respond(403, false, 'Your account is pending verification. Please wait for approval.');
            return;
        }

        // ---------------------------------------------------------------------
        // STEP 4: GENERATE JWT TOKEN
        // A JWT is a token we give the user after login.
        // They send it back with every request so we know who they are.
        // We build it manually here — no Composer library needed.
        // Structure: header.payload.signature (all base64 encoded)
        // ---------------------------------------------------------------------
        $token = $this->generateJWT([
            'user_id' => $user['user_id'],
            'email'   => $user['email'],
            'role'    => $user['role'],
        ]);

        $this->respond(200, true, 'Login successful.', [
            'token' => $token,
            'user'  => [
                'user_id'    => $user['user_id'],
                'first_name' => $user['first_name'],
                'last_name'  => $user['last_name'],
                'email'      => $user['email'],
                'role'       => $user['role'],
            ]
        ]);
    }

    // -------------------------------------------------------------------------
    // HELPER: GENERATE JWT
    // Builds a JSON Web Token manually without any external library.
    //
    // A JWT has 3 parts separated by dots:
    //   1. Header  — algorithm info (base64)
    //   2. Payload — user data + expiry (base64)
    //   3. Signature — proves the token wasn't tampered with (HMAC hash)
    // -------------------------------------------------------------------------
    private function generateJWT(array $payload): string {

        // Secret key — used to sign the token. Keep this private and hard to guess.
        // In production, move this to an environment variable (.env file).
        $secret = 'uepcredly_secret_key_change_in_production';

        // Token expires in 8 hours (8 * 60 * 60 seconds)
        $payload['iat'] = time();               // issued at
        $payload['exp'] = time() + (8 * 3600); // expiry

        // Encode header and payload as base64url (URL-safe base64)
        $header  = $this->base64url(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = $this->base64url(json_encode($payload));

        // Create the signature by hashing header + payload with our secret key
        $signature = $this->base64url(hash_hmac('sha256', "$header.$payload", $secret, true));

        // Return all 3 parts joined by dots
        return "$header.$payload.$signature";
    }

    // -------------------------------------------------------------------------
    // HELPER: BASE64URL ENCODE
    // Regular base64 uses +, /, = which aren't URL-safe.
    // base64url replaces them with -, _, and removes padding.
    // -------------------------------------------------------------------------
    private function base64url(string $data): string {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    // -------------------------------------------------------------------------
    // HELPER: UPLOAD FILE
    // Moves an uploaded file to the given folder and returns the saved path.
    // Returns false if the file type isn't in the allowed list.
    // -------------------------------------------------------------------------
    private function uploadFile(array $file, string $folder, array $allowedTypes): string|false {

        // Check the actual MIME type of the file (more reliable than extension)
        $finfo    = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!in_array($mimeType, $allowedTypes)) {
            return false;
        }

        // Create the folder if it doesn't exist yet
        if (!is_dir($folder)) {
            mkdir($folder, 0755, true);
        }

        // Generate a unique filename to avoid overwriting existing files
        // e.g. valid_ids/a1b2c3d4e5f6.jpg
        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename  = bin2hex(random_bytes(8)) . '.' . $extension;
        $filepath  = $folder . $filename;

        // Move the file from PHP's temp location to our uploads folder
        if (!move_uploaded_file($file['tmp_name'], $filepath)) {
            return false;
        }

        return $filepath;
    }

    // -------------------------------------------------------------------------
    // HELPER: RESPOND
    // Sends a consistent JSON response and stops execution.
    // Every response has the same shape:
    //   { success: bool, message: string, data: object|null }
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