# Apollonia Dental Practice — Employee Management Web Application

## Project Overview

This document describes the **time series (chronological) analysis** of the development and the **unique solution and approach** used to achieve the project objectives for the Apollonia Dental Practice employee management web application.

### Context and Scenario

The team at Apollonia Dental Practice is setting the foundations to **digitalize employee management**. The goal is to eventually support:

- Digital records of employees and departments  
- Assignment of patients to medical staff  
- Assignment of projects to staff members  

As a first step, the project focuses on a **basic CRUD web application** that stores and manages **employees** and **departments**, as a foundation for future extensions.

### Project Objectives (from the brief)

1. **Create a database** with employees and departments  
2. **Create a web UI** for employees and departments management  
3. **Perform CRUD operations** (Create, Read, Update, Delete) on the database **via the web UI**  

### Technologies (as specified)

HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, REST API — with delivery **packaged using Docker**.

---

## Time Series Analysis — Development Phases

The work is described as a **time-ordered sequence** of phases and decisions.

### Phase 1 — Backend foundation and database

| Step | Description |
|------|-------------|
| **1.1** | **Database connection** — Centralized MongoDB connection in `src/db/connection.ts` using Mongoose and `dotenv` for `MONGODB_URI`. Single entry point for all persistence. |
| **1.2** | **Schemas** — Mongoose schemas in `src/db/schemas/` for **Employee** and **Department** with business fields plus **audit/traceability**: `createdAt`, `updatedAt`, `deletedAt`, `isActive`. Timestamps enabled; soft delete via `deletedAt` and `isActive`. |
| **1.3** | **Domain and persistence** — For each entity: domain types and `Repository` interface, **outbound** Mongo repository (e.g. `repository.employee.mongo.ts`, `repository.department.mongo.ts`) implementing CRUD with soft-delete awareness (filter `deletedAt: null`, set `deletedAt` and `isActive` on delete). |

### Phase 2 — REST API and business rules

| Step | Description |
|------|-------------|
| **2.1** | **Services** — `EmployeeService` and `DepartmentService` in `src/features/*/domain/` implementing create/update/delete/find, with **referential rule**: an employee’s `department` must reference an **existing, non-deleted department** (validated on create and update). |
| **2.2** | **Controllers and routes** — Express controllers in `src/features/*/inbound/`: validation (e.g. Zod), error handling, and REST mapping. **Employees**: `GET/POST /employees`, `GET/PUT/DELETE /employees/:id`. **Departments**: same pattern under `/departments`. |
| **2.3** | **Feature wiring** — Each feature exposes a router factory (e.g. `createEmployeeRouter()`, `createDepartmentRouter()`) in `src/features/*/index.ts`, composing repository, optional cross-entity repo (e.g. department repo for employee validation), and controller. |
| **2.4** | **Server entry** — `src/app/server.ts`: Express app, JSON middleware, mount of employee and department routers, **static serving of the frontend** from `src/frontend`, and `startServer(port)` that connects to MongoDB then listens. Root `index.ts` loads `dotenv` and calls `startServer`. |

### Phase 3 — Web UI (dashboard)

| Step | Description |
|------|-------------|
| **3.1** | **Shell and navigation** — Single-page dashboard: `index.html` loads CSS and `app/main.js`. Layout: **app-shell** (sidebar + main content). Sidebar and router in `app/core/` and `app/router.js`; navigation by route name (e.g. `employees`, `departments`) without full page reload. |
| **3.2** | **Pages** — **Employees**: list (table), toolbar (search, filters, “Add employee”), row actions. **Departments**: grid of cards, “New department” in header, same action pattern per card. Both pages call the REST API (fetch) and render from JSON. |
| **3.3** | **Reusable components** — In `app/components/`: **Modal** (form create/edit), **ConfirmDialog** (delete confirmation), **RowActions** (per-row or per-card dropdown: Edit / Delete), **Toast** (success/error messages). No use of `prompt()`, `confirm()`, or `alert()`; all interactions go through these UI components. |
| **3.4** | **Styling** — CSS variables and shared components (buttons, inputs, modals, dropdowns, toasts) in `styles/`; feature-specific styles for employee table and department cards. Consistent “crafted” look and behaviour across the dashboard. |

### Phase 4 — Deployment and packaging

| Step | Description |
|------|-------------|
| **4.1** | **Docker** — **Dockerfile**: Bun runtime, copy `package.json` and source, `bun install`, run `index.ts`. **docker-compose.yaml**: two services — **app** (build from repo, port 3000, `MONGODB_URI=mongodb://mongo:27017/apollonia`), **mongo** (official Mongo 7 image, persistent volume). `depends_on` ensures Mongo is available before the app starts. |
| **4.2** | **Environment** — Local development: `.env` (e.g. `MONGODB_URI=mongodb://localhost:27017/apollonia`). Docker: Compose sets `MONGODB_URI` and `PORT` for the app container so no local MongoDB is required when running with Docker. |

