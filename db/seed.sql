-- DEMO DATA ONLY. Do NOT load into production: every account shares the password 'password123'.
INSERT INTO users (full_name, email, password_hash, role) VALUES
('Dr. Elena Marquez',   'elena.marquez@university.edu',  '$2a$10$9IWjsb868wU2dSKNubdhQ.Z27kMLw2g.xTXuwRjnVUbjGib5UpIgO', 'faculty'),
('Prof. Daniel Okafor', 'daniel.okafor@university.edu',  '$2a$10$9IWjsb868wU2dSKNubdhQ.Z27kMLw2g.xTXuwRjnVUbjGib5UpIgO', 'faculty'),
('Dr. Sofia Reyes',     'sofia.reyes@university.edu',    '$2a$10$9IWjsb868wU2dSKNubdhQ.Z27kMLw2g.xTXuwRjnVUbjGib5UpIgO', 'faculty'),
('Mark Villanueva',     'mark.villanueva@student.edu',   '$2a$10$9IWjsb868wU2dSKNubdhQ.Z27kMLw2g.xTXuwRjnVUbjGib5UpIgO', 'student'),
('Admin User',          'admin@university.edu',          '$2a$10$9IWjsb868wU2dSKNubdhQ.Z27kMLw2g.xTXuwRjnVUbjGib5UpIgO', 'admin');

INSERT INTO faculty_profiles (user_id, department, office_location, bio, consultation_mode) VALUES
(1, 'Computer Science', 'Room 304, Tech Building', 'Specializes in databases and software architecture.', 'In-Person'),
(2, 'Information System', 'Room 212, Science Hall', 'Focuses on networking and cybersecurity.', 'Hybrid'),
(3, 'Information Technology', 'Online / Room 118, IT Center', 'Cloud infrastructure specialist.', 'Online');