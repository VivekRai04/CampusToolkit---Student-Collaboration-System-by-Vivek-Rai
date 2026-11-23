# Authorized System Accounts & Credentials

This document contains the default credentials for accessing the **Joineazy Student, Group & Assignment Management System**.

---

## 🔐 Default Login Credentials

| Role | Name | Email | Student ID / Track | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Admin (Professor)** | Prof. Suhitha Rao Boinapally | `prof.suhitha@joineazy.edu` | Faculty / CSE Dept | `password123` |

> [!NOTE]
> Per system specifications, **Prof. Suhitha Rao Boinapally** is the initial administrator account.
> Students are dynamically registered by the professor via the **Student Directory** in the Admin Dashboard, receiving their unique Student ID and temporary password.

---

## 🛡️ Role & Permission Matrix

### Admin (Prof. Suhitha Rao Boinapally)
- **Role:** `admin`
- **Permissions:**
  - Create, publish, update, and delete course assignments.
  - Target assignments to **All Groups** or specific project groups.
  - Set deliverable deadlines and external OneDrive assignment folders.
  - View real-time submission tracking matrix and submission statuses (*Submitted*, *Pending*, *Overdue*).
  - Register new student accounts via the Student Directory.
  - Edit profile display name.

---

## 🌐 Application URLs

- **Frontend Web App:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000/api](http://localhost:5000/api)
- **Database (PostgreSQL 16):** `localhost:5432` (`joineazy_db`)
