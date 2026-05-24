<?php
class RequestsController {

    private $db;
    const RUSH_FEE = 100.00;

    public function __construct($db) {
        $this->db = $db;
    }

    // GET ALL REQUESTS
    // FIX: Staff query now LEFT JOINs processing_queue + assigned staff user row
    //      so assigned_staff_id and assigned_staff_name appear in every response.
    //      These are used by DocumentReleases (claim stub) and TransactionHistory.
    public function getAll(): void {

        requireRole(['student', 'alumni', 'staff', 'admin']);

        $currentUser = getAuthUser();
        $role        = $currentUser['role'];
        $userId      = $currentUser['user_id'];

        try {

            if (in_array($role, ['staff', 'admin'])) {

                $stmt = $this->db->prepare('
                    SELECT
                        r.request_id,
                        r.reference_no,
                        r.priority,
                        r.status,
                        r.created_at,
                        r.verified_at,
                        r.notes,
                        r.requirements_path,
                        r.payment_receipt_path,
                        d.doc_name,
                        d.processing_fee,
                        CASE
                            WHEN r.priority = "rush"
                            THEN d.processing_fee + :rush_fee
                            ELSE d.processing_fee
                        END AS total_fee,
                        CONCAT(u.first_name, " ", u.last_name) AS requester_name,
                        u.user_id AS requester_user_id,
                        u.email   AS requester_email,
                        u.role    AS requester_role,
                        pq.assigned_staff_id,
                        CONCAT(sa.first_name, " ", sa.last_name) AS assigned_staff_name
                    FROM request r
                    JOIN  documents        d  ON r.doc_id              = d.doc_id
                    JOIN  users            u  ON r.user_id             = u.user_id
                    LEFT JOIN processing_queue pq ON pq.request_id    = r.request_id
                    LEFT JOIN users        sa ON pq.assigned_staff_id  = sa.user_id
                    ORDER BY r.created_at DESC
                ');
                $stmt->execute([':rush_fee' => self::RUSH_FEE]);

            } else {

                $stmt = $this->db->prepare('
                    SELECT
                        r.request_id,
                        r.reference_no,
                        r.priority,
                        r.status,
                        r.created_at,
                        r.verified_at,
                        r.notes,
                        r.requirements_path,
                        r.payment_receipt_path,
                        d.doc_name,
                        d.processing_fee,
                        CASE
                            WHEN r.priority = "rush"
                            THEN d.processing_fee + :rush_fee
                            ELSE d.processing_fee
                        END AS total_fee,
                        pq.assigned_staff_id,
                        CONCAT(sa.first_name, " ", sa.last_name) AS assigned_staff_name
                    FROM request r
                    JOIN  documents        d  ON r.doc_id              = d.doc_id
                    LEFT JOIN processing_queue pq ON pq.request_id    = r.request_id
                    LEFT JOIN users        sa ON pq.assigned_staff_id  = sa.user_id
                    WHERE r.user_id = :user_id
                    ORDER BY r.created_at DESC
                ');
                $stmt->execute([
                    ':rush_fee' => self::RUSH_FEE,
                    ':user_id'  => $userId
                ]);
            }

            $requests = $stmt->fetchAll();
            $requests = array_map([$this, 'formatRequest'], $requests);

            $this->respond(200, true, 'Requests retrieved successfully.', $requests);

        } catch (Exception $e) {
            $this->respond(500, false, 'Failed to retrieve requests: ' . $e->getMessage());
        }
    }

    // GET ONE REQUEST
    // FIX: Also joins processing_queue so assigned_staff fields are consistent
    //      with getAll(). TransactionHistory "View" modal uses this endpoint.
    public function getOne(int $requestId): void {

        requireRole(['student', 'alumni', 'staff', 'admin']);

        $currentUser = getAuthUser();

        if ($requestId <= 0) {
            $this->respond(400, false, 'Invalid request ID.');
            return;
        }

        try {
            $stmt = $this->db->prepare('
                SELECT
                    r.request_id,
                    r.reference_no,
                    r.priority,
                    r.status,
                    r.requirements_path,
                    r.payment_receipt_path,
                    r.notes,
                    r.created_at,
                    r.verified_at,
                    r.user_id,
                    d.doc_id,
                    d.doc_code,
                    d.doc_name,
                    d.processing_fee,
                    d.processing_days,
                    CASE
                        WHEN r.priority = "rush"
                        THEN d.processing_fee + :rush_fee
                        ELSE d.processing_fee
                    END AS total_fee,
                    CONCAT(u.first_name, " ", u.last_name) AS requester_name,
                    u.user_id AS requester_user_id,
                    u.email   AS requester_email,
                    u.role    AS requester_role,
                    CONCAT(sv.first_name, " ", sv.last_name) AS verified_by_name,
                    pq.assigned_staff_id,
                    CONCAT(sa.first_name, " ", sa.last_name) AS assigned_staff_name
                FROM request r
                JOIN  documents        d  ON r.doc_id              = d.doc_id
                JOIN  users            u  ON r.user_id             = u.user_id
                LEFT JOIN users       sv  ON r.verified_by         = sv.user_id
                LEFT JOIN processing_queue pq ON pq.request_id    = r.request_id
                LEFT JOIN users        sa ON pq.assigned_staff_id  = sa.user_id
                WHERE r.request_id = :request_id
            ');
            $stmt->execute([
                ':rush_fee'   => self::RUSH_FEE,
                ':request_id' => $requestId
            ]);

            $request = $stmt->fetch();

            if (!$request) {
                $this->respond(404, false, 'Request not found.');
                return;
            }

            if (
                in_array($currentUser['role'], ['student', 'alumni']) &&
                $request['user_id'] !== $currentUser['user_id']
            ) {
                $this->respond(403, false, 'You do not have permission to view this request.');
                return;
            }

            $this->respond(200, true, 'Request retrieved successfully.', $this->formatRequest($request));

        } catch (Exception $e) {
            $this->respond(500, false, 'Failed to retrieve request: ' . $e->getMessage());
        }
    }

    // CREATE REQUEST — unchanged
    public function create(): void {

        requireRole(['student', 'alumni']);

        $currentUser = getAuthUser();

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, false, 'Method not allowed.');
            return;
        }

        $docId           = (int) ($_POST['doc_id']          ?? 0);
        $priority        = trim($_POST['priority']         ?? 'normal');
        $assignedStaffId = (int) ($_POST['assigned_staff_id'] ?? 0) ?: null;

        if ($docId <= 0) {
            $this->respond(400, false, 'A valid document type is required.');
            return;
        }

        if (!in_array($priority, ['normal', 'rush'])) {
            $this->respond(400, false, 'Priority must be either normal or rush.');
            return;
        }

        $stmt = $this->db->prepare('SELECT doc_id, doc_name FROM documents WHERE doc_id = ?');
        $stmt->execute([$docId]);
        $document = $stmt->fetch();

        if (!$document) {
            $this->respond(404, false, 'Selected document type does not exist.');
            return;
        }

        if (empty($_FILES['requirements'])) {
            $this->respond(400, false, 'At least one requirements file is required.');
            return;
        }

        if (empty($_FILES['payment_receipt']) || $_FILES['payment_receipt']['error'] !== UPLOAD_ERR_OK) {
            $this->respond(400, false, 'Payment receipt is required.');
            return;
        }

        $allowedTypes    = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
        $requirementsDir = __DIR__ . '/../uploads/requirements/';
        $receiptsDir     = __DIR__ . '/../uploads/receipts/';

        $requirementsPaths = $this->uploadMultipleFiles(
            $_FILES['requirements'],
            $requirementsDir,
            'uploads/requirements/',
            $allowedTypes
        );

        if (empty($requirementsPaths)) {
            $this->respond(400, false, 'Failed to upload requirements. Only JPG, PNG, WEBP, PDF allowed.');
            return;
        }

        $receiptPath = $this->uploadFile(
            $_FILES['payment_receipt'],
            $receiptsDir,
            'uploads/receipts/',
            $allowedTypes
        );

        if (!$receiptPath) {
            $this->deleteFiles($requirementsPaths);
            $this->respond(400, false, 'Failed to upload payment receipt. Only JPG, PNG, WEBP, PDF allowed.');
            return;
        }

        try {
            $this->db->beginTransaction();

            $referenceNo      = $this->generateReferenceNo();
            $requirementsJson = json_encode($requirementsPaths);

            $stmt = $this->db->prepare('
                INSERT INTO request
                    (reference_no, user_id, doc_id, priority, requirements_path, payment_receipt_path, status)
                VALUES
                    (:reference_no, :user_id, :doc_id, :priority, :requirements_path, :payment_receipt_path, "submitted")
            ');
            $stmt->execute([
                ':reference_no'         => $referenceNo,
                ':user_id'              => $currentUser['user_id'],
                ':doc_id'               => $docId,
                ':priority'             => $priority,
                ':requirements_path'    => $requirementsJson,
                ':payment_receipt_path' => $receiptPath
            ]);

            $requestId = $this->db->lastInsertId();

            // Save the assigned staff chosen by the student during request creation.
            // If none was provided, assigned_staff_id stays NULL.
            $stmt = $this->db->prepare('
                INSERT INTO processing_queue (request_id, assigned_staff_id)
                VALUES (:request_id, :assigned_staff_id)
            ');
            $stmt->execute([
                ':request_id'        => $requestId,
                ':assigned_staff_id' => $assignedStaffId,
            ]);

            $this->db->commit();

            $this->respond(201, true, 'Request submitted successfully.', [
                'request_id'   => $requestId,
                'reference_no' => $referenceNo,
                'status'       => 'submitted',
                'priority'     => $priority,
                'doc_name'     => $document['doc_name']
            ]);

        } catch (Exception $e) {
            $this->db->rollBack();
            $this->deleteFiles($requirementsPaths);
            $this->deleteFiles([$receiptPath]);
            $this->respond(500, false, 'Failed to submit request: ' . $e->getMessage());
        }
    }

    // UPDATE STATUS — unchanged
    public function updateStatus(int $requestId): void {

        requireRole(['student', 'alumni', 'staff', 'admin']);

        $currentUser = getAuthUser();
        $isStaff     = in_array($currentUser['role'], ['staff', 'admin']);

        if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
            $this->respond(405, false, 'Method not allowed.');
            return;
        }

        if ($requestId <= 0) {
            $this->respond(400, false, 'Invalid request ID.');
            return;
        }

        $params = [];
        $files  = [];
        $this->parsePutFormData($params, $files);

        $newStatus = trim($params['status'] ?? '');
        $notes     = trim($params['notes']  ?? '');

        $allowedStatuses = ['submitted', 'approved', 'rejected', 'for compliance', 'for release', 'released'];
        if (!in_array($newStatus, $allowedStatuses)) {
            $this->respond(400, false, 'Invalid status. Allowed: ' . implode(', ', $allowedStatuses));
            return;
        }

        try {
            $stmt = $this->db->prepare('
                SELECT request_id, status, user_id FROM request WHERE request_id = ?
            ');
            $stmt->execute([$requestId]);
            $request = $stmt->fetch();

            if (!$request) {
                $this->respond(404, false, 'Request not found.');
                return;
            }

            if (!$isStaff && (int) $request['user_id'] !== (int) $currentUser['user_id']) {
                $this->respond(403, false, 'You do not have permission to update this request.');
                return;
            }

            $previousStatus = $request['status'];

            $allowedTypes    = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
            $requirementsDir = __DIR__ . '/../uploads/requirements/';
            $receiptsDir     = __DIR__ . '/../uploads/receipts/';

            $existingRequirements = json_decode($params['existing_requirements'] ?? '[]', true);
            if (!is_array($existingRequirements)) $existingRequirements = [];
            $existingReceipt = $params['existing_receipt'] ?? '';

            $newRequirementPaths = [];
            if (!empty($files['new_requirements'])) {
                $newRequirementPaths = $this->uploadMultipleFiles(
                    $files['new_requirements'],
                    $requirementsDir,
                    'uploads/requirements/',
                    $allowedTypes
                );
            }

            $newReceiptPath = null;
            if (!empty($files['new_receipt']) && $files['new_receipt']['error'] === UPLOAD_ERR_OK) {
                $newReceiptPath = $this->uploadFile(
                    $files['new_receipt'],
                    $receiptsDir,
                    'uploads/receipts/',
                    $allowedTypes
                );
            }

            $finalRequirements = array_merge($existingRequirements, $newRequirementPaths);
            $finalReceipt      = $newReceiptPath ?: ($existingReceipt ?: null);

            $this->db->beginTransaction();

            if ($isStaff) {
                $stmt = $this->db->prepare('
                    UPDATE request
                    SET
                        status               = :status,
                        notes                = :notes,
                        requirements_path    = :requirements_path,
                        payment_receipt_path = :receipt_path,
                        verified_at          = NOW(),
                        verified_by          = :verified_by
                    WHERE request_id = :request_id
                ');
                $stmt->execute([
                    ':status'            => $newStatus,
                    ':notes'             => $notes ?: null,
                    ':requirements_path' => json_encode($finalRequirements),
                    ':receipt_path'      => $finalReceipt,
                    ':verified_by'       => $currentUser['user_id'],
                    ':request_id'        => $requestId,
                ]);
            } else {
                $stmt = $this->db->prepare('
                    UPDATE request
                    SET
                        requirements_path    = :requirements_path,
                        payment_receipt_path = :receipt_path
                    WHERE request_id = :request_id
                ');
                $stmt->execute([
                    ':requirements_path' => json_encode($finalRequirements),
                    ':receipt_path'      => $finalReceipt,
                    ':request_id'        => $requestId,
                ]);
            }

            if ($isStaff && $previousStatus !== $newStatus) {
                $stmt = $this->db->prepare('
                    INSERT INTO verification_logs
                        (request_id, verified_by, previous_status, new_status, notes, ip_address, user_agent)
                    VALUES
                        (:request_id, :verified_by, :previous_status, :new_status, :notes, :ip_address, :user_agent)
                ');
                $stmt->execute([
                    ':request_id'      => $requestId,
                    ':verified_by'     => $currentUser['user_id'],
                    ':previous_status' => $previousStatus,
                    ':new_status'      => $newStatus,
                    ':notes'           => $notes ?: null,
                    ':ip_address'      => $_SERVER['REMOTE_ADDR']    ?? null,
                    ':user_agent'      => $_SERVER['HTTP_USER_AGENT'] ?? null,
                ]);

                if ($newStatus === 'approved') {
                    $stmt = $this->db->prepare('
                        UPDATE processing_queue SET assigned_staff_id = :staff_id WHERE request_id = :request_id
                    ');
                    $stmt->execute([':staff_id' => $currentUser['user_id'], ':request_id' => $requestId]);
                }

                if ($newStatus === 'released') {
                    $stmt = $this->db->prepare('
                        UPDATE processing_queue SET completed_at = NOW() WHERE request_id = :request_id
                    ');
                    $stmt->execute([':request_id' => $requestId]);
                }
            }

            $this->db->commit();

            $this->respond(200, true, 'Request updated successfully.', [
                'request_id'           => $requestId,
                'status'               => $isStaff ? $newStatus : $previousStatus,
                'notes'                => $isStaff ? $notes : null,
                'requirements_path'    => $finalRequirements,
                'payment_receipt_path' => $finalReceipt,
            ]);

        } catch (Exception $e) {
            $this->db->rollBack();
            $this->respond(500, false, 'Failed to update request: ' . $e->getMessage());
        }
    }

    // HELPERS — all unchanged
    private function parsePutFormData(array &$params, array &$files): void {
        $rawInput    = file_get_contents('php://input');
        $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
        if (!preg_match('/boundary=(.*)$/', $contentType, $matches)) return;
        $boundary = trim($matches[1]);
        $parts    = array_slice(explode('--' . $boundary, $rawInput), 1);
        foreach ($parts as $part) {
            if (str_starts_with(trim($part), '--')) continue;
            if (!str_contains($part, "\r\n\r\n")) continue;
            [$rawHeaders, $body] = explode("\r\n\r\n", $part, 2);
            $body = rtrim($body, "\r\n");
            preg_match('/Content-Disposition: form-data; name="([^"]+)"(?:; filename="([^"]+)")?/i', $rawHeaders, $headerMatches);
            if (empty($headerMatches)) continue;
            $fieldName = $headerMatches[1];
            $fileName  = $headerMatches[2] ?? null;
            if ($fileName) {
                preg_match('/Content-Type:\s*([^\r\n]+)/i', $rawHeaders, $ctMatches);
                $mimeType  = trim($ctMatches[1] ?? 'application/octet-stream');
                $tmpPath   = tempnam(sys_get_temp_dir(), 'put_upload_');
                file_put_contents($tmpPath, $body);
                $isArray   = str_ends_with($fieldName, '[]');
                $cleanName = rtrim($fieldName, '[]');
                if ($isArray) {
                    $files[$cleanName]['name'][]     = $fileName;
                    $files[$cleanName]['type'][]     = $mimeType;
                    $files[$cleanName]['tmp_name'][] = $tmpPath;
                    $files[$cleanName]['error'][]    = UPLOAD_ERR_OK;
                    $files[$cleanName]['size'][]     = strlen($body);
                } else {
                    $files[$cleanName] = ['name' => $fileName, 'type' => $mimeType, 'tmp_name' => $tmpPath, 'error' => UPLOAD_ERR_OK, 'size' => strlen($body)];
                }
            } else {
                $params[$fieldName] = $body;
            }
        }
    }

    private function formatRequest(array $request): array {
        $request['request_id']     = (int)   $request['request_id'];
        $request['processing_fee'] = (float) ($request['processing_fee'] ?? 0);
        $request['total_fee']      = (float) ($request['total_fee']      ?? 0);
        if (isset($request['requirements_path'])) {
            $decoded = json_decode($request['requirements_path'], true);
            $request['requirements_path'] = is_array($decoded) ? $decoded : [$request['requirements_path']];
        }
        return $request;
    }

    private function generateReferenceNo(): string {
        $year   = date('Y');
        $random = strtoupper(bin2hex(random_bytes(3)));
        return "REQ-$year-$random";
    }

    private function uploadFile(array $file, string $absoluteDir, string $relativeDir, array $allowedTypes): string|false {
        $finfo    = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);
        if (!in_array($mimeType, $allowedTypes)) return false;
        if (!is_dir($absoluteDir)) mkdir($absoluteDir, 0755, true);
        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename  = bin2hex(random_bytes(8)) . '.' . $extension;
        $filepath  = $absoluteDir . $filename;
        if (!move_uploaded_file($file['tmp_name'], $filepath)) {
            if (!rename($file['tmp_name'], $filepath)) return false;
        }
        return $relativeDir . $filename;
    }

    private function uploadMultipleFiles(array $files, string $absoluteDir, string $relativeDir, array $allowedTypes): array {
        $savedPaths = [];
        $fileCount  = is_array($files['name']) ? count($files['name']) : 1;
        for ($i = 0; $i < $fileCount; $i++) {
            $file = is_array($files['name']) ? [
                'name'     => $files['name'][$i],
                'type'     => $files['type'][$i],
                'tmp_name' => $files['tmp_name'][$i],
                'error'    => $files['error'][$i],
                'size'     => $files['size'][$i],
            ] : $files;
            if ($file['error'] !== UPLOAD_ERR_OK) continue;
            $path = $this->uploadFile($file, $absoluteDir, $relativeDir, $allowedTypes);
            if ($path) $savedPaths[] = $path;
        }
        return $savedPaths;
    }

    private function deleteFiles(array $paths): void {
        foreach ($paths as $path) {
            if (!$path) continue;
            $absolute = __DIR__ . '/../' . $path;
            if (file_exists($absolute)) unlink($absolute);
        }
    }

    private function respond(int $statusCode, bool $success, string $message, array $data = []): void {
        http_response_code($statusCode);
        echo json_encode(['success' => $success, 'message' => $message, 'data' => empty($data) ? null : $data]);
        exit;
    }
}
?>
