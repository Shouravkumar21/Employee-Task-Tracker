# Employee Task Tracker

A full-stack application for task assignment and status tracking. Built with Node.js/Express, React, and MySQL.

For convenience, a remote MySQL database is pre-configured in the `backend/.env` file. You can run the application directly without setting up local database infrastructure.

---

## Quick Start

### 1. Backend Server
```bash
cd backend
npm install
npm run dev
```
The backend API will start on `http://localhost:5000`.

*(Optional: To seed a local MySQL instance instead, update the `.env` file credentials and execute `npm run db:seed`)*

### 2. Frontend Client
```bash
cd frontend
npm install
npm run dev
```
The frontend will be served on `http://localhost:5173`.

---

## Pre-seeded Credentials

### Administrator
*   **Email:** `admin@tracker.com`
*   **Password:** `admin123`

### Employee
*   **Email:** `shourav@tracker.com`
*   **Password:** `employee123`

---

## Technical Highlights
* **Layered Architecture**: Organized cleanly into routes, controllers, middleware, and config database abstraction layers.
* **Security & Access Control**: Implemented secure stateless authentication using JWT and cryptographically secure password hashing via bcrypt. Role-based access control (RBAC) middleware secures sensitive administrative routes.
* **Optimized Data Retrieval**: Relational schema design with indexing on search keys and foreign key constraints. Incorporates SQL JOINs for merging assignee metadata on the fly.
* **Custom Responsive UI**: Formulated a beautiful responsive UI styling system using custom glassmorphism parameters and Outfit typography without relying on template frameworks. Includes visual KPI metrics tracking, status tabs, and instant keyword searching.
* **Container Deployment**: Includes Docker configurations (`Dockerfile` and `docker-compose.yml`) for seamless deployment.
* **API Test Coverage**: Complete Postman collection provided in the root folder for verification.
