-- Create and select the database
CREATE DATABASE uepcredly;
USE uepcredly;


-- ─── USERS ────────────────────────────────────────────────────────────────────
-- Stores all users regardless of role (student, alumni, staff, admin)
CREATE TABLE users (
    user_id       INT          PRIMARY KEY AUTO_INCREMENT,
    first_name    VARCHAR(50)  NOT NULL,
    last_name     VARCHAR(50)  NOT NULL,
    middle_name   VARCHAR(50)  NULL,
    username      VARCHAR(50)  UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,
    role          ENUM('student', 'alumni', 'staff', 'admin') NOT NULL,
    is_verified   BOOLEAN      DEFAULT FALSE,
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


-- ─── STUDENTS ─────────────────────────────────────────────────────────────────
-- Extra info for users with role = 'student'
CREATE TABLE students (
    user_id        INT         PRIMARY KEY,
    student_number VARCHAR(20) UNIQUE NOT NULL,
    course         VARCHAR(100) NOT NULL,
    year_level     ENUM('1st', '2nd', '3rd', '4th', '5th', '6th') NOT NULL,
    valid_id_path  VARCHAR(255) NOT NULL,
    created_at     TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP   DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);


-- ─── ALUMNI ───────────────────────────────────────────────────────────────────
-- Extra info for users with role = 'alumni'
CREATE TABLE alumnis (
    user_id        INT          PRIMARY KEY,
    alumni_number  VARCHAR(20)  UNIQUE NOT NULL,
    course         VARCHAR(100) NOT NULL,
    year_graduated YEAR         NOT NULL,
    valid_id_path  VARCHAR(255) NOT NULL,
    created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);


-- ─── STAFF ────────────────────────────────────────────────────────────────────
-- Extra info for users with role = 'staff'
CREATE TABLE staffs (
    user_id         INT          PRIMARY KEY,
    employee_number VARCHAR(50)  UNIQUE NOT NULL,
    position        VARCHAR(100) NOT NULL,
    valid_id_path   VARCHAR(255) NOT NULL,
    created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);


-- ─── DOCUMENTS ────────────────────────────────────────────────────────────────
-- Defines the types of documents that can be requested.
-- FIX: renamed from 'document' to 'documents' to match foreign key references.
CREATE TABLE documents (
    doc_id         INT           PRIMARY KEY AUTO_INCREMENT,
    doc_code       VARCHAR(20)   UNIQUE NOT NULL, -- Short code e.g. TOR, DIPLOMA
    doc_name       VARCHAR(100)  NOT NULL UNIQUE, -- Full name e.g. Transcript of Records
    description    TEXT,
    processing_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    processing_days TINYINT      NOT NULL DEFAULT 3 COMMENT 'Business days'
);

-- Pre-defined document types matching the frontend DocumentSelectStep
-- Rush fee (+₱100) is handled via the priority column in requests, not here
INSERT INTO documents (doc_code, doc_name, description, processing_fee, processing_days) VALUES
    ('TOR',       'Transcript of Records (TOR)',  'Official transcript of academic records',          200.00, 3),
    ('DIPLOMA',   'Diploma Copy/Replacement',     'Copy or replacement of graduation diploma',        200.00, 3),
    ('GOOD_MORAL','Certificate of Good Moral',    'Certificate of good moral character',              200.00, 3),
    ('ENROLLMENT','Certificate of Enrollment',    'Certificate confirming current enrollment status', 200.00, 3);


-- ─── REQUESTS ─────────────────────────────────────────────────────────────────
-- Each row is one document request submitted by a student or alumni.
-- FIX: quoted 'approved' and 'submitted' in ENUM — unquoted values cause errors.
-- FIX: renamed table references from 'documents' and corrected foreign key.
-- ADD: priority column to track normal vs rush requests.
CREATE TABLE request (
    request_id          INT          PRIMARY KEY AUTO_INCREMENT,
    reference_no        VARCHAR(50)  UNIQUE NOT NULL,
    user_id             INT          NOT NULL,
    doc_id              INT          NOT NULL,
    priority            ENUM('normal', 'rush') NOT NULL DEFAULT 'normal', -- rush adds ₱100
    requirements_path   VARCHAR(255) NOT NULL, -- path to uploaded requirement files
    payment_receipt_path VARCHAR(255) NOT NULL, -- path to GCash receipt screenshot
    status              ENUM('submitted', 'approved', 'rejected', 'for compliance', 'for release', 'released')
                        NOT NULL DEFAULT 'submitted',
    notes               VARCHAR(255),
    created_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    verified_at         TIMESTAMP    NULL,
    verified_by         INT          NULL,

    FOREIGN KEY (user_id)    REFERENCES users(user_id)     ON DELETE CASCADE,
    FOREIGN KEY (doc_id)     REFERENCES documents(doc_id), -- FIX: was 'documents' mismatch
    FOREIGN KEY (verified_by) REFERENCES users(user_id)
);


-- ─── PROCESSING QUEUE ─────────────────────────────────────────────────────────
-- Tracks which staff member is handling each approved request.
-- FIX: changed requests(request_id) → request(request_id) to match table name.
CREATE TABLE processing_queue (
    processing_id    INT       PRIMARY KEY AUTO_INCREMENT,
    request_id       INT       NOT NULL UNIQUE,
    assigned_staff_id INT      NULL, -- NULL means not yet assigned
    started_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at     TIMESTAMP NULL,

    FOREIGN KEY (request_id)        REFERENCES request(request_id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_staff_id) REFERENCES users(user_id)
);


-- ─── VERIFICATION LOGS ────────────────────────────────────────────────────────
-- Audit trail of every status change made on a request.
-- FIX: changed requests(request_id) → request(request_id) to match table name.
-- FIX: quoted 'approved' and 'submitted' in both ENUM columns.
CREATE TABLE verification_logs (
    log_id          INT         PRIMARY KEY AUTO_INCREMENT,
    request_id      INT,
    verified_by     INT,
    verification_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    previous_status ENUM('submitted', 'approved', 'rejected', 'for compliance', 'for release', 'released') NULL,
    new_status      ENUM('submitted', 'approved', 'rejected', 'for compliance', 'for release', 'released') NULL,
    notes           TEXT        NULL,
    ip_address      VARCHAR(45) NULL,
    user_agent      VARCHAR(255) NULL,

    FOREIGN KEY (request_id)  REFERENCES request(request_id),
    FOREIGN KEY (verified_by) REFERENCES users(user_id)
);


-- ─── ISSUED DOCUMENTS ─────────────────────────────────────────────────────────
-- Stores the final released document file and QR code for verification.
CREATE TABLE issued_documents (
    issue_id      INT          PRIMARY KEY AUTO_INCREMENT,
    request_id    INT,
    document_path VARCHAR(255),  -- path to the issued document file
    qr_code_path  VARCHAR(255),  -- path to QR code for document verification
    issued_date   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    expiry_date   DATE,

    FOREIGN KEY (request_id) REFERENCES request(request_id)
);


-- ─── AUDIT LOG ────────────────────────────────────────────────────────────────
-- General audit trail for any INSERT, UPDATE, or DELETE across all tables.
-- old_values and new_values store the row data as JSON for full history.
CREATE TABLE audit_log (
    audit_id   INT         PRIMARY KEY AUTO_INCREMENT,
    ip_address VARCHAR(45),
    table_name VARCHAR(50) NOT NULL,
    record_id  INT         NOT NULL,
    action     ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON        NULL, -- what the row looked like before the change
    new_values JSON        NULL, -- what the row looks like after the change
    updated_by INT         NULL,
    updated_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP
);