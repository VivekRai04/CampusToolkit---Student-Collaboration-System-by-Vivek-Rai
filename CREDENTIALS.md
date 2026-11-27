# CampusToolkit — Authorized System Accounts & Credentials

This document contains the default credentials for accessing the **CampusToolkit Student, Group & Assignment Management System** (Task 2 / Round 2 Expansion).

> **Watermark & Author Attribution:** Developed by Vivek Santhosh Rai (M.Sc. IT)

---

## 🔐 Default Login Credentials

| Role | Name | Email | Student ID / Track | Course Role | Password |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Professor / Admin** | Prof. Suhitha Rao Boinapally | `suhitharao.boinapally@gmail.com` *(alias: `prof.suhitha@gmail.com`)* | Faculty / CSE Dept | Course Instructor (CS101, CS102) | `password123` |
| **Student (Group Leader)** | Vivek Rai | `student.vivek@gmail.com` *(alias: `vivek.rai@gmail.com`)* | `STU-2026-001` | **Group Leader** (*CodeCraft Innovators* - CS101) | `password123` |
| **Student (Group Member)** | Ananya Sen | `student.ananya@gmail.com` *(alias: `ananya.sen@gmail.com`)* | `STU-2026-002` | **Group Member** (*CodeCraft Innovators* - CS101) | `password123` |

---

## 🛡️ Role & Permission Matrix (Task 2 Expansion)

### 1. Professor (Prof. Suhitha Rao Boinapally)
- **Role:** `professor` / `admin`
- **Permissions:**
  - **Course Management:** Create courses (`POST /api/courses`), view enrollment numbers, and enroll students (`POST /api/courses/:id/enroll`).
  - **Assignment Management:** Create, publish, and delete course milestones targeted as either **Individual** or **Group** projects with OneDrive folders.
  - **Relational Matrix:** Monitor live submission matrix tracking both individual and group acknowledgments.
  - **Student Directory:** Register new students across active academic cohorts.

### 2. Student & Group Leader (Vivek Rai)
- **Role:** `student` (Designated Leader for *CodeCraft Innovators*)
- **Permissions:**
  - View enrolled courses and course progress bars.
  - **Group Leader Authorization:** Has exclusive authorization to confirm and acknowledge group deliverables on OneDrive (`POST /api/submissions/confirm`).
  - Once confirmed, acknowledgment status (`acknowledged`) propagates instantly to all teammates (green badges).
  - Can submit individual assignments directly.

### 3. Student & Group Member (Ananya Sen)
- **Role:** `student` (Member of *CodeCraft Innovators*)
- **Permissions:**
  - View enrolled courses and course progress.
  - View group assignments and open OneDrive links.
  - **Strict Authorization Guard:** For group assignments, the submission button is disabled with notice: *"Awaiting Group Leader confirmation"*.
  - Any direct API attempt to submit a group assignment returns **HTTP 403 Forbidden**: `"Only the Group Leader can submit or acknowledge group assignments."`
  - Instantly sees green **Acknowledged** badge when Group Leader Vivek Rai confirms the milestone.

---

## 🌐 Application URLs

- **Frontend Web App:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000/api](http://localhost:5000/api)
- **Database (PostgreSQL 16):** `localhost:5432` (`joineazy_db`)
