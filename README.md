# 🚀 NexCRM — Enterprise CRM System

<div align="center">

![NexCRM Banner](https://img.shields.io/badge/NexCRM-Enterprise%20CRM-6366f1?style=for-the-badge&logo=lightning&logoColor=white)

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=flat-square&logo=mongodb)](https://mongodb.com/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

**A full-featured Enterprise CRM for managing leads, customers, sales pipelines, and team performance — with a stunning dark-mode UI.**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Demo](#-demo-credentials) • [API Docs](#-api-endpoints) • [Screenshots](#-screenshots)

</div>

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🔐 **Auth & RBAC** | JWT access/refresh tokens · 4 roles: Super Admin, Manager, Sales Rep, Viewer |
| 📋 **Lead Tracking** | Full lifecycle (New → Won/Lost) · Source tracking · Lead-to-customer conversion |
| 🏗️ **Kanban Pipeline** | Drag-and-drop deal board across 7 stages with optimistic updates |
| 👥 **Customer Management** | Profiles, tags, associated deals & activity timeline |
| 📊 **Sales Dashboard** | KPI cards · Revenue area chart · Stage funnel · Leaderboard |
| 📧 **Activity Logs** | Log calls, emails, meetings, notes against any lead/customer/deal |
| 📈 **Reports** | Date-range filters · CSV export · Deal analysis table |
| ⚙️ **Settings** | User management · Role editing · Activate/deactivate team members |

---

## 🛠 Tech Stack

### Frontend
- **React 18** + **Vite** — Fast SPA with HMR
- **React Router v6** — Client-side routing with protected routes
- **Recharts** — Revenue, funnel, and leaderboard charts
- **Lucide React** — Icon library
- **React Hot Toast** — Toast notifications
- **Vanilla CSS** — Custom dark-mode design system with CSS variables
- **Axios** — HTTP client with auto token refresh interceptor

### Backend
- **Node.js 18** + **Express 4** — REST API
- **MongoDB** + **Mongoose** — Database & ODM
- **JWT** (jsonwebtoken) — Access + refresh token auth
- **bcryptjs** — Password hashing
- **Helmet** + **CORS** + **Rate Limiting** — Security middleware
- **Morgan** — Request logging

---

## 📁 Project Structure

```
CRM/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── api/               # Axios service layer
│   │   │   ├── axiosConfig.js # Base instance + token refresh interceptor
│   │   │   ├── auth.js
│   │   │   ├── leads.js
│   │   │   ├── customers.js
│   │   │   ├── deals.js
│   │   │   ├── activities.js
│   │   │   ├── dashboard.js
│   │   │   └── users.js
│   │   ├── components/
│   │   │   ├── Charts/        # RevenueChart, FunnelChart, LeaderboardChart
│   │   │   ├── Layout/        # Sidebar, Topbar, PrivateRoute
│   │   │   ├── Pipeline/      # KanbanBoard (drag-and-drop)
│   │   │   └── UI/            # Badge, Modal, ActivityFeed
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Leads.jsx / LeadDetail.jsx
│   │   │   ├── Customers.jsx / CustomerDetail.jsx
│   │   │   ├── Pipeline.jsx
│   │   │   ├── Activities.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Settings.jsx
│   │   ├── App.jsx            # Router setup
│   │   └── index.css          # Global design system
│   └── package.json
│
└── server/                    # Node.js + Express backend
    ├── config/
    │   └── db.js              # MongoDB connection
    ├── controllers/           # Business logic
    │   ├── authController.js
    │   ├── leadsController.js
    │   ├── customersController.js
    │   ├── dealsController.js
    │   ├── activitiesController.js
    │   ├── dashboardController.js
    │   └── usersController.js
    ├── middleware/
    │   ├── auth.js            # JWT verification
    │   ├── rbac.js            # Role-based access control
    │   └── errorHandler.js    # Global error handler
    ├── models/                # Mongoose schemas
    │   ├── User.js
    │   ├── Lead.js
    │   ├── Customer.js
    │   ├── Deal.js
    │   └── Activity.js
    ├── routes/                # Express routers
    │   ├── auth.js
    │   ├── leads.js
    │   ├── customers.js
    │   ├── deals.js
    │   ├── activities.js
    │   ├── dashboard.js
    │   └── users.js
    ├── utils/
    │   └── seeder.js          # Demo data generator
    ├── index.js               # App entry point
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **MongoDB** running locally on port `27017` (or update the connection string)
- **npm** v9+

### 1. Clone the Repository

```bash
git clone https://github.com/piyushkumar643489-prog/CRM-Project.git
cd CRM-Project
```

### 2. Setup the Backend

```bash
cd server

# Copy environment variables
cp .env.example .env
# Edit .env and update MONGO_URI and JWT secrets if needed

# Install dependencies
npm install

# Seed demo data (creates 5 users, 30 leads, 20 customers, 40 deals, 80 activities)
npm run seed

# Start the backend server
npm run dev
```

Server runs at: **http://localhost:5000**

### 3. Setup the Frontend

```bash
cd client

# Install dependencies
npm install

# Start the frontend dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| 🛡️ Super Admin | `admin@crm.com` | `Admin@123` |
| 👔 Manager | `manager@crm.com` | `Manager@123` |
| 💼 Sales Rep | `rep1@crm.com` | `Rep@123` |
| 👁️ Viewer | `viewer@crm.com` | `View@123` |

> **Tip:** The login page has clickable demo buttons — just click a role to auto-fill credentials!

---

## 🔒 Role-Based Access Control (RBAC)

| Permission | Super Admin | Manager | Sales Rep | Viewer |
|-----------|:-----------:|:-------:|:---------:|:------:|
| View all records | ✅ | ✅ | Own only | ✅ |
| Create lead/deal | ✅ | ✅ | ✅ | ❌ |
| Edit any record | ✅ | ✅ | Own only | ❌ |
| Delete records | ✅ | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ | ❌ |
| Export reports | ✅ | ✅ | ❌ | ❌ |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| `POST` | `/api/auth/login` | Public |
| `POST` | `/api/auth/register` | Super Admin |
| `POST` | `/api/auth/refresh` | Public |
| `POST` | `/api/auth/logout` | Private |
| `GET` | `/api/auth/me` | Private |
| `PUT` | `/api/auth/me` | Private |

### Leads
| Method | Endpoint | Access |
|--------|----------|--------|
| `GET` | `/api/leads` | All roles |
| `POST` | `/api/leads` | Sales Rep+ |
| `GET` | `/api/leads/:id` | All roles |
| `PUT` | `/api/leads/:id` | Sales Rep+ |
| `DELETE` | `/api/leads/:id` | Manager+ |
| `POST` | `/api/leads/:id/convert` | Sales Rep+ |

### Customers / Deals / Activities

Follow the same CRUD pattern at:
- `/api/customers`
- `/api/deals` (stage update via `PUT` — used by Kanban drag-and-drop)
- `/api/activities`

### Dashboard
| Method | Endpoint | Access |
|--------|----------|--------|
| `GET` | `/api/dashboard` | All roles |
| `GET` | `/api/dashboard/reports` | Manager+ |
| `GET` | `/api/dashboard/reports?format=csv` | Manager+ |

---

## 🌍 Environment Variables

Create a `server/.env` file (copy from `server/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/enterprise_crm
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_REFRESH_SECRET=your_refresh_secret_key_change_in_production
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> ⚠️ **Never commit your `.env` file to version control!** It is already in `.gitignore`.

---

## 📊 Data Models

### User
```
name · email · password (bcrypt) · role · avatar · phone · department · isActive · lastLogin
```

### Lead
```
firstName · lastName · email · phone · company · jobTitle · source · status (stage)
value · probability · expectedCloseDate · assignedTo · tags · notes · isConverted
```

### Customer
```
firstName · lastName · email · phone · company · industry · annualRevenue
address · tags · assignedTo · convertedFrom (Lead ref) · status
```

### Deal
```
title · relatedTo {model, id} · stage · value · probability
expectedCloseDate · actualCloseDate · assignedTo · currency
```

### Activity
```
type (call/email/meeting/note/task) · subject · description
relatedTo {model, id} · createdBy · status · scheduledAt · completedAt · duration
```

---

## 🧪 Running the Seeder

The seeder creates realistic demo data:

```bash
cd server
npm run seed
```

This creates:
- 👥 **5 users** (one per role)
- 📋 **30 leads** with various stages and sources
- 👤 **20 customers** (converted from leads)
- 💼 **40 deals** across all pipeline stages
- 📅 **80 activities** (calls, emails, meetings, notes)

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

Built with ❤️ by **Piyush Kumar** using React · Node.js · MongoDB

⭐ **Star this repo if you found it helpful!** ⭐

</div>
