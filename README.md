# ITS — Interview Tracking System
### Real-Time Adaptive AI Interview-as-a-Service Platform

**Engineering Project**  
**Department of Computer Science & Engineering**  

- **Project Contributors:**
  - Prince Kumar Rai — Backend Developer
  - Vinay Chandra Nayak — Team Lead & Database Developer
  - Sanjana Kumari — Front-End Developer

---

## 1. Project Overview

Technical hiring today largely relies on static, fixed-script assessments or manual interview rounds that fail to evaluate the true technical depth of candidates. **ITS (Interview Tracking System)** shifts technical screening from rigid questionnaires to a **real-time, adaptive AI-driven conversational interview process**.

ITS dynamically evaluates each answer in real time across **five core dimensions** and dynamically selects the next interview step (**Deep Dive, Simplify Question, Follow-up, or Topic Shift**). Furthermore, ITS is architected as an **Interview-as-a-Service (IaaS)** platform, enabling any third-party Applicant Tracking System (ATS) or job board to embed adaptive AI interviewing via a secured REST API and an embeddable `<iframe>` widget.

---

## 2. Key Modules & Capabilities

1. **Authentication & User Management Module**:
   - Role-Based Access Control (RBAC) for **Recruiter / Admin** and **Candidate**.
   - JWT authentication and automated API Key provisioning for recruiters.
   - 1-click demo logins for instant evaluation.

2. **Adaptive AI Interview Engine Module**:
   - **5-Dimension Scoring Engine**:
     - **Correctness** (0–10): Technical facts and conceptual accuracy.
     - **Relevance** (0–10): Direct alignment with the asked question.
     - **Technical Depth** (0–10): Low-level mechanics, memory, and internals.
     - **Clarity** (0–10): Communication precision and structural coherence.
     - **Problem Solving** (0–10): Complexity analysis, edge cases, and trade-offs.
   - **Dynamic Adaptive Actions**:
     - **Deep Dive**: Probes deeper into internal architecture when candidate shows high technical depth.
     - **Simplify Question**: Deconstructs questions into core fundamentals if candidate struggles.
     - **Follow-up**: Targets missing trade-offs or requests clarification.
     - **Topic Shift**: Moves to the next syllabus domain when sufficient depth is reached.

3. **Dual AI Engine Architecture**:
   - **Google Gemini LLM Engine** (`@google/generative-ai`): Live LLM comprehension with structured JSON schema outputs.
   - **Autonomous Heuristic Mock AI Engine** (`AI_MODE=mock`): Zero-dependency engine guaranteeing 100% demo uptime and cost-free offline evaluation.

4. **Candidate Interview Chat Interface**:
   - Real-time text-based conversational interface (responsive across desktop and mobile).
   - Live answer scoring cards, adaptive action badges, and elapsed timer.

5. **Evaluation & Scoring Module (Comprehensive Candidate Report)**:
   - 5-Dimensional Competency Polygon (SVG Radar Chart).
   - Composite percentage score and hiring recommendations (*Strong Hire, Hire, Lean Hire, Not Recommended*).
   - Identified Strengths and Areas for Improvement.
   - Complete conversational trajectory transcript.
   - PDF export / Print view.

6. **Interview-as-a-Service (IaaS) Module & External ATS Demo**:
   - Authenticated REST API with `x-api-key` header (`/api/v1/iaas/...`).
   - Embeddable widget (`/embed/:sessionId`).
   - Interactive External ATS Demo portal simulating how a 3rd-party ATS provisions sessions, renders the widget in an iframe, and fetches reports.

---

## 3. Tech Stack

- **Frontend**: React.js, Tailwind CSS, Lucide React, Vite
- **Backend**: Node.js, Express.js, REST APIs, JWT, Bcrypt
- **Database**: Document Store (with embedded persistence in `backend/data/db.json` & MongoDB compatibility)
- **AI Layer**: Google Gemini API & Autonomous Heuristic Mock Engine
- **Testing**: Node.js Unit Testing (`scoring.test.js`)

---

## 4. Quick Start & Execution

### Prerequisites
- Node.js (v18+) and npm

### 1. Start the Backend Server
```bash
cd backend
npm install
npm start
```
The backend server runs on `http://localhost:5000`.

### 2. Run Backend Unit Tests
```bash
cd backend
npm test
```

### 3. Start the Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 5. Demo Credentials

| Role | Email | Password | IaaS API Key |
|---|---|---|---|
| **Recruiter / Admin** | `recruiter@its.com` | `password123` | `its_live_recruiter_key_9999` |
| **Candidate** | `candidate@its.com` | `password123` | N/A |

*(1-click demo buttons are also provided directly on the Login page)*

---

## 6. IaaS REST API Endpoints

All IaaS endpoints require the `x-api-key` HTTP header.

- `GET /api/v1/iaas/interviews` — List available interview templates.
- `POST /api/v1/iaas/sessions/create` — Provision an interview session and get the embed URL + iframe code.
- `GET /api/v1/iaas/sessions/:id` — Check session status.
- `GET /api/v1/iaas/sessions/:id/report` — Retrieve the structured 5-dimension candidate evaluation report.
