-- =============================================================================
-- Smart Library Management System Sample & Seed Data
-- =============================================================================

USE smart_library_db;

-- -----------------------------------------------------------------------------
-- 1. LIBRARY SETTINGS (Default Policies)
-- -----------------------------------------------------------------------------
INSERT INTO library_settings (setting_key, setting_value, description) VALUES
('borrow_period_days', '14', 'Default loan period in days'),
('fine_per_day', '5.00', 'Fine charged per overdue day in INR'),
('max_books_per_student', '3', 'Maximum concurrent books a student can borrow'),
('max_renewals', '1', 'Maximum number of times a book loan can be renewed'),
('reservation_hold_hours', '48', 'Hours an allocated reserved book is held before expiry'),
('library_name', 'Smart Central Academic Library', 'Name of the academic institution library'),
('contact_email', 'library@institution.edu', 'Contact email for alerts and receipts');

-- -----------------------------------------------------------------------------
-- 2. USERS (Admin, Librarian, Students)
-- Passwords below are hashed for:
--   admin@library.com -> Admin@123
--   librarian@library.com -> Librarian@123
--   student1@college.edu -> Student@123
--   student2@college.edu -> Student@123
-- Werkzeug pbkdf2:sha256 hashes:
-- -----------------------------------------------------------------------------
INSERT INTO users (user_id, email, password_hash, role, is_active) VALUES
(1, 'admin@library.com', 'scrypt:32768:8:1$hB8qF1yW8oE1b7fL$135d51820612c62c3e1f7cbf5aeb9698df6ae4b49cbaf35a26a45ef757ad15d5c0b7fb5f78ee9ba840d046c82ef9ff8ad7b827797b5e43c5b8b60fa2d039750b', 'admin', TRUE),
(2, 'librarian@library.com', 'scrypt:32768:8:1$u7xK3l9Qm2W4r1Pt$d83a152345098bfe15886ac8786411d95e0c679a9ee2ebcf3e680a6b57917ec9c7fb5566374f4b94f068593a8d6fbbbe389921473fa5334237996c56db364531', 'librarian', TRUE),
(3, 'student1@college.edu', 'scrypt:32768:8:1$k1Lm9Pq4Rt7W2s8V$7b42d76587c65324545bcbebf1641031d2ba4025d5d8f6d628eb197cbe9c049d5bf1c296ef1a84f47ef5a0dbd5ad6bc92659e51b1f61ca2095fa339fa8a1bf58', 'student', TRUE),
(4, 'student2@college.edu', 'scrypt:32768:8:1$k1Lm9Pq4Rt7W2s8V$7b42d76587c65324545bcbebf1641031d2ba4025d5d8f6d628eb197cbe9c049d5bf1c296ef1a84f47ef5a0dbd5ad6bc92659e51b1f61ca2095fa339fa8a1bf58', 'student', TRUE);

-- -----------------------------------------------------------------------------
-- 3. PROFILES: LIBRARIAN & STUDENTS
-- -----------------------------------------------------------------------------
INSERT INTO librarians (librarian_id, user_id, employee_id, full_name, phone) VALUES
(1, 2, 'LIB-2026-001', 'Ms. Sarah Jenkins', '+91 9876543210');

INSERT INTO students (student_id, user_id, register_number, student_name, department, course, year_of_study, phone, address, max_borrow_limit) VALUES
(1, 3, 'STU2026001', 'Rajaraman K.', 'Computer Science & Engineering', 'B.E. CSE', 3, '+91 9123456780', 'Campus Hostel Block B, Room 204', 3),
(2, 4, 'STU2026002', 'Aarav Sharma', 'Information Technology', 'B.Tech IT', 3, '+91 9123456781', 'Greenfields Residency, Apt 4B', 3);

-- -----------------------------------------------------------------------------
-- 4. CATEGORIES
-- -----------------------------------------------------------------------------
INSERT INTO categories (category_id, name, description) VALUES
(1, 'Computer Science', 'Core CS, Data Structures, Algorithms and Programming'),
(2, 'Artificial Intelligence & ML', 'Machine Learning, Deep Learning, NLP, and AI Systems'),
(3, 'Data Science & Big Data', 'Data Analytics, Business Intelligence, Spark, and Visualization'),
(4, 'Cyber Security & Cryptography', 'Information Security, Ethical Hacking, Network Defense, and Cryptography'),
(5, 'Cloud Computing & DevOps', 'AWS, Azure, Docker, Kubernetes, CI/CD, and Distributed Systems'),
(6, 'Web & Mobile Development', 'Full-Stack Development, React, Node, Android, iOS, and API Design'),
(7, 'Database Systems', 'Relational Databases, SQL, NoSQL, NewSQL, and High-Performance Storage'),
(8, 'Computer Networks & IoT', 'Networking Protocols, Internet of Things, Embedded Systems, and Wireless'),
(9, 'Software Engineering', 'Design Patterns, Clean Architecture, Agile, and System Design'),
(10, 'Electronics & Hardware', 'Circuit Theory, Digital Electronics, VLSI, Microprocessors, and Embedded Systems'),
(11, 'Mechanical Engineering', 'Thermodynamics, Fluid Mechanics, Robotics, CAD/CAM, and Manufacturing'),
(12, 'Civil Engineering', 'Structural Analysis, Construction Management, Surveying, and Materials'),
(13, 'Mathematics & Statistics', 'Linear Algebra, Calculus, Discrete Mathematics, Probability, and Statistics'),
(14, 'Physics & Applied Sciences', 'Quantum Mechanics, Optics, Classical Mechanics, and Materials Science'),
(15, 'Business & Management', 'Project Management, Financial Accounting, Operations, and Marketing'),
(16, 'Competitive Exams & Career', 'GATE, GRE, Aptitude, Soft Skills, and Career Development')
ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description);

