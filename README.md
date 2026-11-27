# CampusToolkit — Student Collaboration & Course Management System

> **Developed by Vivek Santhosh Rai (M.Sc. IT)**

A production-hardened, role-based academic portal upgraded for **Round 2 / Task 2**. It introduces a **Courses abstraction layer** connecting Students, Professors, Assignments, and Groups, and enforces strict **Group Leader Authorization** for project milestone acknowledgments, complete with responsive course grid portals and smooth UI feedback.

> 📖 **Quick Links:**
> - [Local Setup & Execution Guide (SETUP_GUIDE.md)](./SETUP_GUIDE.md) — Comprehensive Docker & native setup instructions
> - [Authorized Credentials (CREDENTIALS.md)](./CREDENTIALS.md) — Pre-seeded Professor & Student accounts for testing

---

## 1. Overview of Implementation (Task 2 Expansion)

### Core Objectives & Upgrades
1. **Courses Entity Layer:**
   - Connects Students, Professors, Assignments, and Groups in a structured relational model.
   - Professors can create courses (e.g. `CS101`, `CS102`), view enrollment counts, and enroll students.
   - Students view responsive course grid cards (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) with live progress bars; clicking a course opens its dedicated assignment portal.
2. **Strict Group Leader Authorization:**
   - For `group` assignments, only the designated **Group Leader** (`group.leader_id == user.id`) can confirm and acknowledge deliverables on OneDrive.
   - Non-leaders who attempt submission receive a clear **HTTP 403 Forbidden** response: `"Only the Group Leader can submit or acknowledge group assignments."`
   - In the frontend UI, non-leaders see a disabled button with notice: *"Awaiting Group Leader confirmation"*.
   - When the Group Leader acknowledges submission, the status propagates instantly across all group members as **Acknowledged** with green badges.
3. **Individual vs. Group Assignment Types:**
   - Milestone assignments are explicitly flagged as `individual` or `group`.
   - Individual assignments can be submitted directly by enrolled students.
4. **Enhanced UI/UX & Feedback:**
   - Responsive CSS Grid cards for courses with analytics badges (Total Enrolled, Submitted Count, Pending Count).
   - Animated progress bars (`<progress>`) displaying completion percentages per course.
   - Dynamic status pills: `Pending` (amber), `Submitted` (blue), `Acknowledged` (green).
   - Framer Motion checkmark animations upon successful submission confirmation.

---

## 2. Relational Database Schema & ER Diagram

### Database Architecture (`backend/src/db/schema.sql`)

```mermaid
erDiagram
    USERS ||--o{ COURSES : "teaches (professor_id)"
    USERS ||--o{ COURSE_ENROLLMENTS : "enrolled in (student_id)"
    COURSES ||--o{ COURSE_ENROLLMENTS : "has students (course_id)"
    COURSES ||--o{ GROUPS : "scoped to (course_id)"
    USERS ||--o{ GROUPS : "leads (leader_id)"
    GROUPS ||--o{ GROUP_MEMBERS : "contains (group_id)"
    USERS ||--o{ GROUP_MEMBERS : "member of (student_id)"
    COURSES ||--o{ ASSIGNMENTS : "contains (course_id)"
    USERS ||--o{ ASSIGNMENTS : "created by (created_by)"
    ASSIGNMENTS ||--o{ SUBMISSIONS : "recorded for (assignment_id)"
    USERS ||--o{ SUBMISSIONS : "submitted by (student_id)"
    GROUPS ||--o{ SUBMISSIONS : "submitted for (group_id)"

    USERS {
        uuid id PK
        string name
        string email UK
        string password_hash
        string role "student | professor | admin"
        string student_id
        timestamp created_at
    }

    COURSES {
        uuid id PK
        string code UK "e.g. CS101"
        string title
        text description
        uuid professor_id FK
        timestamp created_at
    }

    COURSE_ENROLLMENTS {
        uuid id PK
        uuid course_id FK
        uuid student_id FK
        timestamp enrolled_at
    }

    GROUPS {
        uuid id PK
        string name
        uuid course_id FK
        uuid leader_id FK
        timestamp created_at
    }

    GROUP_MEMBERS {
        uuid id PK
        uuid group_id FK
        uuid student_id FK
        timestamp joined_at
    }

    ASSIGNMENTS {
        uuid id PK
        uuid course_id FK
        string title
        text description
        timestamp due_date
        string submission_type "individual | group"
        text onedrive_url
        uuid created_by FK
        timestamp created_at
    }

    SUBMISSIONS {
        uuid id PK
        uuid assignment_id FK
        uuid student_id FK
        uuid group_id FK
        string status "pending | submitted | acknowledged"
        timestamp confirmed_at
        text notes
    }
```

---

## 3. API Endpoint Details

