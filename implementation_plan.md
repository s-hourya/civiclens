# CivicLens — Architecture & 48-Hour Hackathon Execution Plan

> **CivicLens**: *Report it. Understand it. Resolve it.*  
> AI-assisted neighborhood issue reporting system featuring structured vision/text classification, geographic duplicate detection, transparent priority scoring, interactive map visualization, and role-based resolution workflows.

---

## A. System Architecture

```mermaid
graph TD
    subgraph Client ["Frontend (React + Vite + Tailwind)"]
        UI["Citizen / Admin Web UI"]
        LeafletMap["Interactive Leaflet Map"]
        Charts["Recharts Dashboard"]
        State["State / Axios Client"]
    end

    subgraph Server ["Backend (Node.js + Express)"]
        Router["Express API Router"]
        AuthMiddleware["JWT & Role Auth Middleware"]
        ValMiddleware["Zod Input Validation"]
        
        subgraph Controllers ["Controllers & Services"]
            IssueCtrl["Issue Controller"]
            AIService["AI Vision Service (Gemini API)"]
            DupEngine["Duplicate Detection Engine (Haversine + Text)"]
            PriorityEngine["Transparent Priority Engine"]
            AdminCtrl["Admin & Workflow Controller"]
        end
    end

    subgraph Storage ["Database & Storage"]
        Postgres[(PostgreSQL Database)]
        Uploads["Local Uploads / File Storage"]
    end

    UI --> Router
    Router --> AuthMiddleware --> ValMiddleware
    ValMiddleware --> IssueCtrl
    ValMiddleware --> AdminCtrl
    
    IssueCtrl --> AIService
    IssueCtrl --> DupEngine
    IssueCtrl --> PriorityEngine
    
    IssueCtrl --> Postgres
    IssueCtrl --> Uploads
    AdminCtrl --> Postgres
```

### Key Architectural Decisions & Safeguards
1. **Asynchronous Non-Blocking AI Pipeline with Fallback**:
   - Issue creation **must never fail** if AI API times out or throws an error.
   - If AI fails or returns malformed response, `analysis_status` is marked as `'pending'`, allowing manual Admin verification without breaking citizen submission.
2. **Deterministic & Transparent Priority Engine**:
   - AI **does not** set the final priority score directly.
   - Final Priority Score (0–100) is calculated mathematically using weighted variables:
     - **Severity Weight (40%)**: Critical (40), High (30), Medium (20), Low (10)
     - **Nearby Duplicate Count (20%)**: capped ratio based on report density
     - **Location Importance (20%)**: Proximity to public infrastructure/high-traffic zones
     - **Age Factor (20%)**: Time elapsed since reporting without resolution
3. **Geographic & Textual Duplicate Detection**:
   - Uses **Haversine formula** query to find existing issues within a 150-meter radius combined with category matching and Jaccard text similarity.
   - Flags issues as "Potential Duplicate" with reference IDs instead of auto-merging, giving admins human-in-the-loop control.
4. **Role-Based Access Control (RBAC)**:
   - `citizen`: Submit issues, view own issues, view public dashboard & map.
   - `admin`: Change status, assign department/officer, add official remarks, override AI category/severity.

---

## B. Database ER Design

