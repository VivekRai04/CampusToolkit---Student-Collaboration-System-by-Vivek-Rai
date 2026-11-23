# Authorized System Accounts & Credentials

This document contains the default credentials for accessing the **Joineazy Student, Group & Assignment Management System**.

---

## 🔐 Default Login Credentials

| Role | Name | Email | Student ID / Track | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Admin (Professor)** | Prof. Suhitha Rao Boinapally | `prof.suhitha@joineazy.edu` | Faculty / CSE Dept | `password123` |
| **Student (Unassigned)** | Vivek Rai | `vivek.rai@joineazy.edu` | `STU-2026-001` | `password123` |

---

## 🛡️ Role & Permission Matrix

### 1. Admin (Prof. Suhitha Rao Boinapally)
- **Role:** `admin`
- **Permissions:**
  - Create, publish, update, and delete course assignments.
  - Target assignments to **All Groups** or specific project groups.
  - Set deliverable deadlines and external OneDrive assignment folders.
  - View real-time submission tracking matrix and submission statuses (*Submitted*, *Pending*, *Overdue*).
  - Register new student accounts via the Student Directory.
  - Edit profile display name.

### 2. Student (Vivek Rai)
- **Role:** `student`
- **Permissions:**
  - Form and lead a project group from scratch (e.g. *CodeCraft Innovators*).
  - Invite peers via Student ID or College Email.
  - Dissolve or manage group rosters.
  - Access external OneDrive assignment deliverable folders.
  - Complete the two-step deliverable upload confirmation flow.
  - Self-service password change and display name editing.

---

## 🌐 Application URLs

- **Frontend Web App:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000/api](http://localhost:5000/api)
- **Database (PostgreSQL 16):** `localhost:5432` (`joineazy_db`)
