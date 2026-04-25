# 🔷 AlumniNet — Alumni Networking & Career Intelligence Platform

A production-ready, LinkedIn-style SaaS application for alumni networking, career tracking, and analytics.

![Tech Stack](https://img.shields.io/badge/React-TypeScript-blue) ![Backend](https://img.shields.io/badge/Node.js-Express-green) ![Database](https://img.shields.io/badge/PostgreSQL-15-blue)

## ✨ Features

- **🔐 JWT Authentication** — Register/Login with refresh tokens & role-based access (Admin/Alumni)
- **📊 Analytics Dashboard** — KPI cards, salary distribution, alumni growth charts, company hiring stats
- **👤 Alumni Profiles** — Full profile with education, skills, experience, social links
- **💼 Career Tracker** — Timeline view of job history with salary tracking
- **🤝 Networking** — LinkedIn-style connect/accept/reject system
- **🔍 Search & Discovery** — Multi-filter search by name, company, skills
- **🛡️ Admin Panel** — User management, block/delete, role management, platform insights
- **🎨 Premium UI** — Dark theme, glassmorphism, neon accents, animated backgrounds, Framer Motion

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4, Custom CSS |
| State | Zustand |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| Security | Helmet, CORS, Rate Limiting |

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **PostgreSQL** 14+ running locally
- **npm** or **yarn**

### 1. Setup Database

```bash
# Create database
psql -U postgres -c "CREATE DATABASE alumni_network;"

# Run schema + seed data
psql -U postgres -d alumni_network -f backend/database/schema.sql
```

### 2. Configure Backend

```bash
cd backend

# Edit .env with your PostgreSQL credentials
# DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/alumni_network

npm install
```

### 3. Seed Database

```bash
cd backend
node utils/seed.js
```

### 4. Start Backend

```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

### 5. Start Frontend

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

## 🔑 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@alumni.com | admin123 |
| Alumni | rahul.sharma@alumni.com | password123 |
| Alumni | priya.patel@alumni.com | password123 |

All sample alumni accounts use password: `password123`

## 📂 Project Structure

```
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Business logic
│   ├── database/        # SQL schema
│   ├── middleware/       # Auth, validation, errors
│   ├── routes/          # API endpoints
│   ├── utils/           # Seed script
│   └── server.js        # Express app entry
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   │   ├── layout/  # Sidebar, Layout
│   │   │   └── ui/      # Loading skeletons
│   │   ├── pages/       # Page components
│   │   ├── services/    # API client (Axios)
│   │   └── store/       # Zustand state
│   └── index.html
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh token |
| GET | /api/auth/me | Get current user |
| GET | /api/profiles/search | Search alumni |
| GET | /api/profiles/:userId | Get profile |
| PUT | /api/profiles/me | Update profile |
| GET | /api/careers/me | Get my careers |
| POST | /api/careers | Add career |
| PUT | /api/careers/:id | Update career |
| DELETE | /api/careers/:id | Delete career |
| GET | /api/connections | Get connections |
| POST | /api/connections/request | Send request |
| PUT | /api/connections/:id/respond | Accept/Reject |
| GET | /api/dashboard/stats | Dashboard analytics |
| GET | /api/admin/users | Admin: list users |
| PUT | /api/admin/users/:id/block | Admin: block user |
| DELETE | /api/admin/users/:id | Admin: delete user |

## 📜 License

MIT
