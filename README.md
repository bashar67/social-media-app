# 📱 Social Media App API

A full-featured **RESTful Social Media Backend** built with **Node.js**, **Express**, **TypeScript**, and **MongoDB** — featuring real-time chat, friend systems, post feeds, media uploads, and JWT authentication.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js + TypeScript |
| Framework | Express v5 |
| Database | MongoDB (Mongoose) |
| Auth | JWT + Bcrypt |
| Real-time | Socket.IO |
| File Storage | AWS S3 (via AWS SDK v3) |
| Email | Nodemailer |
| Validation | Zod |
| Security | Helmet, CORS, express-rate-limit |

---

## ✨ Features

- 🔐 **Authentication** — Signup, login, email OTP confirmation, token-based sessions
- 👤 **User Profiles** — Profile image, cover image, friend requests
- 📝 **Posts & Feed** — Create posts, tag users, react (like/unlike), comment
- 💬 **Real-time Chat** — Direct messages and group chats via Socket.IO
- ☁️ **Media Uploads** — Images uploaded directly to AWS S3
- 🛡️ **Security** — Rate limiting, helmet headers, CORS, input validation

---

## 📁 Project Structure

```
social-media-app/
├── src/
│   ├── routes/         # Auth, User, Post, Chat routes
│   ├── controllers/    # Business logic
│   ├── models/         # Mongoose schemas
│   ├── middleware/     # Auth guards, upload handlers
│   ├── services/       # Email, S3, socket services
│   └── index.ts        # App entry point
├── dist/               # Compiled output
├── .env
├── tsconfig.json
└── package.json
```

---

## 🔧 Setup & Installation

```bash
# 1. Clone the repo
git clone https://github.com/your-username/social-media-app.git
cd social-media-app

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Start development server (TypeScript watch + Node watch)
npm run dev
```

### Environment Variables (`.env`)

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=your_region
S3_BUCKET_NAME=your_bucket
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

---

## 📡 API Reference

**Base URL:** `http://localhost:3000/api/v1`

All protected routes require the header:
```
Authorization: Bearer <token>
```

---

### 🔐 Auth

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/signup` | Register a new user |
| `POST` | `/auth/login` | Login and receive JWT |
| `PATCH` | `/auth/confirm-email` | Verify email with OTP |
| `PATCH` | `/auth/resend-confirm-email` | Resend OTP to email |

**Signup**
```json
POST /auth/signup
{
  "username": "john doe",
  "email": "john@example.com",
  "password": "123456",
  "confirmPassword": "123456"
}
```

**Login**
```json
POST /auth/login
{
  "email": "john@example.com",
  "password": "123456"
}
```

**Confirm Email**
```json
PATCH /auth/confirm-email
{
  "email": "john@example.com",
  "otp": "514648"
}
```

---

### 👤 User

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/user/get-profile` | Get current user profile | ✅ |
| `POST` | `/user/logout` | Logout (single or all sessions) | ✅ |
| `PATCH` | `/user/profile-image` | Upload profile picture | ✅ |
| `PATCH` | `/user/cover-images` | Upload cover image | ✅ |
| `POST` | `/user/:id/friend-request` | Send friend request | ✅ |

**Logout** (pass `"ALL"` to invalidate all sessions)
```json
POST /user/logout
{
  "flag": "ALL"
}
```

---

### 📝 Posts

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/post/` | Create a new post | ✅ |
| `GET` | `/post/` | Get all posts (feed) | ✅ |
| `PATCH` | `/post/:id/react?action=LIKE` | Like or unlike a post | ✅ |
| `POST` | `/post/:id/comment` | Add a comment to a post | ✅ |

**Create Post**
```json
POST /post/
{
  "content": "Hello world!",
  "tags": ["userId1", "userId2"]
}
```

**React to Post**
```
PATCH /post/:postId/react?action=LIKE
PATCH /post/:postId/react?action=UNLIKE
```

---

### 💬 Chat

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/user/:id/chat` | Get direct messages with a user | ✅ |
| `POST` | `/user/:id/chat` | Send a direct message | ✅ |
| `GET` | `/chat/group/:groupId` | Get group chat messages | ✅ |
| `POST` | `/chat/group` | Create a new group chat | ✅ |

**Create Group**
```json
POST /chat/group
{
  "participants": ["userId1"],
  "group": "My Group Name"
}
```

---

## 🛡️ Security

- **JWT** tokens with expiry for session management
- **Bcrypt** for password hashing
- **Helmet** for secure HTTP headers
- **express-rate-limit** to prevent brute-force attacks
- **Zod** for strict input validation on all endpoints
- **CORS** configured for frontend integration

---

## 👨‍💻 Author

**Bashar Yousri**
- GitHub: [@bashar-yousri](https://github.com/bashar67)
- LinkedIn: [linkedin.com/in/bashar-yousri](https://www.linkedin.com/in/bashar-yousri-330882234)

---

## 📄 License

This project is licensed under the **ISC License**.

---

> Built with ❤️ using Node.js, TypeScript, and MongoDB
