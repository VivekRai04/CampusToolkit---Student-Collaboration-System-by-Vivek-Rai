-- Seed Data for Joineazy Student & Assignment System
-- Password for all seed users is 'password123'
-- Hash is bcrypt $2a$10$wO8K7x1oX7r8gKz2fDkO/e7PjRqvOcfq8TzP9m1Q2Y8N0V7g6VvKe (or standard compatible)

INSERT INTO users (id, name, email, password_hash, role, student_id, department)
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Prof. Sharma', 'prof.sharma@joineazy.edu', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'admin', NULL, 'Computer Science & Engineering'),
    ('b0000000-0000-0000-0000-000000000001', 'Vivek Sharma', 'vivek@joineazy.edu', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'student', 'STU-2026-001', 'Computer Science & Engineering'),
    ('b0000000-0000-0000-0000-000000000002', 'Ananya Patel', 'ananya@joineazy.edu', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'student', 'STU-2026-002', 'Information Technology'),
    ('b0000000-0000-0000-0000-000000000003', 'Rohan Verma', 'rohan@joineazy.edu', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'student', 'STU-2026-003', 'Computer Science & Engineering'),
    ('b0000000-0000-0000-0000-000000000004', 'Priya Singh', 'priya@joineazy.edu', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'student', 'STU-2026-004', 'Information Technology')
ON CONFLICT (id) DO NOTHING;

-- Seed Groups
INSERT INTO groups (id, name, created_by, created_at)
VALUES
    ('c0000000-0000-0000-0000-000000000001', 'CodeCraft Innovators', 'b0000000-0000-0000-0000-000000000001', NOW() - INTERVAL '4 days'),
    ('c0000000-0000-0000-0000-000000000002', 'Nexus Dev Squad', 'b0000000-0000-0000-0000-000000000002', NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;

-- Seed Group Members
INSERT INTO group_members (group_id, user_id, role_in_group, joined_at)
VALUES
    ('c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'leader', NOW() - INTERVAL '4 days'),
    ('c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'member', NOW() - INTERVAL '3 days'),
    ('c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 'leader', NOW() - INTERVAL '3 days'),
    ('c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000004', 'member', NOW() - INTERVAL '2 days')
ON CONFLICT (group_id, user_id) DO NOTHING;

-- Seed Assignments
INSERT INTO assignments (id, title, description, due_date, onedrive_url, created_by, assigned_to, created_at)
VALUES
    ('d0000000-0000-0000-0000-000000000001', 'Milestone 1: Scalable Microservices Architecture Plan', 'Design and document high-level cloud architecture diagram, API contracts, and database schema for the campus portal. Upload PDF deliverables to OneDrive.', NOW() + INTERVAL '3 days', 'https://onedrive.live.com/view.aspx?cid=joineazy-demo-folder-1', 'a0000000-0000-0000-0000-000000000001', 'all', NOW() - INTERVAL '5 days'),
    ('d0000000-0000-0000-0000-000000000002', 'Milestone 2: Relational Database Normalization & Query Tuning', 'Submit the BCNF normalization breakdown and query plan analysis report along with indexing recommendations.', NOW() + INTERVAL '7 days', 'https://onedrive.live.com/view.aspx?cid=joineazy-demo-folder-2', 'a0000000-0000-0000-0000-000000000001', 'all', NOW() - INTERVAL '2 days'),
    ('d0000000-0000-0000-0000-000000000003', 'Capstone Sprint: Advanced Authentication & Security Audit', 'Specialized security review and token refresh audit for selected capstone groups.', NOW() + INTERVAL '10 days', 'https://onedrive.live.com/view.aspx?cid=joineazy-demo-folder-3', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', NOW() - INTERVAL '1 days')
ON CONFLICT (id) DO NOTHING;

-- Seed Submission: CodeCraft Innovators submitted Milestone 1 confirmed by Vivek
INSERT INTO submissions (id, assignment_id, group_id, submitted_by, confirmed_at, onedrive_verified, notes)
VALUES
    ('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', NOW() - INTERVAL '1 days', true, 'Full architecture PDF uploaded to shared OneDrive folder.')
ON CONFLICT (assignment_id, group_id) DO NOTHING;
