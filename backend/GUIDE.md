# 🧠 Quiz App Backend — Complete Guide

> **Stack**: Node.js · Express.js · MongoDB (Mongoose) · JWT · bcrypt

---

## 📋 Table of Contents

1. [Project Structure](#project-structure)
2. [Setup & Configuration](#setup--configuration)
3. [Environment Variables](#environment-variables)
4. [Architecture Overview](#architecture-overview)
5. [Database Models](#database-models)
6. [Authentication Flow](#authentication-flow)
7. [API Reference](#api-reference)
8. [Business Logic Deep Dive](#business-logic-deep-dive)
9. [Middleware Chain](#middleware-chain)
10. [Error Handling Strategy](#error-handling-strategy)
11. [Security Measures](#security-measures)
12. [Sample API Requests](#sample-api-requests)

---

## Project Structure

```
quiz-backend/
│
├── server.js                  # Entry point — loads env, connects DB, starts server
├── app.js                     # Express app — middleware, routes, 404, error handler
├── package.json
├── .env.example               # Copy to .env and fill in values
│
├── config/
│   └── db.js                  # MongoDB connection via Mongoose
│
├── models/
│   ├── User.js                # User schema (name, email, password, role, totalScore)
│   ├── Quiz.js                # Quiz schema (title, description, questions[])
│   └── Attempt.js             # Attempt schema (userId, quizId, answers[], score)
│
├── controllers/
│   ├── authController.js      # register, login, getMe
│   ├── quizController.js      # createQuiz, getAllQuizzes, getQuizById, update, delete
│   ├── attemptController.js   # submitAttempt, getMyAttempts, getAttemptsByQuiz
│   └── leaderboardController.js # getLeaderboard, getQuizLeaderboard
│
├── routes/
│   ├── authRoutes.js          # /api/auth/*
│   ├── quizRoutes.js          # /api/quizzes/*
│   ├── attemptRoutes.js       # /api/attempts/*
│   └── leaderboardRoutes.js   # /api/leaderboard/*
│
├── middleware/
│   ├── auth.js                # protect (JWT check) + authorize (role check)
│   ├── validate.js            # express-validator result checker
│   └── errorHandler.js        # Global error handler (maps errors to HTTP responses)
│
└── utils/
    ├── generateToken.js       # Creates signed JWTs
    └── apiResponse.js         # successResponse() and errorResponse() helpers
```

---

## Setup & Configuration

### Prerequisites

- Node.js >= 18
- MongoDB (local or [Atlas](https://www.mongodb.com/atlas))

### Step 1 — Install dependencies

```bash
cd quiz-backend
npm install
```

### Step 2 — Configure environment

```bash
cp .env.example .env
```

Then open `.env` and fill in your values (see [Environment Variables](#environment-variables) below).

### Step 3 — Create your first admin user

The registration API always creates users with `role: "user"` to prevent privilege escalation. To create an admin, use the MongoDB shell or a GUI like Compass after registering:

```js
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

### Step 4 — Run the server

```bash
# Development (auto-restarts on file change)
npm run dev

# Production
npm start
```

Server starts at: `http://localhost:5000`

Health check: `GET http://localhost:5000/health`

---

## Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PORT` | No | Server port (default: 5000) | `5000` |
| `NODE_ENV` | No | Environment mode | `development` / `production` |
| `MONGO_URI` | **Yes** | MongoDB connection string | `mongodb://localhost:27017/quizapp` |
| `JWT_SECRET` | **Yes** | Secret for signing JWTs (min 32 chars) | `super_secret_key_...` |
| `JWT_EXPIRE` | No | Token expiry (default: 7d) | `7d` / `24h` |
| `BCRYPT_SALT_ROUNDS` | No | bcrypt cost factor (default: 12) | `12` |
| `ALLOWED_ORIGINS` | No | Comma-separated CORS origins | `http://localhost:3000` |

> ⚠️ **Never commit `.env` to version control.** Only `.env.example` should be committed.

---

## Architecture Overview

```
Request
   │
   ▼
[ Express Router ]          ← Routes map URLs to middleware chains
   │
   ▼
[ Rate Limiter ]            ← express-rate-limit per route group
   │
   ▼
[ express-validator ]       ← Input validation rules (on guarded routes)
   │
   ▼
[ validate middleware ]     ← Checks validator results → 400 if invalid
   │
   ▼
[ protect middleware ]      ← Verifies JWT → attaches req.user
   │
   ▼
[ authorize middleware ]    ← Checks req.user.role against allowed roles
   │
   ▼
[ Controller ]              ← Business logic: DB queries, calculations
   │
   ▼
[ apiResponse helpers ]     ← Standardized JSON response shape
   │
   ▼
Response sent to client

         (on any error → next(error))
                  │
                  ▼
        [ errorHandler middleware ]   ← Maps all errors to clean JSON
```

---

## Database Models

### User Model

```
users collection
├── name          String   (2–50 chars)
├── email         String   unique, lowercase, validated
├── password      String   bcrypt hashed, excluded from queries by default
├── role          String   "user" | "admin"  (default: "user")
├── totalScore    Number   default 0, incremented on each quiz attempt
├── createdAt     Date     auto-managed by timestamps: true
└── updatedAt     Date     auto-managed by timestamps: true
```

**Key behaviors:**
- `password` has `select: false` — never returned in queries unless explicitly `.select('+password')`
- `pre('save')` hook hashes password only when it's modified (prevents double-hashing)
- `comparePassword(candidate)` instance method uses `bcrypt.compare` for safe comparison
- `toJSON` transform strips `password` and `__v` from all responses

---

### Quiz Model

```
quizzes collection
├── title         String   (3–100 chars)
├── description   String   (max 500 chars)
├── questions     Array of sub-documents
│   ├── _id           ObjectId   auto-generated
│   ├── questionText  String     (min 5 chars)
│   ├── options       [String]   exactly 4 options
│   └── correctAnswer Number     0–3 (index into options array)
├── createdBy     ObjectId  ref → User (admin)
├── isActive      Boolean   default true (soft delete support)
├── createdAt     Date
└── updatedAt     Date
```

**Key behaviors:**
- `correctAnswer` is stored as a **0-based index** (0 = first option, 3 = fourth option)
- When listing or fetching quizzes for users, `correctAnswer` is **excluded** via `.select('-questions.correctAnswer')` — answer validation happens server-side
- `isActive: false` = soft-deleted (attempts history preserved, quiz invisible to users)
- Virtual `questionCount` computed on the fly

---

### Attempt Model

```
attempts collection
├── userId        ObjectId   ref → User
├── quizId        ObjectId   ref → Quiz
├── answers       [Number]   array of selected option indices (0–3 per question)
├── score         Number     count of correct answers
├── totalQuestions Number    snapshot of question count at attempt time
├── createdAt     Date
└── updatedAt     Date
```

**Key behaviors:**
- `answers[i]` maps to `quiz.questions[i]` — same positional index
- `score` and `totalQuestions` are stored as a snapshot at submit time (quiz may change later)
- One user can have many attempts for the same quiz (no uniqueness constraint)
- Virtual `percentage` = `round((score / totalQuestions) * 100)`

---

## Authentication Flow

### Registration

```
POST /api/auth/register
        │
        ├── 1. express-validator checks name, email, password format
        ├── 2. validate middleware checks results → 400 if invalid
        ├── 3. Controller: check for existing email → 409 if duplicate
        ├── 4. User.create({ name, email, password, role: 'user' })
        │        └── pre('save') hook: bcrypt.hash(password, 12)
        ├── 5. generateToken(user._id) → signed JWT
        └── 6. Return { user: {...}, token }
```

### Login

```
POST /api/auth/login
        │
        ├── 1. Validate email + password fields
        ├── 2. User.findOne({ email }).select('+password')
        │        └── explicitly fetch password (excluded by default)
        ├── 3. user.comparePassword(submitted) → bcrypt.compare
        │        └── Returns 401 with generic "Invalid email or password" on mismatch
        │            (same message for wrong email OR wrong password — security best practice)
        ├── 4. generateToken(user._id)
        └── 5. Return { user: {...}, token }
```

### Protecting Routes

```
Every protected request:
        │
        ├── Extract token from "Authorization: Bearer <token>" header
        ├── jwt.verify(token, JWT_SECRET)
        │       ├── TokenExpiredError → 401
        │       └── JsonWebTokenError → 401
        ├── User.findById(decoded.id) — confirms user still exists
        └── req.user = user → passed to controller
```

### Role Authorization

```
authorize('admin') middleware:
        │
        ├── req.user must exist (protect ran first)
        ├── Check req.user.role === 'admin'
        └── If not → 403 Forbidden with role info
```

---

## API Reference

### Auth Routes

| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| POST | `/api/auth/register` | None | `{name, email, password}` | Create account |
| POST | `/api/auth/login` | None | `{email, password}` | Login, get JWT |
| GET | `/api/auth/me` | Bearer | — | Get own profile |

### Quiz Routes

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/quizzes` | Bearer | Admin | Create quiz |
| GET | `/api/quizzes` | Bearer | Any | List quizzes (paginated) |
| GET | `/api/quizzes/:id` | Bearer | Any | Get quiz (no correct answers) |
| PUT | `/api/quizzes/:id` | Bearer | Admin | Update quiz |
| DELETE | `/api/quizzes/:id` | Bearer | Admin | Soft-delete quiz |

Query params for GET list: `?page=1&limit=10`

### Attempt Routes

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/attempts` | Bearer | Any | Submit quiz attempt |
| GET | `/api/attempts/my` | Bearer | Any | My attempt history |
| GET | `/api/attempts/quiz/:quizId` | Bearer | Admin | All attempts for a quiz |

### Leaderboard Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/leaderboard` | Bearer | Global top users by totalScore |
| GET | `/api/leaderboard/quiz/:quizId` | Bearer | Top scorers for one quiz |

Query params: `?limit=10` (max 100 for global, max 50 for per-quiz)

---

## Business Logic Deep Dive

### Quiz Attempt Scoring — Step by Step

```
POST /api/attempts
Body: { quizId: "abc123", answers: [0, 2, 1, 3] }

Step 1 — Fetch quiz WITH correctAnswers (server-side only)
  quiz.questions = [
    { questionText: "Q1", options: [...], correctAnswer: 0 },
    { questionText: "Q2", options: [...], correctAnswer: 2 },
    { questionText: "Q3", options: [...], correctAnswer: 3 },  ← user answered 1 (wrong)
    { questionText: "Q4", options: [...], correctAnswer: 3 },
  ]

Step 2 — Validate answers array length
  answers.length (4) === quiz.questions.length (4) ✅

Step 3 — Compare each answer
  Index 0: answers[0]=0 === correctAnswer=0  ✅ score++
  Index 1: answers[1]=2 === correctAnswer=2  ✅ score++
  Index 2: answers[2]=1 !== correctAnswer=3  ❌
  Index 3: answers[3]=3 === correctAnswer=3  ✅ score++

  Final score = 3 out of 4

Step 4 — Save Attempt document
  { userId, quizId, answers: [0,2,1,3], score: 3, totalQuestions: 4 }

Step 5 — Update User.totalScore atomically
  User.findByIdAndUpdate(userId, { $inc: { totalScore: 3 } })
  → Uses $inc (atomic) — safe even with concurrent requests

Step 6 — Return result
  {
    attempt: { score: 3, totalQuestions: 4, percentage: 75 },
    results: [
      { questionIndex: 0, isCorrect: true, selectedAnswerText: "Paris", correctAnswerText: "Paris" },
      { questionIndex: 1, isCorrect: true, ... },
      { questionIndex: 2, isCorrect: false, selectedAnswerText: "Berlin", correctAnswerText: "Rome" },
      { questionIndex: 3, isCorrect: true, ... }
    ]
  }
```

### Leaderboard Query

```
Global Leaderboard:
  User.find({ totalScore: { $gt: 0 } })
      .sort({ totalScore: -1 })
      .limit(10)
  + Count users above current user to compute their rank

Per-Quiz Leaderboard (Aggregation Pipeline):
  1. $match   → filter by quizId
  2. $group   → group by userId, take MAX score (best attempt)
  3. $sort    → descending by bestScore
  4. $limit   → top N
  5. $lookup  → join with users collection for name/email
  6. $project → compute percentage, clean output
```

---

## Middleware Chain

### Full chain for `POST /api/attempts`:

```
1.  helmet()                  → sets security HTTP headers
2.  cors()                    → validates origin
3.  express.json()            → parses JSON body into req.body
4.  apiLimiter                → checks request rate per IP
5.  submitAttemptValidation   → express-validator rules run
6.  validate                  → checks validationResult → 400 or next()
7.  protect                   → verifies JWT → sets req.user
8.  submitAttempt controller  → business logic
9.  (on error) → errorHandler → maps to clean JSON response
```

### Full chain for `POST /api/quizzes` (admin only):

```
1–4. Same as above (helmet, cors, json, limiter)
5.   createQuizValidation     → validates title, description, questions array
6.   validate                 → 400 or next()
7.   protect                  → verifies JWT → sets req.user
8.   authorize('admin')       → checks req.user.role === 'admin' → 403 or next()
9.   createQuiz controller    → saves quiz with createdBy: req.user._id
```

---

## Error Handling Strategy

All errors are funneled through the global `errorHandler` middleware in `app.js`. Controllers never call `res.status(...).json(...)` directly on errors — they call `next(error)`.

### Error Mapping Table

| Error Type | HTTP Status | Cause |
|-----------|------------|-------|
| Mongoose `ValidationError` | 400 | Schema validation failed |
| Mongoose `CastError` | 400 | Invalid ObjectId format in URL param |
| MongoDB code `11000` | 409 | Duplicate unique field (e.g., email) |
| `JsonWebTokenError` | 401 | Malformed or tampered token |
| `TokenExpiredError` | 401 | Token past expiry date |
| Custom `errorResponse` | varies | Explicit business logic errors |
| All others | 500 | Unexpected server error |

### Consistent Response Shape

**Success:**
```json
{
  "success": true,
  "message": "Quiz created successfully",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

---

## Security Measures

| Measure | Implementation | Purpose |
|---------|---------------|---------|
| Password hashing | `bcryptjs` with 12 salt rounds | Passwords never stored in plaintext |
| JWT signing | `jsonwebtoken` with secret | Stateless auth, tamper-proof |
| Password excluded from queries | `select: false` on schema | Prevents accidental exposure |
| Generic auth error messages | Same message for wrong email/password | Prevents user enumeration |
| Role elevation blocked | Registration forces `role: 'user'` | Admin only via DB |
| Helmet headers | `helmet()` middleware | XSS, clickjacking, MIME sniffing |
| Rate limiting | `express-rate-limit` (20 auth / 200 api per 15min) | Brute-force protection |
| Body size limit | `express.json({ limit: '10kb' })` | Prevents large payload attacks |
| Input validation | `express-validator` on all write endpoints | Prevents bad data and injection |
| Correct answers hidden | `.select('-questions.correctAnswer')` | Prevents cheating |
| Atomic score update | MongoDB `$inc` | Race condition safe |
| CORS whitelist | `ALLOWED_ORIGINS` env var in production | Cross-origin request control |

---

## Sample API Requests

### Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice",
    "email": "alice@example.com",
    "password": "secret123"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "secret123"
  }'
```

### Create Quiz (Admin)

```bash
curl -X POST http://localhost:5000/api/quizzes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{
    "title": "General Knowledge",
    "description": "Test your general knowledge",
    "questions": [
      {
        "questionText": "What is the capital of France?",
        "options": ["Berlin", "Madrid", "Paris", "Rome"],
        "correctAnswer": 2
      },
      {
        "questionText": "Which planet is closest to the Sun?",
        "options": ["Venus", "Mercury", "Earth", "Mars"],
        "correctAnswer": 1
      }
    ]
  }'
```

### Submit Attempt

```bash
curl -X POST http://localhost:5000/api/attempts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <USER_TOKEN>" \
  -d '{
    "quizId": "<QUIZ_ID>",
    "answers": [2, 1]
  }'
```

### Get Leaderboard

```bash
curl http://localhost:5000/api/leaderboard?limit=5 \
  -H "Authorization: Bearer <TOKEN>"
```

---

## Running in Production

```bash
# Set NODE_ENV
export NODE_ENV=production

# Use a process manager like PM2
npm install -g pm2
pm2 start server.js --name quiz-api
pm2 save
pm2 startup
```

> For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.
> Set `ALLOWED_ORIGINS` to your frontend domain(s).
> Use a strong, randomly generated `JWT_SECRET` (minimum 32 characters).

---

*Built with ❤️ using Node.js, Express, MongoDB, and JWT.*
