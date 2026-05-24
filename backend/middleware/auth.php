<?php
// auth.php (middleware)
// Protects routes that require authentication using JWT tokens.

define('JWT_SECRET', 'uepcredly_secret_key_change_in_production');

// ---------------------------------------------------------------------------
// VERIFY TOKEN IMMEDIATELY
// ---------------------------------------------------------------------------
$authUser = verifyToken();

// Store globally for controllers
$GLOBALS['auth_user'] = $authUser;


// ---------------------------------------------------------------------------
// VERIFY TOKEN
// ---------------------------------------------------------------------------
function verifyToken(): array {

    $authHeader = '';

    // -----------------------------------------------------------------------
    // STEP 1: GET AUTHORIZATION HEADER
    // -----------------------------------------------------------------------

    // Best method for XAMPP Apache
    if (function_exists('apache_request_headers')) {

        $headers = apache_request_headers();

        // Handle capitalization differences
        if (!empty($headers['Authorization'])) {
            $authHeader = $headers['Authorization'];
        }
        elseif (!empty($headers['authorization'])) {
            $authHeader = $headers['authorization'];
        }
    }

    // Fallback methods
    if (empty($authHeader)) {
        $authHeader =
            $_SERVER['HTTP_AUTHORIZATION']
            ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
            ?? '';
    }

    // No token found
    if (empty($authHeader)) {
        respondUnauthorized('No authorization token provided.');
    }

    // Must start with "Bearer "
    if (!str_starts_with($authHeader, 'Bearer ')) {
        respondUnauthorized('Invalid authorization format. Use: Bearer <token>');
    }

    // Extract token only
    $token = trim(substr($authHeader, 7));

    if (empty($token)) {
        respondUnauthorized('Token is empty.');
    }

    // -----------------------------------------------------------------------
    // STEP 2: SPLIT JWT
    // -----------------------------------------------------------------------
    $parts = explode('.', $token);

    if (count($parts) !== 3) {
        respondUnauthorized('Invalid token structure.');
    }

    [$header, $payload, $signature] = $parts;

    // -----------------------------------------------------------------------
    // STEP 3: VERIFY SIGNATURE
    // -----------------------------------------------------------------------
    $expectedSignature = base64url(
        hash_hmac(
            'sha256',
            "$header.$payload",
            JWT_SECRET,
            true
        )
    );

    if (!hash_equals($expectedSignature, $signature)) {
        respondUnauthorized('Invalid token signature.');
    }

    // -----------------------------------------------------------------------
    // STEP 4: DECODE PAYLOAD
    // -----------------------------------------------------------------------
    $decoded = json_decode(
        base64url_decode($payload),
        true
    );

    if (!$decoded) {
        respondUnauthorized('Could not decode token payload.');
    }

    // -----------------------------------------------------------------------
    // STEP 5: CHECK EXPIRATION
    // -----------------------------------------------------------------------
    if (
        !isset($decoded['exp']) ||
        time() > $decoded['exp']
    ) {
        respondUnauthorized('Token has expired. Please log in again.');
    }

    // -----------------------------------------------------------------------
    // STEP 6: VALIDATE REQUIRED FIELDS
    // -----------------------------------------------------------------------
    $requiredFields = [
        'user_id',
        'email',
        'role'
    ];

    foreach ($requiredFields as $field) {

        if (!isset($decoded[$field])) {
            respondUnauthorized(
                "Token missing required field: $field"
            );
        }
    }

    // -----------------------------------------------------------------------
    // DEBUG LOGS
    // -----------------------------------------------------------------------
    error_log('AUTH USER ROLE: ' . $decoded['role']);
    error_log('AUTH USER ID: ' . $decoded['user_id']);

    return $decoded;
}


// ---------------------------------------------------------------------------
// REQUIRE ROLE
// ---------------------------------------------------------------------------
function requireRole(array $allowedRoles): void {

    $user = $GLOBALS['auth_user'] ?? null;

    // Debug logs
    error_log('CURRENT USER: ' . json_encode($user));
    error_log('ALLOWED ROLES: ' . implode(', ', $allowedRoles));

    if (
        !$user ||
        !isset($user['role']) ||
        !in_array($user['role'], $allowedRoles)
    ) {

        error_log('ROLE CHECK FAILED');

        http_response_code(403);

        echo json_encode([
            'success' => false,
            'message' => 'You do not have permission to access this resource.',
            'data'    => null
        ]);

        exit;
    }

    error_log('ROLE CHECK PASSED');
}


// ---------------------------------------------------------------------------
// GET AUTH USER
// ---------------------------------------------------------------------------
function getAuthUser(): array {
    return $GLOBALS['auth_user'] ?? [];
}


// ---------------------------------------------------------------------------
// BASE64URL ENCODE
// ---------------------------------------------------------------------------
function base64url(string $data): string {

    return rtrim(
        strtr(
            base64_encode($data),
            '+/',
            '-_'
        ),
        '='
    );
}


// ---------------------------------------------------------------------------
// BASE64URL DECODE
// ---------------------------------------------------------------------------
function base64url_decode(string $data): string {

    $remainder = strlen($data) % 4;

    if ($remainder) {
        $data .= str_repeat(
            '=',
            4 - $remainder
        );
    }

    return base64_decode(
        strtr(
            $data,
            '-_',
            '+/'
        )
    );
}


// ---------------------------------------------------------------------------
// RESPOND UNAUTHORIZED
// ---------------------------------------------------------------------------
function respondUnauthorized(string $message): void {

    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => $message,
        'data'    => null
    ]);

    exit;
}
?>