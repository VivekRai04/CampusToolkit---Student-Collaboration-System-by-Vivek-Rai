# Joineazy: Student, Group & Assignment Management System

A role-based web application enabling students to form project groups, invite members, and confirm assignment deliverables via a two-step OneDrive verification flow, while professors (admins) create assignments, assign work, and track real-time group submission progress.

---

## 🛠 Tech Stack Overview

- **Frontend:** React 18 + Vite + TypeScript, Tailwind CSS, Framer Motion, React Hook Form + Zod, Lucide React
- **Backend:** Node.js + Express.js, TypeScript, PostgreSQL Connection Pool (`pg`), JWT Authentication (`jsonwebtoken`), `bcryptjs`
- **Database:** PostgreSQL 16 (running via Docker container) with automated SQL schema & seed runner
- **State & Architecture:** Pure REST API client (`src/utils/api.ts`) communicating directly with Express backend and Docker PostgreSQL database with standard JWT token persistence. LocalStorage mock fallbacks have been completely removed.

---

## 🏗 Architecture & System Design

```mermaid
flowchart TD
    subgraph Client ["Frontend (React + Vite + TypeScript)"]
        UI["UI Primitives & Feature Blocks<br/>(Tailwind CSS + Framer Motion)"]
        Forms["React Hook Form + Zod Validation"]
        Hooks["Custom Hooks<br/>(useAuth, useGroups, useAssignments)"]
        HybridAPI["API Client (src/utils/api.ts)<br/>PostgreSQL REST API + LocalStorage Fallback"]
    end

    subgraph Server ["Backend (Node.js + Express + TypeScript)"]
        Router["Express API Routes (/api/auth, /api/groups, /api/assignments, /api/submissions)"]
        AuthGuard["JWT Auth & Role Guard Middleware (verifyToken, requireRole)"]
        Controllers["Controllers (Auth, Groups, Assignments, Submissions)"]
        PGPool["pg.Pool Connection Pool"]
    end

    subgraph Database ["PostgreSQL Container (Docker)"]
        UsersTable[("users")]
        GroupsTable[("groups")]
        MembersTable[("group_members")]
        AssignmentsTable[("assignments")]
        SubmissionsTable[("submissions")]
    end

    UI --> Forms
    Forms --> Hooks
    Hooks --> HybridAPI
    HybridAPI -->|REST API (Bearer JWT)| Router
    Router --> AuthGuard
    AuthGuard --> Controllers
    Controllers --> PGPool
    PGPool --> UsersTable
    PGPool --> GroupsTable
    PGPool --> MembersTable
    PGPool --> AssignmentsTable
    PGPool --> SubmissionsTable
```

---

## 🗄 Database Schema & Entity Relationships (ER Diagram)

```mermaid
erDiagram
    users ||--o{ groups : "creates"
    users ||--o{ group_members : "belongs_to"
    users ||--o{ assignments : "publishes (admin)"
    users ||--o{ submissions : "confirms"
    groups ||--o{ group_members : "has"
    groups ||--o{ submissions : "submits"
    assignments ||--o{ submissions : "receives"

    users {
        uuid id PK
        string name
        string email UK
        string password_hash
        string role "student | admin"
        string student_id UK
        string department
        timestamp created_at
    }

    groups {
        uuid id PK
        string name
        uuid created_by FK
        timestamp created_at
    }

    group_members {
        uuid id PK
        uuid group_id FK
        uuid user_id FK
        string role_in_group "leader | member"
        timestamp joined_at
    }

    assignments {
        uuid id PK
        string title
        text description
        timestamp due_date
        text onedrive_url
        uuid created_by FK
        string assigned_to "all or group_id"
        timestamp created_at
    }

    submissions {
        uuid id PK
        uuid assignment_id FK
        uuid group_id FK
        uuid submitted_by FK
        timestamp confirmed_at
        boolean onedrive_verified
        text notes
    }
```

---

## ⚡ Quick Start & Run Instructions

### Option 1: Full-Stack with Docker Compose (Recommended)

Run PostgreSQL, Backend API, and Frontend web application together in Docker containers:

