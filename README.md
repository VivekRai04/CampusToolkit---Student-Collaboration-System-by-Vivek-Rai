# CampusToolkit---Student-Collaboration-System-by-Vivek-Rai

A production-hardened, role-based academic portal enabling students to form project groups, invite members, and confirm assignment deliverables through a two-step OneDrive verification flow, while professors (administrators) publish course assignments, manage student enrollment, and monitor live submission progress.

> 📖 **Quick Links:**
> - [Local Setup & Execution Guide (SETUP_GUIDE.md)](./SETUP_GUIDE.md) — Comprehensive instructions for Docker & native setup
> - [Authorized Credentials (CREDENTIALS.md)](./CREDENTIALS.md) — Pre-seeded Admin & Student accounts

---

## 1. Overview of Implementation

### Core Objectives & Features
- **Strict Role-Based Access Control (RBAC):**
  - **Admin (Professor):** Creates, edits, targets, and deletes course assignments; manages enrolled students via the Student Directory; monitors live KPI statistics and the group-wise submission matrix.
  - **Student:** Forms collaborative project teams (creator becomes leader), invites peers by Student ID or email, dissolves groups, accesses external OneDrive assignment folders, and completes two-step deliverable confirmations.
- **Academic Verification Workflow:**
  - Instead of routing multi-gigabyte deliverables through the application server, project milestones link directly to designated OneDrive folders.
  - Deliverable verification is enforced via a two-step confirmation modal with audit logging (student identity, group membership, timestamp, and optional submission notes).
- **Security & Hardening:**
  - 100% parameterized PostgreSQL queries (zero SQL injection vulnerabilities).
  - Rate-limited authentication (`express-rate-limit` max 10 attempts/minute on `/api/auth/login`).
  - Strict IDOR prevention via group-membership middleware guards.
  - Helmet security headers and CORS origin whitelisting.
  - Centralized error-handling middleware preventing internal SQL trace leaks.

### Tech Stack
| Tier | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, React Hook Form, Zod, Lucide React |
| **Backend** | Node.js, Express.js, TypeScript, `pg` (PostgreSQL connection pool), `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit` |
| **Database** | PostgreSQL 16 (Dockerized) with relational schemas and automated initialization scripts |
| **Containerization** | Docker, Docker Compose (multi-stage builds with non-root security runner) |

### Initial Seed Accounts
| Role | Name | Email | Student ID / Track | Default Password |
| :--- | :--- | :--- | :--- | :--- |
| **Admin (Professor)** | Prof. Suhitha Rao Boinapally | `prof.suhitha@joineazy.edu` | Faculty / CSE Dept | `password123` |
| **Student** | Vivek Rai | `vivek.rai@joineazy.edu` | `STU-2026-001` (Unassigned) | `password123` |

---

## 2. Setup & Run Instructions

### Option A: Full-Stack Docker Compose (Recommended)

Run PostgreSQL, Backend API, and Frontend application in orchestrated Docker containers:

```bash
docker compose up --build
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173)
- **Backend REST API:** [http://localhost:5000/api](http://localhost:5000/api)
- **PostgreSQL Database:** `localhost:5432` (`joineazy_db`)

The database automatically initializes schema (`01_schema.sql`) and seed data (`02_seed.sql`).

---

### Option B: Local Development Setup

#### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 16 (or running `docker compose up db -d`)

#### 1. Database Configuration
Ensure PostgreSQL is running on port `5432`.
```text
postgresql://joineazy_user:joineazy_password@localhost:5432/joineazy_db
```

#### 2. Backend Setup
```bash
cd backend
npm install
npm run build   # Compiles TypeScript to dist/
npm run dev     # Starts backend with live reload on port 5000
```
*Backend environment variables (`backend/.env`):*
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgres://joineazy_user:joineazy_password@localhost:5432/joineazy_db
JWT_SECRET=joineazy_super_secret_jwt_key_2026
CLIENT_URL=http://localhost:5173
```

#### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev     # Starts Vite development server on port 5173
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 3. Architecture Overview (Frontend + Backend + DB Flow)

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 18 + Vite + TypeScript)"]
        UI["UI Components & Feature Views<br/>(Tailwind CSS + Lucide Icons)"]
        Forms["React Hook Form + Zod Client Validation"]
        Hooks["Custom Reactive Hooks<br/>(useAuth, useGroups, useAssignments)"]
        APIClient["REST API Client (src/utils/api.ts)<br/>Bearer JWT Auth Header"]
    end

    subgraph Security ["Security & Middleware Layer"]
        Helmet["Helmet (CSP, HSTS, Frameguard)"]
        CORS["CORS (Origin Whitelist)"]
        RateLimit["Rate Limiter (10 req/min on Auth)"]
        JWTGuard["verifyToken (JWT Expiry & Secret Validation)"]
        RoleGuard["requireRole('admin' | 'student')"]
        IDORGuard["requireGroupMembership (IDOR Prevention)"]
        Validator["validateBody (Server-side Zod + XSS Sanitizer)"]
    end

    subgraph Server ["Backend (Node.js + Express + TypeScript)"]
        Router["Express API Routers (/api/auth, /groups, /assignments, /submissions)"]
        Controllers["Controllers (Auth, Group, Assignment, Submission)"]
        CentralErrorHandler["Centralized Error Handler (Sanitized Client Errors)"]
        PGPool["PostgreSQL Connection Pool (pg.Pool)"]
    end

    subgraph Database ["Database Layer (PostgreSQL 16)"]
        UsersTable[("users")]
        GroupsTable[("groups")]
        MembersTable[("group_members")]
        AssignmentsTable[("assignments")]
        SubmissionsTable[("submissions")]
    end

    UI --> Forms
    Forms --> Hooks
    Hooks --> APIClient
    APIClient -->|HTTP + Bearer JWT| Helmet
    Helmet --> CORS
    CORS --> RateLimit
    RateLimit --> Router
    Router --> JWTGuard
    JWTGuard --> RoleGuard
    RoleGuard --> IDORGuard
    IDORGuard --> Validator
    Validator --> Controllers
    Controllers --> PGPool
    Controllers -.->|Catches Exceptions| CentralErrorHandler
    PGPool --> UsersTable
    PGPool --> GroupsTable
    PGPool --> MembersTable
    PGPool --> AssignmentsTable
    PGPool --> SubmissionsTable
```

### End-to-End Data Flow
1. **Authentication Flow:** Client posts credentials to `/api/auth/login`. Rate limiter checks IP threshold. Controller verifies password hash with `bcryptjs`. Server returns signed JWT token (`expiresIn: 8h`) and user profile.
2. **Session Persistence:** Client stores JWT in `localStorage` under `joineazy_jwt_token`. The `useAuth` hook automatically restores session via `GET /api/auth/me`.
3. **Data Hydration:** Upon authentication, `useGroups` and `useAssignments` hooks immediately query the backend with Bearer tokens to load real-time database state.
4. **Deliverable Confirmation:** When a student confirms deliverable upload, `POST /api/submissions/confirm` validates group membership to ensure the student belongs to the group, enforces relational uniqueness, and persists timestamped confirmation.

---

## 4. Database Schema & Entity Relationships (ER Diagram)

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
        uuid id PK "DEFAULT uuid_generate_v4()"
        string name "NOT NULL"
        string email UK "NOT NULL, lowercase"
        string password_hash "NOT NULL, bcrypt"
        string role "admin | student"
        string student_id UK "NULL for admins"
        string department "NOT NULL"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    groups {
        uuid id PK "DEFAULT uuid_generate_v4()"
        string name "NOT NULL"
        uuid created_by FK "REFERENCES users(id) ON DELETE CASCADE"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    group_members {
        uuid id PK "DEFAULT uuid_generate_v4()"
        uuid group_id FK "REFERENCES groups(id) ON DELETE CASCADE"
        uuid user_id FK "REFERENCES users(id) ON DELETE CASCADE"
        string role_in_group "leader | member"
        timestamp joined_at "DEFAULT CURRENT_TIMESTAMP"
    }

    assignments {
        uuid id PK "DEFAULT uuid_generate_v4()"
        string title "NOT NULL"
        text description "NOT NULL"
        timestamp due_date "NOT NULL, UTC ISO"
        text onedrive_url "NOT NULL"
        uuid created_by FK "REFERENCES users(id) ON DELETE CASCADE"
        string assigned_to "NOT NULL DEFAULT 'all' or group_id"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    submissions {
        uuid id PK "DEFAULT uuid_generate_v4()"
        uuid assignment_id FK "REFERENCES assignments(id) ON DELETE CASCADE"
        uuid group_id FK "REFERENCES groups(id) ON DELETE CASCADE"
        uuid submitted_by FK "REFERENCES users(id) ON DELETE CASCADE"
        timestamp confirmed_at "DEFAULT CURRENT_TIMESTAMP"
        boolean onedrive_verified "NOT NULL DEFAULT true"
        text notes "Optional submission notes"
    }
```

