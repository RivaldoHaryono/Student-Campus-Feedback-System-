CREATE DATABASE IF NOT EXISTS scfs_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE scfs_db;

CREATE TABLE IF NOT EXISTS admins (
  Username VARCHAR(50) NOT NULL,
  Password VARCHAR(255) NOT NULL,
  Name VARCHAR(100) NOT NULL,
  PRIMARY KEY (Username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS students (
  StudentID VARCHAR(10) NOT NULL,
  Name VARCHAR(100) NOT NULL,
  Email VARCHAR(100) NOT NULL,
  Username VARCHAR(50) NOT NULL,
  Password VARCHAR(255) NOT NULL,
  PRIMARY KEY (StudentID),
  UNIQUE KEY uq_students_username (Username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  CategoryID VARCHAR(10) NOT NULL,
  Name VARCHAR(100) NOT NULL,
  PRIMARY KEY (CategoryID),
  UNIQUE KEY uq_categories_name (Name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS feedback (
  FeedbackID VARCHAR(10) NOT NULL,
  StudentID VARCHAR(10) NOT NULL,
  CategoryID VARCHAR(10) NOT NULL,
  Title VARCHAR(100) NOT NULL,
  Description TEXT NOT NULL,
  `File` VARCHAR(255) NOT NULL DEFAULT '',
  Status VARCHAR(30) NOT NULL DEFAULT 'Submitted',
  `Date` DATE NOT NULL,
  PRIMARY KEY (FeedbackID),
  KEY idx_feedback_student_date (StudentID, `Date`),
  KEY idx_feedback_category (CategoryID),
  CONSTRAINT fk_feedback_student
    FOREIGN KEY (StudentID) REFERENCES students (StudentID)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_feedback_category
    FOREIGN KEY (CategoryID) REFERENCES categories (CategoryID)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS replies (
  ReplyID VARCHAR(10) NOT NULL,
  FeedbackID VARCHAR(10) NOT NULL,
  ReplyText TEXT NOT NULL,
  `Date` DATE NOT NULL,
  PRIMARY KEY (ReplyID),
  KEY idx_replies_feedback_date (FeedbackID, `Date`),
  CONSTRAINT fk_replies_feedback
    FOREIGN KEY (FeedbackID) REFERENCES feedback (FeedbackID)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO admins (Username, Password, Name)
VALUES (
  'admin',
  '$2y$10$ub3ZSnCF9i67UZnGx7wS0OUZXRlNmkcYet45wBiqbVj/ELHiNGXOK',
  'Administrator'
);

INSERT IGNORE INTO categories (CategoryID, Name) VALUES
  ('C001', 'Facilities'),
  ('C002', 'Academic'),
  ('C003', 'Administration');