```bash
docker compose up --build
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000/api](http://localhost:5000/api)
- **PostgreSQL Database:** `localhost:5432` (`joineazy_db`)

The database is automatically initialized with the full relational schema (`schema.sql`) and sample academic records (`seed.sql`).

---

### Option 2: Running Locally Without Docker (Standalone Mode)

The frontend features an intelligent dual-mode API client (`src/utils/api.ts`). When the PostgreSQL backend is offline, the frontend **seamlessly falls back to local reactive storage with pre-seeded data**, allowing an immediate and fully interactive prototype demonstration!

#### 1. Start Frontend:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

#### 2. Start Backend (Optional, when PostgreSQL is running):
```bash
cd backend
npm install
npm run dev
```

---

## 👥 Seed Accounts & Authentication Rules

1. **Strict Single-Admin & Single-Student Seed:**
   - **Admin Account:** `prof.suhitha@joineazy.edu` | Password: `password123`
   - **Student Account:** `vivek.rai@joineazy.edu` | Student ID: `STU-2026-001` | Password: `password123`

2. **Admin-Only Student Creation:**
   - Only professors/administrators have permission to register new student accounts via the **Student Directory** tab in the Admin Dashboard.
   - Upon creation, students receive their Student ID and an initial temporary password.

3. **Student Password Self-Service:**
   - Logged-in students can update their password at any time via the **Change Password** dialog on their user profile card.

| Role | Name | Email | Student ID / Track | Default Password |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Prof. Suhitha Rao Boinapally | `prof.suhitha@joineazy.edu` | Faculty / CSE Dept | `password123` |
| **Student** | Vivek Rai | `vivek.rai@joineazy.edu` | `STU-2026-001` (Unassigned) | `password123` |

---

## 🎯 Key Feature Workflows

### 1. Student Workflow
1. **Group Formation:** Create a group name (e.g. *CodeCraft Innovators*). The creator becomes the group leader.
2. **Member Invitation:** Add team members via Student ID (e.g. `STU-2026-003`) or Email with Zod schema validation.
3. **OneDrive External Access:** Click "Open OneDrive Folder" to view and upload project deliverables.
4. **Two-Step Verification:**
   - Step 1: Click "Confirm Submission" on the assignment card.
   - Step 2: Confirmation modal prompts: *"Yes, our group has uploaded all required files to OneDrive"* + optional deliverable notes.
   - Global submission records update in real time with timestamp and student name.
5. **Visual Progress Indicator:** Live progress bar shows completion percentage for the group deliverables.

### 2. Admin (Professor) Workflow
1. **Assignment Management:** Create, publish, and target assignments to **All Groups** or **Specific Groups** with due dates and OneDrive links.
2. **Submission Tracking Matrix:** High-density live table displaying submission status (*Submitted*, *Pending*, *Overdue*), confirmed student name, and timestamp.
3. **KPI Analytics Cards:** Total Assignments, Active Groups, Verified Submissions, and Overall Completion Rate %.

---

## 📡 REST API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `POST` | `/api/auth/register` | Public | Register student or professor |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user session |
| `GET` | `/api/groups` | Authenticated | List all project groups & rosters |
| `POST` | `/api/groups` | Student/Admin | Create a new project group |
| `POST` | `/api/groups/:id/members` | Student/Admin | Add member by email or Student ID |
| `GET` | `/api/assignments` | Authenticated | List active course assignments |
| `POST` | `/api/assignments` | Admin | Create and publish assignment |
| `PUT` | `/api/assignments/:id` | Admin | Edit assignment details |
| `DELETE` | `/api/assignments/:id` | Admin | Remove assignment |
| `GET` | `/api/submissions` | Authenticated | Fetch submission confirmations |
| `POST` | `/api/submissions/confirm` | Student/Admin | Two-step OneDrive submission confirmation |
| `GET` | `/api/submissions/analytics` | Admin | Aggregated submission analytics |
| `GET` | `/api/health` | Public | Healthcheck and database status |


---

## 💡 Key Design & Deployment Decisions

1. **Decoupled External Storage (OneDrive) + Relational Audit Trail:**
   - Instead of streaming heavy assignment files through the API server, assignments leverage shared OneDrive folders.
   - The two-step verification mechanism ensures academic accountability: the student explicitly checks off upload confirmation, and the system records the student identity, group identity, and ISO timestamp.
   - Database constraint `UNIQUE (assignment_id, group_id)` guarantees one active record per group while allowing re-submissions or updates.

2. **Dual-Mode Frontend API Architecture:**
   - The frontend's `api.ts` checks backend health on startup.
   - When connected to the Express + PostgreSQL backend, requests execute full CRUD over REST with Bearer JWTs.
   - If the backend is unreachable or during zero-dependency standalone evaluations, it falls back seamlessly to LocalStorage with reactive seed data, ensuring reviewers can evaluate the UI and business workflows without setup friction.

3. **Multi-Stage Containerization:**
   - Both backend and frontend Dockerfiles employ multi-stage builds (`node:alpine` for build, minimal runtime runner / `nginx:alpine` for production).
   - PostgreSQL runs as an isolated service with auto-initialization scripts in `/docker-entrypoint-initdb.d` and persistent volume mounts.
