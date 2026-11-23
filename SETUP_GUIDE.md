# Joineazy — Local Setup & Execution Guide

This guide provides step-by-step instructions to get the **Joineazy Student, Group & Assignment Management System** up and running on your local machine.

---

## 📋 System Prerequisites

Before starting, ensure you have the following installed:

| Tool | Minimum Version | Required For |
| :--- | :--- | :--- |
| **Git** | Any modern version | Cloning the repository |
| **Docker Desktop** | 20.10+ (with Compose v2) | **Recommended:** One-command setup |
| **Node.js** *(Optional if using Docker)* | v18.0.0+ (LTS) | Running backend & frontend natively |
| **npm** *(Optional if using Docker)* | v9.0.0+ | Dependency management |
| **PostgreSQL** *(Optional if using Docker)* | v14+ | Standalone database |

---

## 🚀 Method 1: Docker Compose (Recommended — Zero Configuration)

This is the fastest and most reliable way to evaluate the project. Docker spins up PostgreSQL 16, the Express backend, and the Vite React frontend in isolated, connected containers with automatic database initialization.

### Step 1: Clone the Repository
```bash
git clone https://github.com/VivekRai04/joineazy-portal.git
cd joineazy-portal
```

### Step 2: Start Containers
```bash
docker compose up --build
```
> **Tip:** Add `-d` to run in detached (background) mode: `docker compose up --build -d`

### Step 3: Access the Application
Once the terminal displays `Joineazy Hardened Backend API listening on port 5000`:

- 🌐 **Frontend Web App:** [http://localhost:5173](http://localhost:5173)
- 📡 **Backend Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)
- 🗄️ **PostgreSQL Database:** `localhost:5432` (DB: `joineazy_db`)

### Step 4: Stop Containers
When finished testing:
```bash
docker compose down
```
*(To completely reset the database volume, run `docker compose down -v`)*

---

## 🛠️ Method 2: Manual Local Setup (Without Full Docker)

If you prefer running Node.js and Vite natively on your host machine:

### Step 1: Start PostgreSQL

#### Option 2A: Use Docker just for the database (easiest):
```bash
docker compose up db -d
```

#### Option 2B: Using a locally installed PostgreSQL:
1. Create a database named `joineazy_db`:
   ```sql
   CREATE DATABASE joineazy_db;
   CREATE USER joineazy_user WITH ENCRYPTED PASSWORD 'joineazy_password';
   GRANT ALL PRIVILEGES ON DATABASE joineazy_db TO joineazy_user;
   ```
2. Initialize schema and seed data:
   ```bash
   psql -U joineazy_user -d joineazy_db -f backend/src/db/schema.sql
   psql -U joineazy_user -d joineazy_db -f backend/src/db/seed.sql
   ```

---

### Step 2: Configure & Start the Backend

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify environment variables in `backend/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL=postgres://joineazy_user:joineazy_password@localhost:5432/joineazy_db
   PGHOST=localhost
   PGPORT=5432
   PGUSER=joineazy_user
   PGPASSWORD=joineazy_password
   PGDATABASE=joineazy_db
   JWT_SECRET=joineazy_super_secret_jwt_key_2026
   CLIENT_URL=http://localhost:5173
   ```
4. Build & start the backend server:
   ```bash
   npm run build
   npm run dev
   ```
   *The backend will be running at [http://localhost:5000](http://localhost:5000).*

---

### Step 3: Configure & Start the Frontend

1. Open a new terminal and navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Authorized Testing Credentials

The system is pre-seeded with authorized accounts:

| Role | Name | Email | Password | Starting State |
| :--- | :--- | :--- | :--- | :--- |
| **Admin (Professor)** | Prof. Suhitha Rao Boinapally | `prof.suhitha@joineazy.edu` | `password123` | Can create assignments & register students |
| **Student** | Vivek Rai | `vivek.rai@joineazy.edu` | `password123` | Unassigned (ready to form or join a group) |

---

## 🧪 Feature Walkthrough & Verification Guide

To test the complete end-to-end academic workflow:

### Flow 1: Professor (Admin) Experience
1. Open [http://localhost:5173](http://localhost:5173) and sign in as:
   - **Email:** `prof.suhitha@joineazy.edu`
   - **Password:** `password123`
2. **Create an Assignment:**
   - Under the **Assignments** tab, click **"Add Assignment"**.
   - Enter a title, instructions, due date, and your OneDrive submission link.
   - Click **"Publish Assignment"**.
3. **Register a New Student:**
   - Under the **Student Directory** tab, click **"Register New Student"**.
   - Fill in student details (e.g., Name: `Aditi Sharma`, Email: `aditi@joineazy.edu`, ID: `STU-2026-002`).
4. **Monitor Deliverables:**
   - Review the **Submission Tracking Matrix** to see group submission statuses in real time (*Submitted*, *Pending*, *Overdue*).
5. Click **"Sign Out"** in the top-right header.

---

### Flow 2: Student Experience
1. Sign in as:
   - **Email:** `vivek.rai@joineazy.edu`
   - **Password:** `password123`
2. **Form a Project Group:**
   - Click **"Create Group Now"** or **"Form a Group"**.
   - Name your team (e.g. `CodeCraft Innovators`).
   - Vivek Rai automatically becomes the group **Leader**.
3. **Invite Group Members:**
   - Click **"Add Member"** on your group card.
   - Type the Student ID (e.g. `STU-2026-002`) or email of an enrolled student.
4. **Two-Step Deliverable Verification:**
   - In the **Course Assignments** section, click **"Open OneDrive Folder"** to inspect deliverables.
   - Click **"Confirm Submission"** on the assignment card.
   - In the verification modal, check the attestation box: *"Yes, our group has uploaded all required files to OneDrive"*.
   - Add deliverable notes and click **"Confirm & Record Submission"**.
   - Notice the live progress bar immediately updates to reflect the completed deliverable!
5. **Self-Service Profile & Password:**
   - Click **"Edit Name"** or **"Change Password"** on the user profile card at any time.

---

## ❓ Troubleshooting & FAQs

### Port 5432 is already in use
If you have a local PostgreSQL instance running on your machine:
- Stop your local PostgreSQL service (`net stop postgresql-x64-16` on Windows or `sudo service postgresql stop` on Linux/macOS), or
- Change the host port mapping in `docker-compose.yml` to `"5433:5432"` and update `PGPORT=5433` in `backend/.env`.

### Port 5000 or 5173 is already in use
- Check running processes:
  - Windows: `Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess`
  - Linux/Mac: `lsof -i :5000`
- Terminate the conflicting process or change the port in `.env` / `vite.config.ts`.

### How to reset database to initial seed
Run the reset command inside the PostgreSQL container:
```bash
docker exec -i joineazy_postgres psql -U joineazy_user -d joineazy_db -f /docker-entrypoint-initdb.d/01_schema.sql
docker exec -i joineazy_postgres psql -U joineazy_user -d joineazy_db -f /docker-entrypoint-initdb.d/02_seed.sql
```
Or with Docker Compose:
```bash
docker compose down -v && docker compose up --build
```