-- -----------------------------------------------------------------------------
-- 5. AUTHORS
-- -----------------------------------------------------------------------------
INSERT INTO authors (author_id, name, biography) VALUES
(1, 'Mark Lutz', 'World-renowned Python trainer and author of seminal Python titles for O’Reilly.'),
(2, 'Robert C. Martin', 'Known colloquially as Uncle Bob, software engineer and author of Agile Software Guide and Clean Code.'),
(3, 'Andrew S. Tanenbaum', 'Professor Emeritus of Computer Science and author of widely-used textbooks on operating systems and networks.'),
(4, 'Thomas H. Cormen', 'Co-author of Introduction to Algorithms (CLRS), Professor Emeritus of Computer Science at Dartmouth College.'),
(5, 'Martin Fowler', 'Chief Scientist at ThoughtWorks, author of Refactoring and Patterns of Enterprise Application Architecture.');

-- -----------------------------------------------------------------------------
-- 6. PUBLISHERS
-- -----------------------------------------------------------------------------
INSERT INTO publishers (publisher_id, name, address, contact_email) VALUES
(1, 'O''Reilly Media', '1005 Gravenstein Highway North, Sebastopol, CA', 'info@oreilly.com'),
(2, 'Pearson Education', '221 River Street, Hoboken, NJ', 'support@pearson.com'),
(3, 'MIT Press', 'One Broadway, Cambridge, MA', 'press@mit.edu'),
(4, 'Addison-Wesley Professional', '75 Arlington Street, Boston, MA', 'contact@aw.com');

-- -----------------------------------------------------------------------------
-- 7. BOOKS
-- -----------------------------------------------------------------------------
INSERT INTO books (book_id, isbn, title, subtitle, category_id, publisher_id, edition, publication_year, language, description, shelf_location) VALUES
(1, '978-1449355730', 'Learning Python', 'Powerful Object-Oriented Programming', 1, 1, '5th Edition', 2013, 'English', 'A comprehensive in-depth guide to the core Python language syntax, dynamic types, and object-oriented features.', 'Rack CS-01 / Shelf A'),
(2, '978-0132350884', 'Clean Code', 'A Handbook of Agile Software Craftsmanship', 1, 2, '1st Edition', 2008, 'English', 'Even bad code can function. But if code isn’t clean, it can bring a development organization to its knees.', 'Rack CS-01 / Shelf B'),
(3, '978-0136894087', 'Computer Networks', 'A Systems Approach', 3, 2, '6th Edition', 2021, 'English', 'In-depth exploration of networking protocols, LAN/WAN architecture, transport layer protocols, and wireless routing.', 'Rack NET-02 / Shelf A'),
(4, '978-0262046305', 'Introduction to Algorithms', 'The Algorithm Bible (CLRS)', 1, 3, '4th Edition', 2022, 'English', 'Comprehensive and rigorous coverage of modern algorithms, data structures, dynamic programming, and graph theory.', 'Rack CS-02 / Shelf A'),
(5, '978-0134757599', 'Refactoring', 'Improving the Design of Existing Code', 1, 4, '2nd Edition', 2018, 'English', 'Fully updated second edition demonstrating principles of refactoring, code smells, and solid testing practices.', 'Rack CS-01 / Shelf C');

-- -----------------------------------------------------------------------------
-- 8. BOOK_AUTHORS ASSOCIATION
-- -----------------------------------------------------------------------------
INSERT INTO book_authors (book_id, author_id) VALUES
(1, 1), -- Learning Python -> Mark Lutz
(2, 2), -- Clean Code -> Robert C. Martin
(3, 3), -- Computer Networks -> Andrew S. Tanenbaum
(4, 4), -- Introduction to Algorithms -> Thomas H. Cormen
(5, 5); -- Refactoring -> Martin Fowler

-- -----------------------------------------------------------------------------
-- 9. BOOK_COPIES (Physical copies with Accession Numbers)
-- -----------------------------------------------------------------------------
INSERT INTO book_copies (copy_id, book_id, accession_number, status, condition_notes) VALUES
-- Learning Python (3 copies)
(1, 1, 'ACC-PY-001', 'available', 'Good condition'),
(2, 1, 'ACC-PY-002', 'available', 'New copy'),
(3, 1, 'ACC-PY-003', 'available', 'Good condition'),
-- Clean Code (2 copies)
(4, 2, 'ACC-CC-001', 'available', 'Minor wear on spine'),
(5, 2, 'ACC-CC-002', 'available', 'Excellent condition'),
-- Computer Networks (2 copies)
(6, 3, 'ACC-NET-001', 'available', 'Good condition'),
(7, 3, 'ACC-NET-002', 'available', 'Good condition'),
-- Introduction to Algorithms (2 copies)
(8, 4, 'ACC-ALGO-001', 'available', 'New copy'),
(9, 4, 'ACC-ALGO-002', 'available', 'Good condition'),
-- Refactoring (2 copies)
(10, 5, 'ACC-REF-001', 'available', 'Excellent condition'),
(11, 5, 'ACC-REF-002', 'available', 'Good condition');

-- -----------------------------------------------------------------------------
-- 10. INITIAL AUDIT LOG
-- -----------------------------------------------------------------------------
INSERT INTO audit_logs (user_id, action, table_name, record_id, details, ip_address) VALUES
(1, 'DATABASE_INITIALIZATION', 'system', NULL, '{"message": "Database schema and seed records initialized successfully"}', '127.0.0.1');

