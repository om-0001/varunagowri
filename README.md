# VARUNA GOWRI MODACHURU PARUPPU KADAI
## வருணா கௌரி மொடச்சூர் பருப்பு கடை

A production-quality, full-stack bilingual (Tamil & English) e-commerce web application and Amazon Seller-inspired private management portal for **Varuna Gowri Modachuru Paruppu Kadai**, a premier local pulse and grocery store in **Puliampatti, Erode, Tamil Nadu**, owned by **Prabhu K**.

---

## 🌟 Key Features

### 1. 🌾 Customer / Public Website
- **Tamil (`தமிழ்`) & English (`English`) Bilingual Support**: First-time visitors automatically land on Tamil UI. Language switcher toggles UI strings instantly across all pages and persists in `localStorage`.
- **Shop Pickup Pre-Ordering**: Customers browse products, select quantities, choose their preferred **Pickup Date** and **Pickup Time**, and place pre-orders without online payment friction.
- **Real Shop Photographs**: Built using 5 authentic high-resolution store photos showcasing pulses in burlap sacks, dry red chillies, spices with turmeric powder, and floor-to-ceiling shelves.
- **Order Tracking Timeline**: Visual step timeline (`Placed` ➔ `Confirmed` ➔ `Preparing` ➔ `Ready for Pickup` ➔ `Collected`).
- **1-Click Reorder**: Re-adds previous order items to cart while checking real-time stock levels.
- **Shop Location & Directions**: Integrated card with Prabhu K store address, open hours, and direct Google Maps link (`https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw`).

### 2. 🛡️ Private Owner / Admin Dashboard
- **URL**: `/admin/login` (Private owner access point, hidden from public menus).
- **Owner Credentials**:
  - **Email**: `prabu7077@gmail.com`
  - **Password**: `ramom123456`
- **Dashboard Features**:
  - Real store photo hero banner: *"Welcome back, Prabhu K 👋"*
  - Real-time statistics: Total Products, Today's Orders, Pending Orders, Today's Revenue.
  - Weekly Sales Overview interactive charts (Recharts).
  - 1-Click Order Status Pipeline Controls (`Confirm`, `Preparing`, `Ready`, `Collected`, `Reject`).
  - Product Catalog Management (Add/Edit/Delete products with English & Tamil titles).
  - Inventory Stock Manager with inline stock level updates and Low Stock warnings.
  - Customer Registry (Customer details, order count, total spent — passwords strictly hidden).
  - Business Analytics & Reports.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React Icons, i18next, Recharts, Axios, React Router DOM v6.
- **Backend**: Node.js, Express.js, JWT Authentication, Bcryptjs, Multer (Photo upload processing).
- **Database**: Mongoose / MongoDB with automatic JSON file fallback system (`backend/data/db.json`) for zero-dependency local execution out of the box.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### 2. Installation
Install dependencies for both backend and frontend:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Database Seeding & Setup
Run the seed script to create the Prabhu K owner account, sample customers, categories, sample products using real shop photos, and test pre-orders:

```bash
cd backend
node seed/seedData.js
```

### 4. Running the Application locally

**Start Backend (Port 5000):**
```bash
cd backend
npm run dev
```

**Start Frontend (Port 3000):**
```bash
cd frontend
npm run dev
```

Open your browser at: `http://localhost:3000`

---

## 🔒 Owner Credentials & Private Access

- **Owner Login Path**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Email**: `prabu7077@gmail.com`
- **Password**: `ramom123456`

> [!IMPORTANT]
> **Production Security Note**:
> Change the owner password before deploying to a live production environment.
> Password hashes are stored using `bcryptjs` (salt factor 10).
> The `.env` file should never be committed to git repositories.

---

## 📍 Store Location Details

- **Shop Name**: Varuna Gowri Modachuru Paruppu Kadai (வருணா கௌரி மொடச்சூர் பருப்பு கடை)
- **Owner**: Prabhu K
- **Location**: Puliampatti, Erode, Tamil Nadu, India
- **Google Maps**: [https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw](https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw)
