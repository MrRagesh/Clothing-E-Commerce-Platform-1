# 🛍️ ThreadCraft — Production-Ready Clothing E-Commerce Platform

A complete, multi-page clothing e-commerce platform built with React, Node.js, MongoDB Atlas, and Stripe.

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start (Local Dev)](#quick-start)
- [Environment Variables](#environment-variables)
- [Razorpay Setup (India/INR)](#razorpay-setup)
- [MongoDB Atlas Setup](#mongodb-setup)
- [Admin Setup](#admin-setup)
- [Deployment Guide](#deployment)
- [API Reference](#api-reference)

---

## ✨ Features

### Customer Features
- 🏠 Beautiful landing page with hero, featured products, categories, trending, testimonials & newsletter
- 🛒 Full shopping cart (add, remove, update quantities)
- 🔍 Product search, filter (category, size, price), sort & paginate
- 📦 Order placement with Razorpay payment (INR)
- 👤 User auth (JWT), profile management, order history
- ❤️ Wishlist
- ⭐ Product reviews & ratings
- 🤖 AI Chatbot (product search + FAQ)
- 📱 Fully mobile-responsive

### Admin Features
- 📊 Dashboard with revenue stats & top products
- 🗂️ Product CRUD (add/edit/delete)
- 📋 Order management & status updates
- 👥 User management (activate/deactivate)
- 🌱 Demo data seeder

---

## 🧱 Tech Stack

| Layer      | Technology |
|------------|-----------|
| Frontend   | React 18, Vite, Tailwind CSS, Framer Motion |
| Backend    | Node.js, Express.js, REST API |
| Database   | MongoDB Atlas (Mongoose) |
| Auth       | JWT (JSON Web Tokens) |
| Payment    | Razorpay (INR support) |
| Routing    | React Router v6 |
| HTTP       | Axios |

---

## 📁 Project Structure

```
threadcraft/
├── client/                      # React frontend (Vite)
│   └── src/
│       ├── components/
│       │   ├── layout/          # Navbar, Footer
│       │   ├── common/          # ProductCard, Spinner
│       │   └── chatbot/         # Chatbot widget
│       ├── pages/               # All 11 pages
│       ├── context/             # AuthContext, CartContext
│       ├── routes/              # ProtectedRoute, AdminRoute
│       └── services/            # Axios API service
│
└── server/                      # Node.js backend
    ├── controllers/             # Business logic
    ├── models/                  # Mongoose schemas
    ├── routes/                  # Express routes
    ├── middleware/              # Auth, error handler
    └── config/                  # DB connection
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm v9+
- MongoDB Atlas account (free tier)
- Razorpay test account

### 1. Clone & Install

```bash
git clone https://github.com/yourname/threadcraft.git
cd threadcraft

# Install all dependencies
npm install
cd client && npm install && cd ..
cd server && npm install && cd ..
```

### 2. Configure Environment Variables

**Server** — copy `server/.env.example` to `server/.env`:
```bash
cp server/.env.example server/.env
```

**Client** — copy `client/.env.example` to `client/.env`:
```bash
cp client/.env.example client/.env
```

Fill in your credentials (see [Environment Variables](#environment-variables) below).

### 3. Start Development Servers

```bash
# From root — starts both servers concurrently
npm run dev

# OR start individually:
npm run dev:server   # http://localhost:5000
npm run dev:client   # http://localhost:5173
```

### 4. Seed Demo Products

After starting, visit the Admin dashboard (`/admin`) and click **"Seed Demo Data"**, OR run:

```bash
curl -X POST http://localhost:5000/api/admin/seed \
  -H "Authorization: Bearer <admin_token>"
```

---

## 🔧 Environment Variables

### `server/.env`

```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas connection string
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/clothingstore?retryWrites=true&w=majority

# JWT — use a long random string in production
JWT_SECRET=change_this_to_a_64_char_random_string_in_production
JWT_EXPIRE=30d

# Stripe (India)
# Razorpay (India)
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...

# Frontend URL
CLIENT_URL=http://localhost:5173
```

---

## 💳 Razorpay Setup

### India-specific (INR) Configuration

1. Sign up at [razorpay.com](https://razorpay.com) and stay in **Test Mode**.
2. From your Razorpay Dashboard → **Settings → API Keys**, generate test keys.
3. Copy the Key ID to `RAZORPAY_KEY_ID` (in server) and `VITE_RAZORPAY_KEY_ID` (in client).
4. Copy the Key Secret to `RAZORPAY_KEY_SECRET` (in server).

### Test Transactions
Razorpay's test mode allows you to simulate successful and failed payments directly in the checkout popup (e.g., choosing "Success" from the test netbanking options).

---

## 🗄️ MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas/database) → Create free cluster
2. **Database Access** → Add user with read/write privileges
3. **Network Access** → Add IP `0.0.0.0/0` (or your specific IP)
4. **Connect** → Choose "Connect your application" → Copy connection string
5. Replace `<username>`, `<password>` in the connection string → paste in `MONGO_URI`

---

## 👑 Admin Setup

After registering a user, manually set their role to `admin` in MongoDB:

```javascript
// In MongoDB Atlas Data Explorer or Compass:
db.users.updateOne(
  { email: "admin@threadcraft.in" },
  { $set: { role: "admin" } }
)
```

Or use mongosh:
```bash
mongosh "your_connection_string"
use clothingstore
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

---

## 🌐 Deployment

### Option A: Railway (Recommended — Full-stack)

1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add **two services**: one for `/server`, one for `/client`
4. Set environment variables for each service
5. Railway auto-assigns URLs — update `CLIENT_URL` in server env

### Option B: Render (Free Tier)

**Backend on Render:**
1. New → Web Service → connect GitHub
2. Root directory: `server`
3. Build: `npm install`
4. Start: `npm start`
5. Add all env vars

**Frontend on Vercel:**
1. New project → import GitHub repo
2. Root directory: `client`
3. Framework: Vite
4. Add env: `VITE_API_URL=https://your-render-backend.onrender.com/api`

### Option C: VPS / DigitalOcean

```bash
# On server:
git clone https://github.com/yourname/threadcraft.git
cd threadcraft/server && npm install
cd ../client && npm install && npm run build

# Serve client build with Nginx
# Run server with PM2:
npm install -g pm2
cd server && pm2 start server.js --name threadcraft-api
```

**Nginx config:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /var/www/threadcraft/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 📡 API Reference

### Auth
| Method | Endpoint              | Access | Description     |
|--------|-----------------------|--------|-----------------|
| POST   | /api/auth/register    | Public | Register user   |
| POST   | /api/auth/login       | Public | Login           |
| GET    | /api/auth/me          | Private| Get profile     |
| PUT    | /api/auth/me          | Private| Update profile  |
| POST   | /api/auth/wishlist/:id| Private| Toggle wishlist |

### Products
| Method | Endpoint                    | Access | Description        |
|--------|-----------------------------|--------|--------------------|
| GET    | /api/products               | Public | List with filters  |
| GET    | /api/products/:id           | Public | Single product     |
| GET    | /api/products/:id/related   | Public | Related products   |
| POST   | /api/products/:id/review    | Private| Add review        |
| POST   | /api/products               | Admin  | Create product     |
| PUT    | /api/products/:id           | Admin  | Update product     |
| DELETE | /api/products/:id           | Admin  | Delete product     |

### Cart
| Method | Endpoint           | Access  | Description   |
|--------|--------------------|---------|---------------|
| GET    | /api/cart          | Private | Get cart      |
| POST   | /api/cart          | Private | Add item      |
| PUT    | /api/cart/:itemId  | Private | Update qty    |
| DELETE | /api/cart/:itemId  | Private | Remove item   |
| DELETE | /api/cart/clear    | Private | Clear cart    |

### Orders
| Method | Endpoint                  | Access  | Description        |
|--------|---------------------------|---------|---------------------|
| POST   | /api/orders               | Private | Create order        |
| GET    | /api/orders               | Private | My orders           |
| GET    | /api/orders/:id           | Private | Single order        |
| GET    | /api/orders/admin/all     | Admin   | All orders          |
| PUT    | /api/orders/:id/status    | Admin   | Update status       |

### Payment
| Method | Endpoint                     | Access  | Description         |
|--------|------------------------------|---------|---------------------|
| GET    | /api/payment/config          | Public  | Get Razorpay key    |
| POST   | /api/payment/initiate        | Private | Create Razorpay order|
| POST   | /api/payment/verify          | Private | Verify payment      |

### Chatbot
| Method | Endpoint       | Access | Description    |
|--------|----------------|--------|----------------|
| POST   | /api/chatbot   | Public | Chat message   |

### Admin
| Method | Endpoint                      | Access | Description       |
|--------|-------------------------------|--------|-------------------|
| GET    | /api/admin/stats              | Admin  | Dashboard stats   |
| GET    | /api/admin/users              | Admin  | List users        |
| PUT    | /api/admin/users/:id/toggle   | Admin  | Toggle user status|
| POST   | /api/admin/seed               | Admin  | Seed demo data    |

---

## 🔒 Security Checklist

- [x] Passwords hashed with bcrypt (salt rounds: 12)
- [x] JWT tokens for authentication
- [x] Protected routes (middleware)
- [x] Role-based access control (user/admin)
- [x] Input validation (express-validator)
- [x] Razorpay signature verification (HMAC SHA256)
- [x] CORS configured to allowed origins only
- [x] Environment variables (no hardcoded secrets)
- [ ] Rate limiting (add `express-rate-limit` for production)
- [ ] Helmet.js (add for HTTP headers in production)
- [ ] HTTPS (required for Stripe in production)

---

## 🤖 Extending the AI Chatbot

The chatbot currently uses rule-based logic. To upgrade to full AI (OpenAI):

```bash
cd server && npm install openai
```

In `server/controllers/chatbotController.js`, replace the logic with:

```javascript
const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

exports.chat = async (req, res, next) => {
  const { message, history = [] } = req.body;
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are ThreadBot, a helpful fashion assistant for ThreadCraft clothing store. Help customers with product recommendations, sizing, shipping, and returns.' },
      ...history,
      { role: 'user', content: message }
    ]
  });
  res.json({ success: true, reply: completion.choices[0].message.content });
};
```

---

## 📊 Pages Summary

| Route              | Page             | Access    |
|--------------------|------------------|-----------|
| `/`                | Home             | Public    |
| `/shop`            | Shop             | Public    |
| `/product/:id`     | Product Detail   | Public    |
| `/cart`            | Cart             | Protected |
| `/checkout`        | Checkout         | Protected |
| `/order-success`   | Order Success    | Protected |
| `/login`           | Login            | Public    |
| `/signup`          | Sign Up          | Public    |
| `/dashboard`       | User Dashboard   | Protected |
| `/admin`           | Admin Dashboard  | Admin     |
| `/about`           | About            | Public    |
| `/contact`         | Contact          | Public    |

---

## 🙏 License

MIT — Free to use for personal and commercial projects.

---

Built with ❤️ for the Indian fashion market 🇮🇳 | [ThreadCraft](https://threadcraft.in)