### 1. Courses (`/api/courses`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Authenticated | Students retrieve enrolled courses with completion stats; Professors retrieve courses with enrollment and task counts. |
| `GET` | `/api/courses/:id` | Authenticated | Retrieve course details and enrolled student list. |
| `POST` | `/api/courses` | Professor / Admin | Create a new course cohort (`code`, `title`, `description`). |
| `POST` | `/api/courses/:id/enroll` | Professor / Admin | Enroll a student by Student ID or College Email. |
| `DELETE` | `/api/courses/:id` | Professor / Admin | Delete a course cohort and cascade delete associated records. |

### 2. Assignments (`/api/assignments`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/assignments` | Authenticated | List assignments; optionally filter by `?courseId=` or `?status=`. |
| `POST` | `/api/assignments` | Professor / Admin | Publish a new assignment (`courseId`, `title`, `description`, `dueDate`, `submissionType`, `oneDriveUrl`). |
| `DELETE` | `/api/assignments/:id` | Professor / Admin | Delete an assignment milestone. |

### 3. Groups (`/api/groups`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/groups` | Authenticated | List all active student project teams with designated leaders. |
| `POST` | `/api/groups` | Student | Create a new project group (creator automatically becomes `leader`). |
| `POST` | `/api/groups/:id/members` | Student | Invite peers to team via Student ID or College Email. |
| `DELETE` | `/api/groups/:id` | Group Leader / Admin | Dissolve team and reset member allocations. |

### 4. Submissions & Leader Enforcement (`/api/submissions`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/submissions` | Authenticated | List verified submissions. |
| `POST` | `/api/submissions/confirm` | Student | Confirm submission. For `group` assignments, strictly verifies `req.user.id == group.leader_id`. Non-leaders receive **HTTP 403 Forbidden**. Propagates `acknowledged` status to all group members. |

---

## 4. Pre-Configured Test Accounts

| Role | Name | Email | Password | Details |
| :--- | :--- | :--- | :--- | :--- |
| **Professor** | Prof. Suhitha Rao Boinapally | `suhitharao.boinapally@gmail.com` *(or `prof.suhitha@gmail.com`)* | `password123` | Instructor for CS101 & CS102 |
| **Student (Leader)** | Vivek Rai | `student.vivek@gmail.com` *(or `vivek.rai@gmail.com`)* | `password123` | Leader of *CodeCraft Innovators* (CS101) |
| **Student (Member)** | Ananya Sen | `student.ananya@gmail.com` *(or `ananya.sen@gmail.com`)* | `password123` | Member of *CodeCraft Innovators* (tests 403 guard) |

### Verification Walkthrough:
1. **Login as Ananya Sen** (`student.ananya@gmail.com`):
   - Notice the CS101 group assignment button is disabled with message: *"Awaiting Group Leader confirmation"*.
   - Direct API calls reject with HTTP 403: `"Only the Group Leader can submit or acknowledge group assignments."`
2. **Login as Vivek Rai** (`student.vivek@gmail.com`):
   - Notice Vivek has the **Leader: Vivek Rai (You)** badge and an active **"Confirm & Acknowledge Submission"** button.
   - Click to complete two-step verification. The button updates to green **Acknowledged** with Framer Motion checkmark feedback.
3. **Switch back to Ananya Sen**:
   - The assignment immediately displays the green **Submission Acknowledged** banner and status badge!

---

## 5. Local Setup & Execution

### Option A: Docker Compose (All Services)
```bash
docker compose up --build
```
- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000/api](http://localhost:5000/api)
- **PostgreSQL:** `localhost:5432`

### Option B: Native Development Setup
1. **Database:** Start PostgreSQL and apply schema:
   ```bash
   psql -U joineazy_user -d joineazy_db -f backend/src/db/schema.sql
   psql -U joineazy_user -d joineazy_db -f backend/src/db/seed.sql
   ```
2. **Backend:**
   ```bash
   cd backend
   npm install
   npm run build
   npm run dev
   ```
3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. **Automated Verification Script:**
   ```bash
   node test_task2.js
   ```

---

## 6. Architecture & Deployment Decisions

- **Author & Copyright Attribution:** Developed by Vivek Santhosh Rai (M.Sc. IT).
- **Relational Integrity:** Foreign keys with `ON DELETE CASCADE` ensure clean cascading deletions when a course or group is removed.
- **Group Leader Propagations:** Submissions for group assignments store both `assignment_id` and `group_id`. Queries join on `group_id` so that an acknowledgment recorded by the leader immediately reflects for every member of the group without redundant records.
- **Zero-Storage Architecture:** Using external OneDrive folders protects the application from binary upload overhead while providing an institutional audit trail with two-step verifications.
- **Frontend Design System:** Strict token conformance via CSS custom properties in `index.css` and Tailwind classes without hardcoded inline color values.
