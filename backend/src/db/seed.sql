-- Task 2 Seed Data for CampusToolkit - Student, Group & Assignment Management System
-- Password for all seed users is 'password123'
-- Hash is bcrypt $2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q

-- 1. SEED USERS (1 Professor + 2 Students)
INSERT INTO users (id, name, email, password_hash, role, student_id, department)
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Prof. Suhitha Rao Boinapally', 'suhitharao.boinapally@gmail.com', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'professor', NULL, 'Computer Science & Engineering'),
    ('b0000000-0000-0000-0000-000000000001', 'Vivek Rai', 'student.vivek@gmail.com', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'student', 'STU-2026-001', 'Computer Science & Engineering'),
    ('b0000000-0000-0000-0000-000000000002', 'Ananya Sen', 'student.ananya@gmail.com', '$2a$10$yS9eX5E3c0UZZqU1V1fW1eZ9pU6XJk0bJdJ4X3K9H5w7E6p8m1n0q', 'student', 'STU-2026-002', 'Computer Science & Engineering')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role,
    student_id = EXCLUDED.student_id,
    department = EXCLUDED.department;

-- 2. SEED COURSES
INSERT INTO courses (id, code, title, description, professor_id)
VALUES
    ('c1000000-0000-0000-0000-000000000001', 'CS101', 'Distributed Systems & Cloud Architecture', 'Core engineering principles for scalable consensus, fault tolerance, and multi-tenant cloud architectures.', 'a0000000-0000-0000-0000-000000000001'),
    ('c1000000-0000-0000-0000-000000000002', 'CS102', 'Database Internals & Advanced SQL', 'Deep dive into query execution plans, concurrency control, B-tree indexes, and transaction isolation.', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO UPDATE SET
    code = EXCLUDED.code,
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    professor_id = EXCLUDED.professor_id;

-- 3. SEED COURSE ENROLLMENTS
INSERT INTO course_enrollments (id, course_id, student_id)
VALUES
    ('e1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001'),
    ('e1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002'),
    ('e1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001')
ON CONFLICT (course_id, student_id) DO NOTHING;

-- 4. SEED GROUPS (Course-Specific Group with Leader)
INSERT INTO groups (id, name, course_id, leader_id)
VALUES
    ('d1000000-0000-0000-0000-000000000001', 'CodeCraft Innovators', 'c1000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    course_id = EXCLUDED.course_id,
    leader_id = EXCLUDED.leader_id;

-- 5. SEED GROUP MEMBERS (Vivek Rai = Leader, Ananya Sen = Member)
INSERT INTO group_members (id, group_id, student_id)
VALUES
    ('f1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001'),
    ('f1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002')
ON CONFLICT (group_id, student_id) DO NOTHING;

-- 6. SEED ASSIGNMENTS (Group vs Individual)
INSERT INTO assignments (id, course_id, title, description, due_date, submission_type, onedrive_url, created_by)
VALUES
    ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Milestone 1: Distributed Raft Consensus Engine', 'Implement leader election, log replication, and heartbeat verification in a 3-node cluster. Upload design PDF and demo video to OneDrive.', NOW() + INTERVAL '5 days', 'group', 'https://onedrive.live.com/view.aspx?cid=cs101-raft-milestone', 'a0000000-0000-0000-0000-000000000001'),
    ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'Lab 1: RPC Network Benchmark Analysis', 'Benchmark gRPC latency against REST across simulated packet loss profiles. Submit individual benchmark report.', NOW() + INTERVAL '3 days', 'individual', 'https://onedrive.live.com/view.aspx?cid=cs101-rpc-benchmark', 'a0000000-0000-0000-0000-000000000001'),
    ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000002', 'Milestone 1: B-Tree Index Engine & Storage Layout', 'Design custom page-level buffer pool and B-tree leaf node split algorithms for high concurrent write workloads.', NOW() + INTERVAL '7 days', 'group', 'https://onedrive.live.com/view.aspx?cid=cs102-btree-engine', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO UPDATE SET
    course_id = EXCLUDED.course_id,
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    due_date = EXCLUDED.due_date,
    submission_type = EXCLUDED.submission_type,
    onedrive_url = EXCLUDED.onedrive_url;
