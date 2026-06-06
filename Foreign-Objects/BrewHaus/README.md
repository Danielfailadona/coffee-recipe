# BrewHaus ☕ — Artisan Coffee Order System

A full-stack React Native app built with Expo + Supabase.
Meets all CC313 Final Project requirements.

---

## ✅ Requirements Coverage

| Requirement               | Implementation |
|--------------------------|----------------|
| Secure Auth (Login/Register) | Supabase Auth + role-based routing |
| Dynamic Dashboard        | Live orders pulled from Supabase on login |
| Stack Navigation         | Order detail, auth flow |
| Tab Navigation           | Dashboard / Menu / Barista AI (bottom tabs) |
| Core Transaction         | Place coffee order (multi-item cart) |
| Live Database (Supabase) | All data stored remotely with RLS |
| CRUD Operations          | Orders: create, read, update status, cancel |
| Report Generation        | PDF receipt via expo-print + expo-sharing |
| AI Integration           | Gemini 1.5 Flash chatbot (Barista AI) |

---

## 🗂 Project Structure

```
BrewHaus/
├── App.js                              ← Auth gate + Tab + Stack navigation
├── package.json
├── SUPABASE_SETUP.sql                  ← Run this in Supabase SQL Editor
└── src/
    ├── lib/
    │   └── supabase.js                 ← ⚠️  Add your credentials here
    ├── hooks/
    │   ├── useAuth.js                  ← Auth context (signIn, signUp, signOut)
    │   ├── useOrders.js                ← CRUD for orders
    │   ├── useMenu.js                  ← Menu items from Supabase
    │   └── useChat.js                  ← Gemini AI chat hook
    ├── utils/
    │   ├── theme.js                    ← Colors & spacing
    │   └── receipt.js                  ← PDF receipt generator
    └── screens/
        ├── auth/
        │   ├── LoginScreen.js
        │   └── RegisterScreen.js
        ├── customer/
        │   ├── DashboardScreen.js      ← Live stats + active orders
        │   ├── MenuScreen.js           ← Browse menu + cart + place order
        │   ├── OrderDetailScreen.js    ← Receipt view + PDF download
        │   └── ChatScreen.js          ← Barista AI chatbot
        └── staff/
            └── StaffDashboard.js       ← Manage all orders + status flow
```

---

## 🚀 Setup Guide

### Step 1 — Supabase Project

1. Go to [supabase.com](https://supabase.com) and click **Start your project**
2. Sign in with GitHub → **New Project**
3. Name it `brewhaus`, set a strong database password, choose a region
4. Wait ~2 minutes for it to provision

### Step 2 — Run the SQL

1. In your Supabase dashboard → **SQL Editor** → **New query**
2. Paste the entire contents of `SUPABASE_SETUP.sql`
3. Click **Run** — this creates all tables, RLS policies, and seeds the menu

### Step 3 — Get Your API Keys

1. Supabase dashboard → **Project Settings** → **API**
2. Copy **Project URL** and **anon public** key

### Step 4 — Add Keys to the App

Open `src/lib/supabase.js` and replace:
```js
const SUPABASE_URL  = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON = 'YOUR_ANON_PUBLIC_KEY';
```

### Step 5 — Install & Run

```bash
npm install
npx expo start
```
Scan the QR code with **Expo Go** on your phone.

### Step 6 — Gemini AI Key (for Barista chatbot)

1. Go to [aistudio.google.com](https://aistudio.google.com) → **Get API Key** (free)
2. In the app → **Barista tab** → tap 🔑 → paste key → Save

---

## 👤 User Roles

| Role     | Access |
|----------|--------|
| Customer | Browse menu, place orders, view receipts, chat with AI |
| Staff    | View all orders, advance order status, download receipts |

Register with **Staff** role to access the staff dashboard.

---

## 📄 PDF Receipt

When an order is placed, customers and staff can tap **Download PDF Receipt**.
This generates a branded PDF and opens the share sheet — save to Files or share via any app.

---

## 🤖 Barista AI

Powered by **Gemini 1.5 Flash** (free tier). The AI can:
- Recommend drinks based on mood or taste preferences
- Explain coffee types and brewing methods
- Suggest pairings and customizations
- Answer menu questions
