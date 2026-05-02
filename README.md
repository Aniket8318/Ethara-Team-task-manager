# TaskFlow — Team Task Manager

A full-stack web application for managing projects and tasks with role-based access control.

## 🚀 Live Demo

- **Frontend**: `https://your-frontend.railway.app`
- **Backend API**: `https://your-backend.railway.app/api`

## ✨ Features

- **Authentication** — Signup/Login with JWT, password change, profile update
- **Projects** — Create, update, delete projects with color-coding and due dates
- **Team Management** — Add members by email, assign Admin/Member roles, remove members
- **Tasks** — Create, assign, update status/priority, set due dates, comments
- **Dashboard** — Personal task stats, status breakdown, upcoming & overdue tasks
- **Board View** — Kanban-style columns (Todo → In Progress → In Review → Done)
- **List View** — Filterable table view of all tasks
- **Role-Based Access** — Admins manage members/tasks, Members can create & update tasks

## 🛠 Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- express-validator

### Frontend
- React 18 + Vite
- React Router v6
- TanStack Query (data fetching)
- React Hot Toast
- CSS Modules

## 📦 Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)

### Backend

```bash
cd backend
cp .env.example .env
# Fill in MONGODB_URI and JWT_SECRET in .env
npm install
npm run dev
```

### Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

## 🌐 Deploy to Railway

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/team-task-manager.git
git push -u origin main
```

### Step 2: Deploy Backend
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo → choose `/backend` as root directory
3. Add environment variables:
   - `MONGODB_URI` — your MongoDB Atlas URI
   - `JWT_SECRET` — a random secret string
   - `NODE_ENV` — `production`
   - `FRONTEND_URL` — your frontend Railway URL (add after deploying frontend)

### Step 3: Deploy Frontend
1. New Service in the same Railway project → GitHub repo → `/frontend` root
2. Add environment variable:
   - `VITE_API_URL` — your backend Railway URL + `/api`

### Step 4: Connect
- Copy frontend URL → update `FRONTEND_URL` in backend service
- Copy backend URL → update `VITE_API_URL` in frontend service

## 📁 Project Structure

```
team-task-manager/
├── backend/
│   ├── src/
│   │   ├── config/db.js          # MongoDB connection
│   │   ├── controllers/          # Business logic
│   │   ├── middleware/           # Auth + role guards
│   │   ├── models/               # Mongoose schemas
│   │   ├── routes/               # Express routes
│   │   ├── utils/errorHandler.js # Global error handling
│   │   ├── app.js                # Express app setup
│   │   └── server.js             # Entry point
│   └── railway.toml
├── frontend/
│   ├── src/
│   │   ├── api/                  # Axios + service functions
│   │   ├── context/AuthContext   # Auth state
│   │   ├── pages/                # Route pages
│   │   ├── components/           # Reusable components
│   │   └── utils/helpers.js      # Formatters & constants
│   └── railway.toml
└── README.md
```

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get profile |
| PUT | /api/auth/me | Update profile |
| PUT | /api/auth/change-password | Change password |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects | List user's projects |
| POST | /api/projects | Create project |
| GET | /api/projects/:id | Get project |
| PUT | /api/projects/:id | Update project (Admin) |
| DELETE | /api/projects/:id | Delete project (Admin) |
| POST | /api/projects/:id/members | Add member (Admin) |
| DELETE | /api/projects/:id/members/:userId | Remove member (Admin) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects/:pid/tasks | List tasks |
| POST | /api/projects/:pid/tasks | Create task |
| GET | /api/tasks/:id | Get task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/tasks/dashboard | Dashboard stats |
| POST | /api/tasks/:id/comments | Add comment |

## 🔑 Role System

- **Owner** — Full access, cannot be removed
- **Admin** — Can manage members, update/delete project & tasks
- **Member** — Can create tasks, update status of assigned tasks

## License
MIT
