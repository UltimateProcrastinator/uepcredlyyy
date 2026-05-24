<?php
// DocumentsController.php
// Handles everything related to document types.
// Right now it has one job: return the list of available documents
// so the frontend can display them on the DocumentSelectStep page.
//
// Routes handled:
//   GET /documents     → getAll()   returns all document types
//   GET /documents/:id → getOne()   returns a single document type

class DocumentsController {

    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // -------------------------------------------------------------------------
    // GET ALL DOCUMENTS
    // Returns all available document types from the documents table.
    // The frontend uses this to populate the document selection cards.
    //
    // Frontend reference: DocumentSelectStep.jsx
    //   currently has hardcoded documents — after this, it will fetch from the DB
    //
    // Example response:
    // {
    //   "success": true,
    //   "message": "Documents retrieved successfully.",
    //   "data": [
    //     {
    //       "doc_id": 1,
    //       "doc_code": "TOR",
    //       "doc_name": "Transcript of Records (TOR)",
    //       "description": "Official transcript of academic records",
    //       "processing_fee": "200.00",
    //       "processing_days": 3
    //     },
    //     ...
    //   ]
    // }
    // -------------------------------------------------------------------------
    public function getAll(): void {

        // Only students and alumni can request documents
        requireRole(['student', 'alumni', 'staff', 'admin']);

        try {
            $stmt = $this->db->prepare('
                SELECT
                    doc_id,
                    doc_code,
                    doc_name,
                    description,
                    processing_fee,
                    processing_days
                FROM documents
                ORDER BY doc_id ASC
            ');
            $stmt->execute();
            $documents = $stmt->fetchAll();

            // Format the fee as a float so the frontend gets 200.00 not "200.00"
            $documents = array_map(function($doc) {
                $doc['processing_fee'] = (float) $doc['processing_fee'];
                return $doc;
            }, $documents);

            $this->respond(200, true, 'Documents retrieved successfully.', $documents);

        } catch (Exception $e) {
            $this->respond(500, false, 'Failed to retrieve documents: ' . $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------
    // GET ONE DOCUMENT
    // Returns a single document type by its ID.
    // Useful when the frontend needs to confirm details before submitting a request.
    //
    // Example response:
    // {
    //   "success": true,
    //   "message": "Document retrieved successfully.",
    //   "data": {
    //     "doc_id": 1,
    //     "doc_code": "TOR",
    //     "doc_name": "Transcript of Records (TOR)",
    //     "description": "Official transcript of academic records",
    //     "processing_fee": 200.00,
    //     "processing_days": 3,
    //     "rush_fee": 100.00,      ← always fixed at 100
    //     "rush_days": 2           ← always fixed at 1-2 days
    //   }
    // }
    // -------------------------------------------------------------------------
    public function getOne(int $docId): void {

        requireRole(['student', 'alumni', 'staff', 'admin']);

        // Make sure the ID is a positive number
        if ($docId <= 0) {
            $this->respond(400, false, 'Invalid document ID.');
            return;
        }

        try {
            $stmt = $this->db->prepare('
                SELECT
                    doc_id,
                    doc_code,
                    doc_name,
                    description,
                    processing_fee,
                    processing_days
                FROM documents
                WHERE doc_id = ?
            ');
            $stmt->execute([$docId]);
            $document = $stmt->fetch();

            if (!$document) {
                $this->respond(404, false, 'Document not found.');
                return;
            }

            // Cast fee to float and add rush fee info
            // Rush fee is always fixed at ₱100, rush processing always 1-2 days
            $document['processing_fee'] = (float) $document['processing_fee'];
            $document['rush_fee']       = 100.00;
            $document['rush_days']      = 2;

            $this->respond(200, true, 'Document retrieved successfully.', $document);

        } catch (Exception $e) {
            $this->respond(500, false, 'Failed to retrieve document: ' . $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------
    // HELPER: RESPOND
    // Sends a consistent JSON response and stops execution.
    // Same shape as AuthController so every endpoint behaves the same way.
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