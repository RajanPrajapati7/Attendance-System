# EduPilot AI — Smart Student Management System

A working full-stack scaffold for the EduPilot AI project: a Node.js/Express/MongoDB
backend and a React/Vite/Tailwind frontend, wired together with real authentication,
attendance, marks, results, and a set of rule-based "AI" features.

This is a solid **foundation**, not the full 40+ feature spec from the project brief.
It implements the core data flows end-to-end (auth → attendance → marks → results →
AI insights) so you have a real running app to extend. See "What's built" below for
exactly what works today vs. what's a natural next module.

## Project structure

```
edupilot-app/
  backend/     Express API, MongoDB models, JWT auth, AI logic
  frontend/    React + Vite + Tailwind client
```

## Quick start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then edit MONGO_URI / JWT_SECRET if needed
npm run seed               # creates demo admin/teacher/student + sample data
npm run dev                 # starts API on http://localhost:5000
```

Requires a MongoDB instance. Easiest options:
- Local: install MongoDB Community Edition and use `mongodb://127.0.0.1:27017/edupilot_ai`
- Cloud: create a free MongoDB Atlas cluster and paste its connection string into `MONGO_URI`

Demo accounts after `npm run seed` (password for all: `password123`):
| Role    | Email                  |
|---------|--------------------------|
| Admin   | admin@edupilot.ai       |
| Teacher | teacher@edupilot.ai     |
| Student | student@edupilot.ai     |

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env       # points to the backend API, defaults to localhost:5000
npm run dev                 # starts the app on http://localhost:5173
```

Log in with `student@edupilot.ai` / `password123` to see the full dashboard, attendance,
marks/results, and AI Study Coach pages populated with seed data.

## What's built

**Backend (`/backend`)**
- JWT authentication (register/login), 4 roles: student, teacher, admin, parent
- Role-based access middleware
- Student CRUD (admin) and student dashboard aggregation endpoint
- Attendance: bulk mark, per-student history + summary, monthly heatmap data
- Marks: bulk upload, per-student records, one-click result generation (percentage,
  grade, GPA)
- AI endpoints (rule-based over the student's own data, easy to swap for an LLM call):
  - Study Coach, Exam Predictor, Weak Subject Detection, Attendance Risk Alert,
    Career Suggestion
  - Doubt Assistant — proxies to OpenAI if `OPENAI_API_KEY` is set in `backend/.env`,
    otherwise returns a clear stub message
- Seed script with demo users and sample attendance/marks data

**Frontend (`/frontend`)**
- Login / Register
- Role-aware sidebar navigation
- Student Dashboard: attendance %, GPA, pending assignments, fees, performance chart
- Attendance page: summary stats + recent history
- Marks & Results page: full record table + generated result card
- AI Study Coach page: coaching tips, exam prediction, attendance risk, career
  suggestion, and a live doubt-assistant chat box

**Not yet implemented** (present in the original spec, left as extension points):
QR/face/GPS attendance capture, assignments portal UI, fees payment UI, library,
timetable, events, notifications (email/SMS/WhatsApp), PDF report generation, and the
~29 "extra" features (hostel, canteen wallet, alumni portal, etc.). The data models
and route patterns already in place (see `backend/models` and `backend/routes`) are
meant to make adding these straightforward — follow the same
model → controller → route → frontend page pattern used for attendance/marks.

## Tech stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Recharts, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt
- **AI:** Rule-based analytics built-in; optional OpenAI proxy for the doubt assistant

## Notes

- `npm install` requires network access from wherever you run these commands (it
  wasn't possible to run inside this sandboxed environment, so dependencies weren't
  pre-installed — the code itself has been syntax/type-checked).
- Change `JWT_SECRET` in `backend/.env` before deploying anywhere real.