```mermaid
erDiagram
    USERS ||--o{ ISSUES : "submits"
    USERS ||--o{ ISSUE_ASSIGNMENTS : "assigned_to"
    USERS ||--o{ COMMENTS : "authors"
    ISSUES ||--o{ ISSUE_IMAGES : "contains"
    ISSUES ||--o| ISSUE_ANALYSIS : "analyzed_by"
    ISSUES ||--o{ ISSUE_STATUS_HISTORY : "tracks"
    ISSUES ||--o{ ISSUE_ASSIGNMENTS : "assigned_in"
    ISSUES ||--o{ COMMENTS : "has"

    USERS {
        uuid id PK
        string full_name
        string email UK
        string password_hash
        enum role "citizen | admin"
        timestamp created_at
    }

    ISSUES {
        uuid id PK
        uuid user_id FK
        string title
        text description
        enum category "pothole | garbage | streetlight | water_leakage | road_damage | other"
        decimal latitude
        decimal longitude
        string address_text
        enum status "reported | ai_analyzed | verified | in_progress | resolved | rejected"
        enum severity "low | medium | high | critical"
        integer priority_score "0 - 100"
        jsonb priority_breakdown
        boolean is_duplicate_flagged
        uuid parent_issue_id FK "Nullable reference if merged"
        timestamp created_at
        timestamp updated_at
    }

    ISSUE_IMAGES {
        uuid id PK
        uuid issue_id FK
        string image_url
        boolean is_primary
        timestamp created_at
    }

    ISSUE_ANALYSIS {
        uuid id PK
        uuid issue_id FK
        enum analysis_status "success | pending | failed"
        enum ai_category
        enum ai_severity
        float confidence
        text ai_explanation
        jsonb detected_indicators
        timestamp analyzed_at
    }

    ISSUE_STATUS_HISTORY {
        uuid id PK
        uuid issue_id FK
        enum old_status
        enum new_status
        uuid changed_by FK
        text remarks
        timestamp created_at
    }

    ISSUE_ASSIGNMENTS {
        uuid id PK
        uuid issue_id FK
        uuid assigned_to FK "Admin/Officer User ID"
        string department
        timestamp assigned_at
    }

    COMMENTS {
        uuid id PK
        uuid issue_id FK
        uuid user_id FK
        text comment_text
        boolean is_internal
        timestamp created_at
    }
```

---

## C. REST API Specifications

### 1. Authentication Endpoints
- `POST /api/auth/register` — Register citizen account (Validation: Zod schema, Returns: JWT + User object).
- `POST /api/auth/login` — Citizen & Admin Login (Returns JWT).
- `GET /api/auth/me` — Fetch authenticated user profile (Requires: Bearer JWT).

### 2. Citizen Issue Endpoints
- `POST /api/issues` — Submit new issue with image upload (`multipart/form-data`). Triggers AI analysis pipeline, duplicate detection, and initial priority calculation.
- `GET /api/issues/my-reports` — List issues reported by current logged-in citizen.
- `GET /api/issues/:id` — Get comprehensive issue details (including status history, AI analysis breakdown, comments).
- `GET /api/issues/public-map` — Public lightweight issue coordinates, status, and category for map view.

### 3. Admin & Workflow Endpoints (Requires `admin` role)
- `GET /api/admin/issues` — Filtered & paginated issue list (filter by category, severity, status, duplicate flag, date range).
- `PATCH /api/admin/issues/:id/status` — Update issue status (`verified`, `in_progress`, `resolved`, `rejected`) + append to `issue_status_history`.
- `POST /api/admin/issues/:id/assign` — Assign issue to department/officer.
- `PATCH /api/admin/issues/:id/override-ai` — Manually correct AI category/severity if initial analysis was wrong.

### 4. Comments & Analytics Endpoints
- `GET /api/issues/:id/comments` — Fetch issue timeline comments.
- `POST /api/issues/:id/comments` — Post comment (Citizens public, Admin can post internal notes).
- `GET /api/admin/analytics/summary` — Aggregate counts by status, category, resolution metrics, and high-priority queue.

---

## D. Recommended Directory Structure

