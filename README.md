# Quiz Application — Full Stack Documentation

## Overview

This project is a full-stack quiz application built using the MERN stack. It allows users to register, attempt quizzes, track scores, and view leaderboards. Administrators can create quizzes with optional time limits, enabling timed assessments with automatic submission.

The application is divided into two parts:

* Frontend: React (Vite)
* Backend: Node.js, Express, MongoDB

---

## Technology Stack

Frontend:

* React (Vite)
* React Router DOM
* Axios

Backend:

* Node.js
* Express.js
* MongoDB (Mongoose)
* JWT Authentication
* bcrypt

---

## Project Structure

### Frontend

```
quiz-app/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── pages/
    ├── components/
    ├── services/
    └── utils/
```

### Backend 

```
quiz-backend/
├── server.js
├── app.js
├── config/
├── models/
├── controllers/
├── routes/
├── middleware/
└── utils/
```

---

## Setup Instructions

### Prerequisites

* Node.js (v18 or higher)
* MongoDB (local or cloud)

---

### Backend Setup

```bash
cd quiz-backend
npm install
```

Create `.env` file:

```
PORT=5000
MONGO_URI=YOUR_MONGO_DB_CONNECCTION
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
BCRYPT_SALT_ROUNDS=12
```

Run backend:

```bash
npm run dev
```

Server runs at:

```
http://localhost:5000
```

---

### Frontend Setup

```bash
cd quiz-app
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

Ensure backend URL is correctly set in:

```
src/services/api.js
```

---

## Authentication Flow

1. User registers or logs in
2. Backend returns JWT token and user data
3. Token stored in localStorage
4. Axios attaches token to all requests
5. Protected routes require valid token
6. Unauthorized access redirects to login

---

## Core Features

### 1. Quiz System

* Users can view available quizzes
* Questions are displayed one at a time
* Navigation between questions supported
* Answers stored locally during attempt
* Submission sends answers to backend
* Score calculated only on backend

---

### 2. Timer Feature

* Each quiz can have a custom time limit
* Admin defines time during quiz creation
* Timer is stored in database as `timeLimit` (seconds)

Frontend behavior:

* Timer displays in MM:SS format
* Countdown starts when quiz begins
* Timer persists on page refresh
* When timer reaches zero:

  * Quiz is automatically submitted

If no time limit is set:

* Quiz behaves normally without timer

---

### 3. Admin Functionality

* Admin users can create quizzes
* Can define:

  * Title
  * Description
  * Questions
  * Time limit

Admin role is assigned manually in database.

---

### 4. Quiz Attempt Flow

1. User selects quiz
2. Quiz loads via `/api/quizzes/:id`
3. User answers questions
4. On submit:

   * Answers sent as array of indices
5. Backend evaluates and returns result
6. User redirected to result page

---

### 5. Leaderboard

* Displays top users based on total score
* Supports global ranking
* Handles empty state gracefully

---

## API Endpoints

### Authentication

* POST `/api/auth/register`
* POST `/api/auth/login`
* GET `/api/auth/me`

### Quiz

* GET `/api/quizzes`
* GET `/api/quizzes/:id`
* POST `/api/quizzes` (admin)
* PUT `/api/quizzes/:id` (admin)
* DELETE `/api/quizzes/:id` (admin)

### Attempts

* POST `/api/attempts`
* GET `/api/attempts/my`

### Leaderboard

* GET `/api/leaderboard`
* GET `/api/leaderboard/quiz/:id`

---

## Data Flow

Admin:

```
Admin inputs timeLimit → frontend → backend → MongoDB
```

User:

```
Frontend fetches quiz → receives timeLimit → timer starts → auto-submit if needed
```

---

## Security Measures

* Password hashing using bcrypt
* JWT-based authentication
* Role-based access control (admin/user)
* Input validation using express-validator
* Rate limiting for API protection
* Helmet for HTTP security headers
* CORS configuration

---

## Error Handling

* Centralized error handler
* Consistent API response format
* Validation errors clearly returned
* Authentication errors handled gracefully

---

## Build for Production

Frontend:

```bash
npm run build
```

Backend:

* Set NODE_ENV=production
* Use process manager (PM2 recommended)

---

## Notes

* Score is always calculated on backend
* Correct answers are never exposed to frontend
* Timer logic does not affect scoring logic
* Application supports extensibility (analytics, badges, etc.)

---

## copyright
© UMNG
