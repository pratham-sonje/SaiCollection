# Sai Collection — Full-Stack Men’s Fashion E-Commerce, WhatsApp Ordering & Admin Panel

A complete, production-ready men's fashion e-commerce platform built for **Sai Collection** (`College Stop, Gilankar Nagar, Malegaon (Nashik)`), featuring:
1. **Customer-Facing Luxury Storefront** (React + Vite + Tailwind CSS + Framer Motion)
2. **Direct WhatsApp Ordering System** (Single-product and multi-product bag ordering via `https://wa.me/...`)
3. **Non-Technical Store Owner Admin Dashboard** (`/admin/login` & `/admin/dashboard`) backed by **Node.js, Express, MongoDB (Mongoose), JWT HTTP-only cookies, bcrypt, and Cloudinary**.

---

## Architecture Overview

- **Frontend (`/`):** Static React + Vite application deployable to **GitHub Pages** via `.github/workflows/deploy.yml`. Communicates with the backend API via `VITE_API_URL` (falls back gracefully to sample catalog data when offline).
- **Backend (`/backend`):** REST API with Express.js, MongoDB Atlas / local MongoDB, HTTP-only JWT cookie authentication, `bcrypt` password hashing, and Cloudinary multi-image uploads.

> **Security Note:** GitHub Pages hosts static files only. Deploy the `/backend` Express server separately (e.g., Render, Railway, or VPS) with MongoDB Atlas and Cloudinary, and set `VITE_API_URL` when building the frontend.

---

## Local Setup

### 1. Backend Setup (`/backend`)

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with:
- `MONGODB_URI` (MongoDB Atlas connection string or local MongoDB)
- `JWT_SECRET` (long random secret string)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `ADMIN_EMAIL` & `ADMIN_PASSWORD` (for initial owner login)
- `FRONTEND_URLS=http://localhost:5173`

Seed initial admin, 11 categories, store settings, and sample products:

```bash
npm run seed
npm run dev
```

### 2. Frontend Setup (Root)

```bash
cp .env.example .env
npm install
npm run dev
```

- Customer Storefront: `http://localhost:5173`
- Admin Login: `http://localhost:5173/admin/login`
- Admin Dashboard: `http://localhost:5173/admin/dashboard`

---

## GitHub Pages Deployment

1. Push your repository to `main` on GitHub.
2. Under **Settings → Secrets and variables → Actions → Variables**, optionally add `VITE_API_URL` pointing to your deployed Node.js backend (e.g., `https://sai-collection-api.onrender.com/api`).
3. Under **Settings → Pages**, select **GitHub Actions** as the source.
4. `.github/workflows/deploy.yml` builds and publishes `./dist` automatically.