```
civiclens/
├── client/                     # Frontend (React + Vite + Tailwind CSS)
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/         # Navbar, Footer, LoadingSpinner, Toast, Modal
│   │   │   ├── issue/          # IssueCard, IssueForm, PriorityBadge, StatusTimeline
│   │   │   ├── map/            # LeafletMap, IssueMarker, MapFilters
│   │   │   └── admin/          # AdminTable, AnalyticsCard, StatusModal, OverrideModal
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── hooks/              # useAuth, useGeoLocation, useIssues
│   │   ├── pages/              # Home, Login, Register, SubmitIssue, IssueDetail, CitizenDashboard, AdminDashboard, PublicMap
│   │   ├── services/           # api.js (Axios instance), issueService.js, authService.js
│   │   ├── utils/              # helpers.js, priorityCalculator.js, formatters.js
│   │   ├── App.jsx             # React Router setup
│   │   ├── index.css           # Custom styles & Tailwind directives
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Backend (Node.js + Express + PostgreSQL)
│   ├── src/
│   │   ├── config/             # db.js (pg Pool), env.js
│   │   ├── controllers/        # authController.js, issueController.js, adminController.js, commentController.js
│   │   ├── middleware/         # authMiddleware.js, uploadMiddleware.js (Multer), validateMiddleware.js, errorMiddleware.js
│   │   ├── routes/             # authRoutes.js, issueRoutes.js, adminRoutes.js, commentRoutes.js
│   │   ├── services/           # aiService.js (Gemini), duplicateEngine.js, priorityEngine.js
│   │   ├── validators/         # authValidator.js, issueValidator.js
│   │   ├── utils/              # haversine.js, responseFormatter.js
│   │   └── app.js              # Express app setup & server entry point
│   ├── uploads/                # Local uploaded issue images
│   ├── .env.example
│   └── package.json
│
└── database/                   # PostgreSQL Migration & Seed Scripts
    ├── schema.sql              # Clean DDL script creating all tables, enums, indexes
    └── seed.sql                # Realistic sample data for instant testing
```

---

## E. 48-Hour Hackathon Execution Plan

```mermaid
gantt
    title CivicLens 48-Hour Hackathon Timeline
    dateFormat HH:mm
    axisFormat %H:%M

    section Phase 1 (Hours 0-10)
    DB Schema Setup & PostgreSQL      :a1, 00:00, 3h
    Backend Auth & Express Server     :a2, 03:00, 3h
    Frontend Skeleton & Auth Pages    :a3, 06:00, 4h

    section Phase 2 (Hours 10-22)
    Issue Submission & File Upload    :b1, 10:00, 4h
    Gemini AI Vision Integration      :b2, 14:00, 5h
    Admin Workflow & Status History   :b3, 19:00, 3h

    section Phase 3 (Hours 22-34)
    Geographic Duplicate Engine       :c1, 22:00, 4h
    Transparent Priority Score Engine :c2, 26:00, 4h
    Citizen & Admin Dashboards        :c3, 30:00, 4h

    section Phase 4 (Hours 34-42)
    Leaflet Interactive Map           :d1, 34:00, 4h
    Analytics Dashboard & Charts      :d2, 38:00, 4h

    section Phase 5 (Hours 42-48)
    UI Polish, Glassmorphism & Toasts :e1, 42:00, 3h
    Verification, Pitch & Viva Prep   :e2, 45:00, 3h
```

---

## F. Hackathon Pitch & Demo Flow Script

### 2-Minute Elevator Pitch
> "Judges, millions of civic issues—from deadly potholes to overflowing waste—go unresolved because municipal authorities receive fragmented, unprioritized reports.
> 
> Introducing **CivicLens** (*Report it. Understand it. Resolve it.*). When a citizen uploads a photo and location, our AI instant-classifies the issue, assesses visual severity, flags nearby duplicate reports within 150 meters, and computes a transparent, explainable priority score.
> 
> Authorities get an actionable admin dashboard with live map clusters, automated priority sorting, and full audit-trailed resolution workflows. CivicLens turns raw complaint photos into actionable municipal intelligence."

### 5-Minute Technical Demo Progression
1. **Citizen Issue Reporting (Mobile View)**:
   - User logs in as Citizen.
   - Uploads photo of a major road pothole with location coordinates.
   - Submits issue. Show immediate instant response.
2. **AI Vision Analysis & Fallback Showcase**:
   - Open Issue Detail page: point out structured JSON output from Gemini API (`category: pothole`, `severity: high`, `confidence: 94%`, `detected_indicators: ["asphalt cracking", "deep cavity"]`).
   - Explain graceful fallback: If AI API fails, the backend assigns status `'pending'` without crashing the submission.
3. **Duplicate Detection & Priority Engine**:
   - Submit a second report 50 meters away with similar description.
   - Show how CivicLens flags `"1 potential duplicate report within 150m"` with reference link.
   - Explain priority score breakdown widget: `Severity 40% + Duplicates 20% + Location 20% + Age 20% = Final Score: 82/100`.
