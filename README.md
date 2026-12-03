# Grocify — Express Grocery Delivery Platform

A full-stack grocery delivery web application built with **React + Vite**, **Django REST Framework**, **Supabase (PostgreSQL + Storage)**, **Upstash Redis**, and **JWT Authentication**.

## Live Links
- **Frontend (Vercel)**: https://grocify-iota-coral.vercel.app
- **Backend API (Render)**: https://grocery-delivery-plathform.onrender.com/api/
- **Swagger API Docs**: https://grocery-delivery-plathform.onrender.com/api/docs/

## Key Features
- **Authentication & Profile**: Username/password registration & login with JWT (`SimpleJWT` access + rotating refresh + blacklist logout), rate throttling, and editable user profile (`/profile`) that auto-fills checkout.
- **Catalog & Search**: 58 seeded grocery items across 7 categories, 3 promotional hero posters, server-side pagination, category filtering, price/name sorting, and Amazon-style horizontal related products carousel.
- **Cloud Storage & Caching**: Product, category, and poster images stored permanently in **Supabase Storage** (`grocify-media`), with **Upstash Redis** caching and automatic Django signal invalidation.
- **Cart, Checkout & Orders**: Real-time navbar cart badge, stock validation, atomic `select_for_update()` checkout, Payment Method selection (*Cash on Delivery*, *UPI on Delivery*, *Demo Card*), Order History with status stepper, printable order receipts, and one-click `Pending` order cancellation (restoring stock).
- **Subscriptions & Support**: Weekly/monthly auto-delivery grocery subscriptions (`/subscriptions`) and a Help & Support center (`/support`) with FAQ accordion and validated contact form.

## Tech Stack
- **Frontend**: React 19, Vite, React Router v7, Axios, Bootstrap 5, Lucide Icons
- **Backend**: Python, Django 5, Django REST Framework, `drf-spectacular` (OpenAPI/Swagger), `django-redis`, `whitenoise`, Gunicorn
- **Infrastructure**: Vercel (Frontend), Render (Backend), Supabase (PostgreSQL + Object Storage), Upstash (Redis)

## Local Setup

### Backend
```bash
cd backend
python -m venv env
env\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_groceries
python manage.py runserver
```

### Frontend
```bash
cd frontend-react
npm install
npm run dev
```