### Relational Constraints & Integrity
- `CONSTRAINT uq_group_user UNIQUE (group_id, user_id)`: Prevents duplicate membership records within the same group.
- `CONSTRAINT uq_assignment_group UNIQUE (assignment_id, group_id)`: Guarantees exactly one active submission per assignment per group, preventing duplicate submissions while allowing re-verifications.
- `ON DELETE CASCADE`: Deleting an assignment or dissolving a group automatically removes child submissions and membership records, eliminating orphaned relational data.
- **Performance Indices:** Explicit B-Tree indices on foreign keys (`idx_group_members_user`, `idx_group_members_group`, `idx_submissions_group`, `idx_submissions_assignment`).

---

## 5. API Endpoint Details

All protected endpoints require an `Authorization: Bearer <JWT_TOKEN>` header.

| Method | Endpoint | Access Level | Description | Key Request / Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public (Rate-Limited) | Authenticate user & issue JWT | Body: `{ email, password }`<br/>Returns: `{ token, user }` |
| `GET` | `/api/auth/me` | Authenticated | Fetch active user profile from session | Returns: `{ user }` |
| `POST` | `/api/auth/students` | Admin Only | Register new student into system | Body: `{ name, email, studentId, department, password? }` |
| `POST` | `/api/auth/change-password` | Authenticated | Self-service password change | Body: `{ currentPassword, newPassword }` |
| `PUT` | `/api/auth/profile` | Authenticated | Update user display name | Body: `{ name }` |
| `GET` | `/api/auth/available-accounts` | Public | List authorized seed accounts | Returns: `User[]` |
| `GET` | `/api/groups` | Authenticated | List all active student project groups | Returns: `Group[]` with nested `members` |
| `POST` | `/api/groups` | Student / Admin | Create a new project group | Body: `{ name }`<br/>*Enforces single-group policy* |
| `POST` | `/api/groups/:groupId/members` | Student / Admin (IDOR Guard) | Invite member by email or Student ID | Body: `{ studentIdentifier }` |
| `DELETE` | `/api/groups/:groupId` | Group Leader / Admin | Dissolve group and clean up members | Params: `groupId` |
| `GET` | `/api/assignments` | Authenticated | Fetch course milestones | Returns: `Assignment[]` with creator details |
| `POST` | `/api/assignments` | Admin Only | Create and publish assignment | Body: `{ title, description, dueDate, onedriveUrl, assignedTo }` |
| `PUT` | `/api/assignments/:id` | Admin Only | Edit assignment details | Body: Partial assignment fields |
| `DELETE` | `/api/assignments/:id` | Admin Only | Delete assignment and submissions | Params: `id` |
| `GET` | `/api/submissions` | Authenticated | List confirmed submissions | Returns: `Submission[]` |
| `POST` | `/api/submissions/confirm` | Student / Admin | Two-step OneDrive submission confirmation | Body: `{ assignmentId, notes? }` |
| `GET` | `/api/submissions/analytics` | Admin Only | Aggregated KPI statistics | Returns: `{ totalAssignments, activeGroups, verifiedSubmissions, completionRate }` |
| `GET` | `/api/health` | Public | System and PostgreSQL health check | Returns: `{ status: "healthy", database: "connected" }` |

---

## 6. Key Design & Deployment Decisions

1. **Decoupled External Storage (OneDrive) + Relational Audit Trail:**
   - Instead of streaming large student archive files through the Node.js API server, assignments leverage shared OneDrive repository folders.
   - The two-step verification mechanism ensures academic accountability: students explicitly attest to their submission, and the server records the verifying student, group ID, and ISO timestamp.

2. **Zero-Mock Pure PostgreSQL Persistence:**
   - All mock or LocalStorage fallbacks have been completely eliminated.
   - All application state (users, groups, rosters, assignments, submissions) lives in and is verified through PostgreSQL 16.
   - Client persistence is restricted exclusively to the Bearer JWT token in `localStorage` for session retention.

3. **Multi-Stage Containerization with Non-Root Security:**
   - Both backend and frontend Dockerfiles employ multi-stage builds (`node:18-alpine` build runner, minimal production execution container).
   - Backend container runs under non-privileged user `USER node` to prevent container-breakout escalation.
   - PostgreSQL service includes automated schema and seed injection mounts with persistent volume storage (`pgdata`).

4. **Robust Input Sanitization & Date Normalization:**
   - External OneDrive links are validated with strict regex patterns (`http://` or `https://`).
   - Text inputs (group names, assignment descriptions, profile names) are sanitized through XSS-neutralizing filters before database persistence.
   - Deadline inputs from browser `<input type="datetime-local" />` are automatically parsed and normalized to UTC ISO 8601 timestamps on both frontend and backend.