---

## Unique Solution and Approach

### 1. Architecture — Feature-oriented and layered

- **Backend**  
  - **DB layer**: `src/db/` — connection and Mongoose schemas (single source of truth for structure and timestamps).  
  - **Feature layer**: each feature under `src/features/<name>/` with:
    - **domain**: entities (types), repository interface, service (business rules).  
    - **outbound**: Mongo implementation of the repository.  
    - **inbound**: HTTP controller (Express router, validation, status codes).  
  - **App layer**: `src/app/server.ts` — composes features and serves the frontend.

- **Frontend**  
  - **Core**: router, sidebar, icons, avatar helpers.  
  - **Components**: modal, confirm dialog, row actions, toast (reusable, no native dialogs).  
  - **Pages**: employees and departments; each page owns API calls and rendering and uses the shared components.

This keeps **employees** and **departments** as separate features with clear boundaries, making it straightforward to add patients or projects later.

### 2. Data model and behaviour

- **Rich schemas** — Beyond “just” CRUD, documents include:
  - **createdAt / updatedAt** (Mongoose `timestamps: true`) for auditing.  
  - **deletedAt** and **isActive** for **soft delete**: “deleted” records stay in the DB but are excluded from lists and lookups (`deletedAt: null`), so history is preserved and restore is possible later.

- **Referential integrity (employees ↔ departments)**  
  - Employee’s `department` field stores the **department id**.  
  - On create/update employee, the service checks that the given department exists and is not soft-deleted; otherwise it returns a clear error.  
  - This keeps data consistent without (for now) using MongoDB refs or joins.

### 3. API design

- **REST** — Resources and methods align with the objectives:
  - **Employees**: `GET /employees`, `POST /employees`, `GET /employees/:id`, `PUT /employees/:id`, `DELETE /employees/:id`.  
  - **Departments**: same pattern under `/departments`.  
- **Validation** — Request bodies validated (e.g. Zod) in controllers; 400 for validation errors, 404 for missing resource, 500 for server errors.  
- **Idempotent delete** — DELETE is soft delete; repeated delete of the same id still returns success once the record is already marked deleted.

### 4. User experience (no native dialogs)

- **Modals** — Create and edit use a single **Modal** component with form body and footer (Cancel / Submit). Same pattern for employees and departments.  
- **Delete** — **ConfirmDialog** with title, message, Cancel and Delete (danger style); confirmation is explicit and consistent.  
- **Row/card actions** — Each row (employees) or card (departments) has a **dropdown** (Edit / Delete); no `prompt()` or `confirm()`.  
- **Feedback** — **Toast** for success and error messages instead of `alert()`, so the flow is less disruptive and more professional.

### 5. Single codebase, two run modes

- **Local** — `bun index` (or `node` with appropriate setup); `.env` with `MONGODB_URI=mongodb://localhost:27017/...` and optional `PORT`. Frontend and API on the same origin (e.g. `http://localhost:3000`).  
- **Docker** — `docker compose up --build`: app and Mongo run in containers; UI and API still on one port (3000); Mongo only needed inside the Docker network, so no local MongoDB install is required for running the full stack.

---

## Mapping to Project Objectives

| Objective | How it is achieved |
|-----------|--------------------|
| **Create a database with employees and departments** | MongoDB used via Mongoose; `src/db/schemas/employee.ts` and `src/db/schemas/department.ts` define the collections. Connection in `src/db/connection.ts`; collections created on first use. Docker Compose provides the Mongo instance and persistent volume. |
| **Create a web UI for employees and departments management** | Single-page dashboard in `src/frontend/`: `index.html`, router, sidebar, and two main views — Employees (table + toolbar) and Departments (card grid). Styling and components give a consistent, “crafted” UI. |
| **Perform CRUD via the web UI** | All operations go through the REST API. The UI uses fetch to call the API; modals and forms for Create/Edit; confirm dialog for Delete; list/grid for Read. Reusable components (modal, confirm, row actions, toast) ensure a uniform experience and avoid native browser dialogs. |
| **Share outcome packaged with Docker** | Dockerfile and docker-compose.yaml at project root; `docker compose up --build` runs the app and MongoDB; the web UI and API are available at `http://localhost:3000`. |

---

## Summary

The project is built as a **feature-based backend** (employees and departments) with **MongoDB + Mongoose**, **soft delete and timestamps**, and **employee–department validation**. The **frontend** is a **single-page dashboard** with a **component-based UI** (modal, confirm dialog, row actions, toasts) and **no use of `prompt`/`confirm`/`alert`**. **Docker** packages the app and MongoDB for one-command run. This meets the stated objectives and provides a clear, extensible base for future features (patients, projects) at Apollonia Dental Practice.
