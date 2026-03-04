
# ⚡ SkillSwap — Student Skill Exchange Platform

A full-stack MERN application where students exchange skills with each other. Built with a dark, futuristic design aesthetic.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, Socket.io-client |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Real-time | Socket.io |
| Styling | Custom CSS with Google Fonts (Syne + DM Sans) |

---

## 📁 Project Structure

```
skillswap/
├── backend/
│   ├── models/         # Mongoose schemas (User, Exchange, Message, Rating)
│   ├── routes/         # Express API routes
│   ├── middleware/     # JWT auth middleware
│   ├── server.js       # Entry point with Socket.io
│   └── .env            # Environment variables
└── frontend/
    └── src/
        ├── context/    # React Context (Auth)
        ├── pages/      # All page components
        ├── components/ # Layout, shared components
        └── App.js      # Routes
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16
- MongoDB running locally (or use MongoDB Atlas)

### 1. Clone & Install

```bash
# Install all dependencies
npm run install-all
```

### 2. Configure Backend

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillswap
JWT_SECRET=your_super_secret_key_here
FRONTEND_URL=http://localhost:3000
```

### 3. Run Development

```bash
# Run both frontend + backend simultaneously
npm run dev

# Or individually:
npm run dev:backend   # Backend on port 5000
npm run dev:frontend  # Frontend on port 3000
```

---

## 🔧 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & get JWT |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users (with search & filter) |
| GET | `/api/users/me` | Get current user |
| GET | `/api/users/:id` | Get user profile + ratings |
| PUT | `/api/users/me` | Update profile |
| POST | `/api/users/upload-photo` | Upload profile photo |

### Exchanges
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/exchanges` | Send exchange request |
| GET | `/api/exchanges` | Get exchanges (filter by status/type) |
| GET | `/api/exchanges/:id` | Get exchange details |
| PUT | `/api/exchanges/:id/status` | Accept/Reject/Complete/Cancel |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/:userId` | Get conversation |
| POST | `/api/messages` | Send message |

### Ratings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ratings` | Submit rating |
| GET | `/api/ratings/:userId` | Get user ratings |

### Skills
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/skills/categories` | Get skill categories |
| GET | `/api/skills/popular` | Get popular skills |

---

## ✨ Features

### 👤 User Module
- [x] JWT-based Registration & Login
- [x] Profile with bio, university, year
- [x] Skills offered (with level + category)
- [x] Skills wanted (with priority)
- [x] Profile photo upload

### 🔍 Skill Marketplace
- [x] Browse all students
- [x] Real-time search by name/university/skill
- [x] Filter by skill category
- [x] Pagination
- [x] Student cards with skills and ratings

### 🔄 Skill Exchange Requests
- [x] Send exchange request with custom skill details
- [x] Accept/Reject requests
- [x] Cancel pending requests
- [x] Mark exchanges as completed
- [x] Track all exchanges (sent/received/all)

### 💬 Chat System
- [x] Real-time messaging via Socket.io
- [x] Message persistence in MongoDB
- [x] Typing indicators
- [x] Online user tracking

### ⭐ Rating & Feedback
- [x] 5-star overall rating
- [x] Category ratings (Communication, Skill Level, Reliability)
- [x] Written feedback
- [x] Rating aggregation on user profiles
- [x] Review display on profiles

---

## 🎨 Design System

The platform uses a custom dark design system with:
- **Colors:** Deep purple accent, cyan highlight, dark backgrounds
- **Fonts:** Syne (display) + DM Sans (body)
- **Components:** Cards, Badges, Skill Tags, Avatars, Modals, Tabs
- **Animations:** CSS transitions, hover effects, loading states
- **Mobile:** Fully responsive with collapsible sidebar

---

## 🔮 Future Enhancements

- [ ] Email notifications for exchange requests
- [ ] Video call integration for sessions
- [ ] Calendar scheduling
- [ ] AI-powered skill matching
- [ ] Session recording/notes
- [ ] Group skill exchanges
- [ ] Cloudinary integration for photo hosting
- [ ] Push notifications

---

## 🤝 Contributing

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
=======

