# EduPulse Academy Information System - Frontend

A modern, responsive React and Bootstrap 5 academic information management interface for the **EduPulse Academy Platform**, featuring a navy blue, white, and teal design system and centralized Axios client integrated with the Spring Cloud API Gateway (`http://localhost:8080`).

---

## 🎨 Technology Stack & Architecture

- **Core**: React 19, JavaScript (ES modules), HTML5
- **Styling**: Bootstrap 5 (`bootstrap`), Custom Navy/White/Teal Design Tokens (`index.css`)
- **Icons**: Lucide React (`lucide-react`)
- **Routing**: React Router v7 (`react-router-dom`)
- **HTTP Client**: Centralized Axios client (`axios`) with JWT Bearer request interceptors and error handling
- **API Entry Point**: Spring Cloud API Gateway on `http://localhost:8080` (with `.env` configuration)

---

## 📑 Implemented Pages

| Page | Route | Access | Description |
| --- | --- | --- | --- |
| **Landing Page** | `/` | Public | Brand showcase, microservice status, feature overview, Login/Register CTAs |
| **Login Page** | `/login` | Public | Credentials validation, password visibility toggle, real API auth, error handling |
| **Registration Page** | `/register` | Public | Role selection matching backend (`ADMIN` and `FACULTY`), password toggle, validation |
| **Admin Dashboard** | `/admin/dashboard` | `ADMIN` | Institutional KPI cards, student/attendance/results summaries, cluster health |
| **Faculty Dashboard** | `/faculty/dashboard` | `FACULTY`, `ADMIN` | Quick student lookup, attendance entry shortcut, exam results grading shortcut |
| **Student Management** | `/students` | `FACULTY`, `ADMIN` | Student search, class filters, detail dossier modal, CRUD (Delete restricted to `ADMIN`) |
| **Attendance Management** | `/attendance` | `FACULTY`, `ADMIN` | Date picker, student/status filters, metrics banner, quick status toggles, delete (`ADMIN`) |
| **Results & Grading** | `/results` | `FACULTY`, `ADMIN` | Assessment score entry, automated grade mapping (A+ to F), filters, delete (`ADMIN`) |
| **User Profile** | `/profile` | Authenticated | User details, granted role operations, session state, JWT token inspector |
| **Access Denied (403)** | `/unauthorized` | Authenticated | Custom forbidden page explaining role permission constraints |
| **Page Not Found (404)** | `*` | Any | Custom 404 page with return link |

---

## 🔗 Backend Microservices Integration

Requests are dispatched to the Spring Cloud API Gateway:

- **Auth Service**: `/api/auth/login`, `/api/auth/register`
- **Student Service**: `/api/students`, `/api/students/{id}`
- **Attendance Service**: `/api/attendance`, `/api/attendance/{id}`, `/api/attendance/student/{id}`
- **Result Service**: `/api/results`, `/api/results/{id}`, `/api/results/student/{id}`

Environment configuration is managed via `.env`:
```env
VITE_API_BASE_URL=/api
VITE_GATEWAY_URL=http://localhost:8080
```

---

## 🚀 Running Locally

```bash
cd frontend
npm install
npm run dev
```

Runs the development server at [http://localhost:3000](http://localhost:3000).

To build for production:
```bash
npm run build
```