4. **Admin Resolution Workflow & Live Map**:
   - Log in as Admin.
   - Show Admin Dashboard with Recharts stats (Category distribution, Priority Queue).
   - Filter map markers by category & severity.
   - Advance status from `Reported` → `Verified` → `In Progress` → `Resolved` with official remarks and view the timeline update.

---

## G. Viva Preparation Guide

### Top 10 Technical Viva Questions & Winning Answers

#### Q1: Why did you use AI for image classification instead of letting citizens select categories manually?
> **Answer**: Citizens often misclassify issues (e.g., mistaking structural road collapse for a simple pothole) or assign arbitrary high severity to get attention. AI provides an objective visual assessment, standardizing categories and severity across all incoming reports, while saving administrative triage time.

#### Q2: What happens if the Gemini AI Vision API is down or reaches rate limits?
> **Answer**: System resilience is built into our controller layer using `try-catch` blocks and validation schemas. If the AI service fails or returns an invalid schema, the server stores `analysis_status = 'pending'` and sets default low severity. The issue is saved cleanly into PostgreSQL, and the Admin receives an alert to manually classify it. The citizen's experience is never interrupted.

#### Q3: Why didn't you let the AI directly set the final issue priority?
> **Answer**: LLM output is non-deterministic and prone to hallucinations or bias. Priority must be transparent, auditable, and deterministic for municipal accountability. Our priority engine uses AI severity merely as a 40% input variable, combined with empirical factors like geographic duplicate density (20%), location proximity (20%), and issue age (20%).

#### Q4: How does your Duplicate Detection Engine work technically?
> **Answer**: When a report is submitted, our backend queries existing database issues within a bounding box using the Haversine formula (distance $\le 150\text{ meters}$). For candidates within radius, it checks category match and calculates string similarity on descriptions. If match criteria pass, `is_duplicate_flagged` is set to `true` with parent issue references.

#### Q5: How do you secure JWT authentication and protect Admin endpoints?
> **Answer**: Passwords are hashed using `bcrypt` with a salt factor of 10. Authentication uses signed JWT tokens stored securely. Sensitive admin routes are guarded by a two-tiered Express middleware: `authenticateToken` validates the JWT payload, and `requireRole('admin')` checks the user's role against the database entity before executing controller logic.

#### Q6: How do you prevent SQL injection and unsafe input vulnerabilities?
> **Answer**: We use parameterized SQL queries via `pg` pool parameterized statements (`$1, $2`), preventing any SQL injection attempts. Furthermore, all request bodies are pre-validated at runtime using Zod validation schemas.

#### Q7: Why PostgreSQL over MongoDB for this project?
> **Answer**: CivicLens requires strict relational integrity across issue history, user assignments, comments, and status workflows. PostgreSQL provides strong ACID compliance, support for structured JSONB fields for AI metadata, and robust geospatial querying capabilities.

#### Q8: How is state managed between Citizen and Admin roles in React?
> **Answer**: We use a centralized `AuthContext` providing user state and JWT tokens via custom `useAuth` hooks. Route protection is enforced client-side via `<ProtectedRoute>` wrappers in React Router v6 alongside server-side JWT verification.

#### Q9: What are the main scalability bottlenecks of this system and how would you resolve them?
> **Answer**: 
> 1. *Spatial queries at scale*: Can be optimized using PostGIS spatial indexing (`ST_DWithin` with GIST indexes).
> 2. *Synchronous AI processing*: Can be offloaded to a background message queue (like BullMQ or RabbitMQ) with WebSocket updates.

#### Q10: If you had 2 more weeks, what key features would you add next?
> **Answer**: 
> 1. PostGIS spatial index integration for sub-millisecond geographic queries.
> 2. Automated SMS/WhatsApp notifications via Twilio when an issue status changes.
> 3. Offline-first Progressive Web App (PWA) support with background sync for citizens in low-connectivity areas.

---

## User Review & Action Required

> [!IMPORTANT]
> **Action Required**: Please review the architecture, ER schema, and 48-hour execution plan above. Once approved, we will begin Step 1 of Phase 1 immediately by establishing database migrations and backend Express setup in VS Code!
