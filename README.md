# Finance Dashboard

## Table of Contents
- [Description](#description)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Demo Credentials](#demo-credentials)
- [User Roles & Permissions](#user-roles--permissions)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Features in Detail](#features-in-detail)
- [Troubleshooting](#troubleshooting)

## Description

A full-stack application for managing personal finances with user authentication, record management, and analytics dashboard. This application allows users to track income and expenses, view financial analytics, and manage user accounts based on role-based access control.

## Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Financial Records Management**: Create, read, update, and delete income/expense records
- **Dashboard**: View KPIs, trends, and financial summary at a glance
- **Analytics Dashboard**: Detailed insights into spending patterns and income trends
- **User Management**: Admin panel to manage users and assign roles
- **Role-Based Access Control**: Three tiers of access (Viewer, Analyst, Admin)
- **Data Visualization**: Charts and graphs for financial analysis
- **Record Categorization**: Organize records by income/expense categories

## Tech Stack

**Backend:**
- Node.js - JavaScript runtime
- Express - Web framework
- SQLite - Lightweight database
- JWT - Authentication tokens
- Bcryptjs - Password hashing

**Frontend:**
- React - UI library
- Axios - HTTP client
- Chart.js - Data visualization
- CSS3 - Styling

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **npm** (comes with Node.js)
3. **Git** - [Download here](https://git-scm.com/)

Verify installation:
```bash
node --version
npm --version
git --version
```

## Project Structure

```
finance-dashboard/
├── backend/
│   ├── src/
│   │   ├── app.js                 # Express app configuration
│   │   ├── controllers/           # Route handlers
│   │   │   ├── authController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── recordsController.js
│   │   │   └── usersController.js
│   │   ├── middleware/            # Custom middleware
│   │   │   ├── auth.js           # JWT authentication
│   │   │   └── validate.js       # Input validation
│   │   ├── models/               # Database models
│   │   │   └── database.js
│   │   ├── routes/               # API routes
│   │   │   ├── auth.js
│   │   │   ├── dashboard.js
│   │   │   ├── records.js
│   │   │   └── users.js
│   │   └── utils/                # Helper functions
│   │       └── seed.js           # Database seeding
│   ├── data/                     # SQLite database
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── App.js                # Main app component
│   │   ├── App.css               # Global styles
│   │   ├── index.js              # React entry point
│   │   ├── components/           # Reusable components
│   │   │   ├── Badge.js
│   │   │   ├── FormField.js
│   │   │   ├── Modal.js
│   │   │   ├── Sidebar.js
│   │   │   └── StatCard.js
│   │   ├── context/              # React context
│   │   │   └── AuthContext.js    # Authentication state
│   │   ├── hooks/                # Custom React hooks
│   │   │   └── useFetch.js
│   │   ├── pages/                # Page components
│   │   │   ├── AnalyticsPage.js
│   │   │   ├── DashboardPage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── RecordsPage.js
│   │   │   └── UsersPage.js
│   │   ├── services/             # API services
│   │   │   └── api.js
│   │   └── utils/                # Utility functions
│   │       └── format.js
│   └── package.json
└── README.md
```

## Installation

Follow these steps to set up the project:

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd finance-dashboard
```

### Step 2: Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

### Step 3: Frontend Setup
Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

### Step 4: Prepare Demo Data (Optional)
Initialize the database with demo users and sample financial records:
```bash
cd backend
npm run seed
```

## Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```
The backend server will start on `http://localhost:5000` (or the configured port)

### Start Frontend Application
In a new terminal:
```bash
cd frontend
npm start
```
The frontend will open at `http://localhost:3000`

## Demo Credentials

To populate the database with demo data (including sample financial records and user accounts), run:

```bash
cd backend
npm run seed
```

This will create the following demo user accounts:

| Email | Password | Role | Description |
|-------|----------|------|-------------|
| admin@finance.com | admin123 | Admin | Full access to all features |
| analyst@finance.com | analyst123 | Analyst | Can view and create records |
| viewer@finance.com | viewer123 | Viewer | Read-only access |
| bob@finance.com | bob12345 | Analyst | Can view and create records |

The database will be pre-populated with **150 sample financial records** for testing and demonstration purposes.

## User Roles & Permissions

### Admin
- Full system access
- Manage users (create, update, delete)
- View all financial records
- Access analytics and dashboard
- Generate reports

### Analyst
- Create and edit own records
- View all financial records
- Access analytics and dashboard
- Cannot manage users

### Viewer
- View-only access
- Cannot create or edit records
- Can view dashboard and analytics
- Cannot access user management

## API Endpoints

### Authentication Routes (`/api/auth`)
- **POST** `/api/auth/login` - User login
  - Body: `{ email, password }`
  - Returns: JWT token and user info

- **POST** `/api/auth/register` - User registration
  - Body: `{ name, email, password, role }`
  - Returns: JWT token and user info

- **GET** `/api/auth/me` - Get current user info
  - Headers: `Authorization: Bearer <token>`
  - Returns: Current user details

### User Management Routes (`/api/users`)
- **GET** `/api/users` - Get all users (Admin only)
  - Returns: List of all users

- **GET** `/api/users/:id` - Get user by ID
  - Returns: User details

- **POST** `/api/users` - Create new user (Admin only)
  - Body: `{ name, email, password, role }`
  - Returns: New user info

- **PUT** `/api/users/:id` - Update user (Admin only)
  - Body: `{ name, email, role, status }`
  - Returns: Updated user info

- **DELETE** `/api/users/:id` - Delete user (Admin only)
  - Returns: Success message

### Financial Records Routes (`/api/records`)
- **GET** `/api/records` - Get all records
  - Query params: `?type=income|expense&category=...&startDate=...&endDate=...`
  - Returns: List of records

- **POST** `/api/records` - Create new record
  - Body: `{ amount, type, category, date, notes }`
  - Returns: Created record

- **PUT** `/api/records/:id` - Update record
  - Body: `{ amount, type, category, date, notes }`
  - Returns: Updated record

- **DELETE** `/api/records/:id` - Delete record
  - Returns: Success message

### Dashboard Routes (`/api/dashboard`)
- **GET** `/api/dashboard/summary` - Get financial summary
  - Returns: Total income, expenses, balance

- **GET** `/api/dashboard/trends` - Get spending trends
  - Query params: `?period=month|year`
  - Returns: Trend data for charts

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT CHECK(role IN ('viewer', 'analyst', 'admin')),
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Financial Records Table
```sql
CREATE TABLE financial_records (
  id TEXT PRIMARY KEY,
  amount REAL NOT NULL CHECK(amount > 0),
  type TEXT CHECK(type IN ('income', 'expense')),
  category TEXT NOT NULL,
  date TEXT NOT NULL,
  notes TEXT,
  created_by TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(created_by) REFERENCES users(id)
);
```

## Features in Detail

### User Authentication
- Secure password hashing with Bcryptjs
- JWT token-based authentication
- Token stored in browser localStorage
- Automatic logout on token expiry
- Protected API routes with middleware

### Record Management
Two types of financial records are supported:

**Income Categories:**
- Salary
- Freelance
- Investment
- Bonus
- Rental Income
- Consulting

**Expense Categories:**
- Rent
- Utilities
- Groceries
- Transport
- Healthcare
- Entertainment
- Software
- Marketing
- Travel
- Office Supplies

### Dashboard
- Quick view of key metrics (KPIs)
- Monthly/Yearly trend visualization
- Income vs Expense comparison
- Category-wise breakdown
- Recent transactions list

### Analytics Page
- Detailed spending patterns
- Income trends over time
- Category-wise analysis
- Period comparison
- Export capabilities (future feature)

## Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:
```bash
# Change backend port in src/app.js (default: 5000)
# Change frontend proxy in package.json
```

### Database Issues
If you encounter database errors:
```bash
# Delete the database and reseed
rm backend/data/finance.db
npm run seed
```

### Authentication Errors
- Clear browser localStorage: DevTools → Application → localStorage → Clear All
- Logout and login again
- Check that JWT token is not expired

### Building Issues
- Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors
- Ensure backend is running before starting frontend
- Check that frontend proxy matches backend URL in package.json

## Quick Start Summary

```bash
# 1. Clone the repository
git clone <repository-url>
cd finance-dashboard

# 2. Install and seed backend
cd backend
npm install
npm run seed

# 3. Install and start frontend (in new terminal)
cd frontend
npm install
npm start

# 4. Login with demo credentials
# Email: admin@finance.com
# Password: admin123
```

## Support & Contributing

For issues, questions, or contributions, please open an issue or pull request in the repository.

---

**Last Updated:** April 2, 2026
**Version:** 1.0.0#   f i n a n c e s - d a s h b o a r d  
 