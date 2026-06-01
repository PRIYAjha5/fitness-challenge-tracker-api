# 🏋️ Fitness Challenge Tracker API

A complete RESTful backend API for tracking fitness challenges, daily progress, and leaderboard rankings. Built with Node.js, Express.js, MongoDB Atlas, and JWT Authentication.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
- [Postman Testing Guide](#postman-testing-guide)
- [How It Works](#how-it-works)
- [Deployment Guide](#deployment-guide)

---

## 🎯 Project Overview

The Fitness Challenge Tracker API allows users to:
- Register and login with JWT authentication
- Create and join fitness challenges
- Log daily progress toward challenge goals
- Earn points and compete on the leaderboard
- Admins can manage users and challenges

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 JWT Authentication | Secure login/register with token-based auth |
| 💪 Challenge Management | Full CRUD for fitness challenges |
| 📊 Progress Tracking | Daily progress logging with point calculation |
| 🏆 Leaderboard | Rank users by total points earned |
| 👑 Admin Panel | Manage users and challenges |
| 🔍 Search & Filter | Filter by category, search by title |
| 📄 Pagination | All list endpoints support pagination |
| ✅ Validation | Input validation using express-validator |
| 🛡️ Error Handling | Global error handler with proper status codes |

---

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB Atlas
- **ODM**: Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Logging**: Morgan
- **CORS**: cors
- **Environment**: dotenv

---

## 📁 Project Structure

```
fitness-challenge-tracker/
│
├── config/
│   └── db.js                  # MongoDB connection setup
│
├── controllers/
│   ├── authController.js      # Register, Login, Profile
│   ├── challengeController.js # Challenge CRUD + Join + Leaderboard
│   ├── progressController.js  # Progress tracking
│   └── adminController.js     # Admin operations
│
├── middleware/
│   ├── authMiddleware.js      # JWT verification
│   ├── adminMiddleware.js     # Admin role check
│   ├── errorMiddleware.js     # Global error handler
│   └── validateMiddleware.js  # Input validation rules
│
├── models/
│   ├── User.js                # User schema with password hashing
│   ├── Challenge.js           # Challenge schema
│   └── Progress.js            # Progress tracking schema
│
├── routes/
│   ├── authRoutes.js          # /api/auth/*
│   ├── challengeRoutes.js     # /api/challenges/*
│   ├── progressRoutes.js      # /api/progress/*
│   └── adminRoutes.js         # /api/admin/*
│
├── utils/
│   └── generateToken.js       # JWT token generator
│
├── .env                       # Environment variables (DO NOT COMMIT)
├── .gitignore
├── package.json
├── server.js                  # App entry point
└── README.md
```

---

## 🚀 Installation

### Prerequisites
- Node.js v18 or higher
- MongoDB Atlas account (free tier works)
- Postman (for API testing)

### Step 1: Clone or download the project
```bash
cd "Fitness Challenge Tracker API"
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Set up environment variables
Edit the `.env` file with your actual values (see [Environment Setup](#environment-setup))

### Step 4: Start the server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

---

## ⚙️ Environment Setup

Edit the `.env` file:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/fitness_tracker?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

### Getting MongoDB Atlas URI:
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Click **Connect** → **Connect your application**
4. Copy the connection string
5. Replace `<username>` and `<password>` with your credentials
6. Replace `<dbname>` with `fitness_tracker`

---

## 🌐 API Endpoints

### 🔐 Authentication — `/api/auth`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login and get token | No |
| GET | `/api/auth/profile` | Get user profile | Yes |
| PUT | `/api/auth/profile` | Update user profile | Yes |

### 💪 Challenges — `/api/challenges`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/challenges` | Get all challenges | No |
| POST | `/api/challenges` | Create challenge | Yes |
| GET | `/api/challenges/:id` | Get single challenge | No |
| PUT | `/api/challenges/:id` | Update challenge | Yes |
| DELETE | `/api/challenges/:id` | Delete challenge | Yes |
| POST | `/api/challenges/:id/join` | Join a challenge | Yes |
| GET | `/api/challenges/leaderboard` | Get leaderboard | No |

**Query Parameters for GET /api/challenges:**
- `category` — Filter by category (Running, Cycling, Gym, Yoga, Steps, Swimming, Other)
- `search` — Search by title
- `page` — Page number (default: 1)
- `limit` — Results per page (default: 10)
- `sort` — Sort field (default: -createdAt)

### 📊 Progress — `/api/progress`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/progress` | Log daily progress | Yes |
| PUT | `/api/progress/:id` | Update progress entry | Yes |
| GET | `/api/progress/user/:userId` | Get user's progress | Yes |
| PUT | `/api/progress/:id/complete` | Mark as completed | Yes |

### 👑 Admin — `/api/admin`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/admin/users` | Get all users | Admin |
| GET | `/api/admin/challenges` | Get all challenges | Admin |
| DELETE | `/api/admin/challenges/:id` | Delete any challenge | Admin |
| GET | `/api/admin/stats` | Platform statistics | Admin |
| PUT | `/api/admin/challenges/:id/toggle` | Toggle active status | Admin |

---

## 🧪 Postman Testing Guide

### Step 1: Register a User
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "age": 25,
  "fitnessGoal": "Weight Loss"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "64abc123...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "totalPoints": 0,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Step 2: Login
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Step 3: Use the Token
Copy the `token` from the response. For all protected routes, add this header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 4: Create a Challenge
```
POST http://localhost:5000/api/challenges
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "title": "30-Day Running Challenge",
  "description": "Run 5km every day for 30 days",
  "category": "Running",
  "target": 150,
  "duration": 30,
  "startDate": "2024-01-01",
  "endDate": "2024-01-30"
}
```

### Step 5: Join a Challenge
```
POST http://localhost:5000/api/challenges/<challenge_id>/join
Authorization: Bearer <your_token>
```

### Step 6: Log Progress
```
POST http://localhost:5000/api/progress
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "challengeId": "<challenge_id>",
  "completedValue": 5,
  "date": "2024-01-01",
  "notes": "Felt great today!"
}
```

### Step 7: View Leaderboard
```
GET http://localhost:5000/api/challenges/leaderboard
```

### Creating an Admin User
To test admin routes, manually update a user's role in MongoDB Atlas:
1. Go to your cluster → Browse Collections → users
2. Find your user document
3. Change `"role": "user"` to `"role": "admin"`
4. Login again to get a new token with admin privileges

---

## 🔧 How It Works

### JWT Authentication Flow
1. User registers/logs in → server creates a JWT token signed with `JWT_SECRET`
2. Token contains the user's `_id` as payload
3. Client stores the token and sends it in every request: `Authorization: Bearer <token>`
4. `protect` middleware verifies the token and attaches `req.user` to the request
5. Controllers use `req.user` to identify who is making the request

### Password Hashing
- Passwords are never stored in plain text
- Mongoose `pre-save` hook automatically hashes passwords using bcrypt before saving
- During login, `bcrypt.compare()` checks if the entered password matches the hash

### Points System
- When progress is logged: `points = min((completedValue / target) * 100, 100)`
- Marking a challenge complete awards 50 bonus points
- Leaderboard aggregates all points per user using MongoDB's `$group` pipeline

### Middleware Chain
```
Request → Morgan Logger → CORS → express.json() → Route → protect → adminOnly → Controller → Response
                                                                              ↓
                                                                    errorHandler (if error)
```

### Pagination
All list endpoints support `?page=1&limit=10` query parameters. The response includes:
```json
"pagination": {
  "total": 50,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
```

---

## 🚢 Deployment Guide (Render)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/fitness-tracker-api.git
git push -u origin main
```

### Step 2: Deploy on Render
1. Go to [render.com](https://render.com) and sign up
2. Click **New** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

### Step 3: Add Environment Variables on Render
In the Render dashboard, add these environment variables:
- `MONGO_URI` — Your MongoDB Atlas connection string
- `JWT_SECRET` — Your secret key
- `JWT_EXPIRE` — `7d`
- `NODE_ENV` — `production`
- `PORT` — `10000` (Render's default)

### Step 4: MongoDB Atlas Network Access
In MongoDB Atlas → Network Access → Add IP Address → Allow access from anywhere (`0.0.0.0/0`)

---

## 📸 Screenshots

> Add screenshots of your Postman requests and responses here

---

## 📝 License

MIT License — feel free to use this project for learning and development.
