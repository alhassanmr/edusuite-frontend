# EduSuite Frontend

React + Vite + Tailwind CSS UI for the EduSuite School Management System.

## Quick Start

### Prerequisites
- Node.js 18+ & npm/yarn

### Development
```bash
npm install
npm run dev
```
UI runs on `http://localhost:5173`

The dev server proxies `/api` to `http://localhost:8080` (backend)

### Build for Production
```bash
npm run build
npm run preview
```

## Project Structure
```
src/
├── components/      # Reusable UI components
├── pages/          # Route pages
├── layouts/        # Layout shells (Sidebar, Topbar)
├── context/        # React Context (Auth)
├── api/            # Axios client
├── main.jsx        # Entry point
└── index.css       # Tailwind + base styles
```

## Key Features
- **JWT Authentication** — Auto login/logout with token persistence
- **Role-Based UI** — Different dashboards for ADMIN, TEACHER, PARENT, STUDENT
- **Students Management** — Search, filter by class, bulk import
- **Attendance Tracking** — Mark by class, view reports
- **Fee Invoices** — Track payments, generate receipts
- **Exams & Results** — Publish results, student transcript
- **Notices & Announcements** — Role-based audience
- **Timetable** — Class & teacher schedules

## Design System

### Colors
- **Brand:** `#3540B8` (indigo, primary actions)
- **Gold:** `#DE9C0F` (accent, highlights)
- **Leaf:** `#1E9E6B` (success/positive)
- **Rust:** `#D14343` (alerts/errors)
- **Ink:** `#0F1626` (text)

### Typography
- **Display:** Sora (headings)
- **Body:** Inter (text)

### Components
- `.card` — Panel with shadow
- `.btn-primary`, `.btn-secondary`, `.btn-ghost`
- `.input` — Form field with focus state
- `.badge` — Inline labels
- `.th`, `.td` — Table cells

## API Client
Axios instance with:
- JWT auth header injection
- Auto-logout on 401
- Base URL: `/api`

```javascript
import api from '@/api/axios'
const { data } = await api.get('/students')
```

## Build & Deploy
```bash
npm run build  # Creates optimized dist/
```
Deploy `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, etc.)

## Auth Flow
1. User submits login form → POST `/api/auth/login`
2. Backend returns JWT token + user profile
3. Token stored in `localStorage` & `Authorization` header
4. Protected routes redirect unauthenticated users to `/login`
5. Logout clears token and redirects to login

---

Built with Hasfat Empire 🏢
