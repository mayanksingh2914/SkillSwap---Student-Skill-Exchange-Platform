# 🚀 SkillSwap — Setup Guide (Windows)

## Prerequisites

1. **Node.js** (v16 or higher) → https://nodejs.org/
2. **MongoDB** — either:
   - MongoDB Community Server locally → https://www.mongodb.com/try/download/community
   - OR use free MongoDB Atlas (cloud) → https://www.mongodb.com/atlas

---

## Step-by-Step Installation

### 1. Open the project folder in terminal (PowerShell or CMD)
```
cd E:\3.Personal\SkillSwap
```

### 2. Install root dependencies (concurrently)
```
npm install
```

### 3. Install backend dependencies
```
cd backend
npm install
cd ..
```

### 4. Install frontend dependencies
```
cd frontend
npm install
cd ..
```

### 5. Make sure MongoDB is running
If using local MongoDB, start it:
```
# In a separate terminal:
mongod
```

If using MongoDB Atlas, copy your connection string and update `backend/.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/skillswap
```

---

## Running the Project

### Option A: Run both simultaneously (recommended)
```
npm start
```
This starts:
- **Backend** at http://localhost:5000
- **Frontend** at http://localhost:3000

### Option B: Run separately (two terminals)
**Terminal 1 — Backend:**
```
cd backend
npm start
```

**Terminal 2 — Frontend:**
```
cd frontend
npm start
```

---

## Environment Files

### `backend/.env` (already created)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillswap
JWT_SECRET=skillswap_super_secret_jwt_key_2024
FRONTEND_URL=http://localhost:3000
```

### `frontend/.env` (already created)
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
SKIP_PREFLIGHT_CHECK=true
GENERATE_SOURCEMAP=false
```

---

## Troubleshooting Common Errors

### ❌ `npm error Missing script: "start"`
**Fix:** You ran `npm start` in the root before installing. Run these first:
```
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
npm start
```

### ❌ MongoDB connection error
**Fix:** Make sure MongoDB is running. Start it with `mongod` in a separate terminal.
Or update `MONGODB_URI` in `backend/.env` to your MongoDB Atlas URL.

### ❌ `Cannot GET /api/...` from frontend
**Fix:** Make sure the backend is running on port 5000 AND `frontend/.env` has:
```
REACT_APP_API_URL=http://localhost:5000
```
Then restart the frontend.

### ❌ CORS errors in browser console
**Fix:** The backend `.env` `FRONTEND_URL` must match exactly where your frontend runs.
Default is `http://localhost:3000`. If it runs on 3001, update accordingly.

### ❌ `nodemon: command not found`
**Fix:** nodemon is a devDependency, so use:
```
cd backend
npx nodemon server.js
```
Or just use `node server.js` for production.

### ❌ Port 3000 already in use
**Fix:** Kill the process or let React pick another port (press Y when prompted).

### ❌ Images not showing after upload
**Fix:** The backend serves uploaded files at `http://localhost:5000/uploads/`. Make sure both servers are running and `frontend/.env` has `REACT_APP_API_URL=http://localhost:5000`.

---

## Project Structure Quick Reference

```
SkillSwap/
├── package.json          ← Root (run npm start here)
├── backend/
│   ├── .env              ← Backend config
│   ├── server.js         ← Main backend file
│   └── ...
└── frontend/
    ├── .env              ← Frontend config
    └── src/
        └── ...
```
