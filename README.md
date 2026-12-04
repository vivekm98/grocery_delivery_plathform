# 🛒 Grocify — AI-Powered Express Grocery Delivery Platform

A full-stack grocery delivery web application built with **React + Vite**, **Django REST Framework**, **Supabase (PostgreSQL & Object Storage)**, **Upstash Redis**, and **Google Gemini AI**.

## 🌐 Live Links
- **Storefront (Vercel)**: https://grocify-iota-coral.vercel.app
- **Backend API (Render)**: https://grocery-delivery-plathform.onrender.com/api/
- **API Documentation (Swagger)**: https://grocery-delivery-plathform.onrender.com/api/docs/

---

## 🏗️ Architecture

```mermaid
flowchart LR
    User["User (Desktop & Mobile)"] --> FE["React + Vite (Vercel)"]
    FE -->|"REST API + JWT"| BE["Django REST Framework (Render)"]
    BE -->|"ORM"| DB["Supabase PostgreSQL"]
    BE -->|"Media"| ST["Supabase Storage (grocify-media)"]
    BE -->|"Caching & Throttles"| RD["Upstash Redis"]
    BE -->|"Recipe & Ingredient AI"| AI["Google Gemini (gemini-3.5-flash-lite)"]
```

---

## ✨ Key Features

- **Modern Storefront & Quick View**:
  - **109 groceries** across **7 categories** (*Fresh Fruits, Organic Vegetables, Dairy & Eggs, Meat & Seafood, Beverages, Pantry & Essentials, Bakery & Snacks*) and **3 promotional hero posters**.
  - Search, category filtering, price/name sorting, 16-item server-side pagination, and smooth scroll-reveal animations.
  - **Quick View Modal & Reviews**: Floating star-rating pills (`avg_rating`, `review_count`) and quick-view previews backed by **327 customer reviews** (`GET/POST /api/products/<id>/reviews/`).
- **🤖 Gemini AI Recipe & Cart Assistant (`POST /api/assistant/chat/`)**:
  - Understands direct cart commands (e.g. `"add 2 tomato"`) and recipe requests (e.g. `"I want to make masala chai"`, `"how to make chicken"`).
  - Matches AI-suggested ingredients against live PostgreSQL `Product` records (with plural & alias resolution) and supports 1-click **Add All Available**, **Save Recipe**, and **Create Subscription**.
  - Gracefully falls back to database keyword search if the AI service is unavailable.
- **📖 Personal Recipe Book (`/recipes`) & Multi-Product Subscriptions (`/subscriptions`)**:
  - Create custom recipes or save AI-generated recipes (`UserRecipe`), add all recipe ingredients to cart, or pre-fill a **Weekly / Monthly** auto-delivery subscription plan.
- **💳 Cart, Grocify Pay Checkout & Live Order Tracking**:
  - Unit-aware cart & checkout (`kg`, `litre`, `pack`, `piece`) with stock validation and atomic `select_for_update()` order placement.
  - **Grocify Pay Modal**: Supports **Cash on Delivery**, **UPI** (GPay, PhonePe, Paytm, BHIM handle validation), and **Debit / Credit Card** (Luhn check, expiry & CVV validation).
  - **Orders (`/orders`)**: 2-column overview layout, 4-step progress tracker (*Pending → Processing → Shipped → Delivered*), printable/PDF receipts, and 1-click `Pending` order cancellation with stock restoration.
- **🔐 Authentication, Security & Caching**:
  - `SimpleJWT` access + rotating/blacklisted refresh tokens, per-IP rate throttling (`register`, `otp`, `login`, `assistant`), strict `request.user` ownership scoping (IDOR protection), production security headers (`DEBUG=False`), and Redis caching for categories, posters, and products with automatic invalidation.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router v7, Axios, Bootstrap 5, Lucide Icons |
| **Backend** | Python, Django 5, Django REST Framework, SimpleJWT, `drf-spectacular`, Gunicorn, WhiteNoise |
| **Database & Storage** | Supabase PostgreSQL, Supabase Storage (`grocify-media`), Pillow |
| **Caching & AI** | Upstash Redis (`django-redis`), Google Gemini (`gemini-3.5-flash-lite`) |

---

## 🚀 Local Setup

### 1. Backend (Django)
```powershell
cd backend
python -m venv env
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_groceries
python manage.py seed_reviews
python manage.py runserver
```

**Environment Variables (`backend/.env`)**:
- `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`
- `DATABASE_URL`, `REDIS_URL`
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`
- `GEMINI_API_KEY`

### 2. Frontend (React + Vite)
```powershell
cd frontend-react
npm install
npm run dev
```

**Environment Variables (`frontend-react/.env`)**:
- `VITE_API_BASE_URL=http://127.0.0.1:8000/api`

---

## 🧪 Verification

```powershell
# Backend tests
.\backend\env\Scripts\python.exe backend\manage.py test api

# Frontend production build
npm --prefix frontend-react run build
```
