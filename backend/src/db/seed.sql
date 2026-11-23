-- Seed Data for Joineazy Student & Assignment System
-- Single Admin Account: Prof. Suhitha Rao Boinapally
-- Password for seed admin user is 'password123'
-- Hash is bcrypt $2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q

INSERT INTO users (id, name, email, password_hash, role, student_id, department)
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Prof. Suhitha Rao Boinapally', 'prof.suhitha@joineazy.edu', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'admin', NULL, 'Computer Science & Engineering')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role,
    student_id = EXCLUDED.student_id,
    department = EXCLUDED.department;
