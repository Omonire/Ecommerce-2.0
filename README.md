<div align="center">

# 🛍️ ShopNest

### Build Your Online Store in Minutes

A white-label SaaS ecommerce platform where merchants sign up, customize their store, add products, and sell to customers — all from a single deployment.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Omonire/Ecommerce-2.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

<br/>

**Built by [Omonire](https://github.com/omonire)**

</div>

---

## ✨ What is ShopNest?

ShopNest is a full-stack ecommerce platform that lets anyone create their own online store. Think Shopify, but open-source and self-deployable. Merchants get a branded storefront, product management, order tracking, coupons, analytics, and subscription billing — all powered by a serverless backend on Vercel.

## 🚀 Features

<table>
<tr>
<td>

**🏪 Multi-Tenant Stores**
Each merchant gets a unique store with custom slug, theme, logo, and branding.

</td>
<td>

**📦 Product Management**
Full CRUD with categories, multiple images, stock tracking, and ratings.

</td>
</tr>
<tr>
<td>

**🛒 Checkout Flow**
Customer details, shipping address, coupon validation, and order placement.

</td>
<td>

**🏷️ Coupon Engine**
Percentage or fixed discounts with min order, max uses, and expiry dates.

</td>
</tr>
<tr>
<td>

**📊 Seller Dashboard**
Revenue analytics, order management, top products, and customer insights.

</td>
<td>

**💳 Subscription Billing**
Free / Starter / Growth / Enterprise tiers powered by Paystack.

</td>
</tr>
<tr>
<td>

**🔐 Secure Auth**
JWT-based authentication with Supabase Auth backend.

</td>
<td>

**🎨 Premium UI**
Glass morphism design, framer-motion animations, WebGL effects.

</td>
</tr>
</table>

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology |
|:---:|:---|
| **Frontend** | React 19 · Vite · Tailwind CSS · Framer Motion |
| **Backend** | Python Flask · Vercel Serverless Function |
| **Database** | Supabase PostgreSQL |
| **Auth** | Supabase Auth + Flask JWT |
| **Storage** | Supabase Storage |
| **Payments** | Paystack (NGN) |
| **Effects** | Three.js · OGL (WebGL) |
| **Deploy** | Vercel (Frontend + API) |

</div>

## ⚡ Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Python](https://python.org/) 3.9+
- [Supabase](https://supabase.com) account (free tier works)
- [Paystack](https://paystack.com) account (test keys for development)

### 1. Clone & Install

```bash
git clone https://github.com/Omonire/Ecommerce-2.0.git
cd Ecommerce-2.0
npm install
pip install -r requirements.txt
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Open `.env` and fill in your credentials. The file has detailed comments explaining where to get each value. See the [full environment guide](#-environment-variables) below.

### 3. Set Up Database

1. Go to [Supabase](https://supabase.com) → Your Project → **SQL Editor**
2. Run `migrations.sql` (creates all tables)
3. Run `seed.sql` (adds sample products — optional)

### 4. Run Locally

```bash
# Start the frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 5. Deploy to Vercel

```bash
git add . && git commit -m "initial commit" && git push
```

Then import on [vercel.com](https://vercel.com) and set environment variables. See [vercel.md](vercel.md) for the full guide.

## 🔧 Environment Variables

<div align="center">

| Variable | Description | How to Get |
|:---|:---|:---|
| `DATABASE_URL` | PostgreSQL connection string | Supabase → Settings → Database → URI |
| `SUPABASE_URL` | Supabase project URL | Supabase → Settings → API → Project URL |
| `SUPABASE_KEY` | Supabase anon/public key | Supabase → Settings → API → anon key |
| `SECRET_KEY` | JWT signing secret | `python -c "import secrets; print(secrets.token_hex(32))"` |
| `PAYSTACK_SECRET_KEY` | Paystack secret API key | Paystack → Settings → API Keys |
| `PAYSTACK_PUBLIC_KEY` | Paystack public API key | Paystack → Settings → API Keys |
| `FRONTEND_URL` | Your Vercel deployment URL | After first deploy, copy from Vercel dashboard |
| `VITE_API_URL` | API base path | Leave as `/api` for Vercel deployment |

</div>

> **Tip:** Use Paystack **test keys** (`sk_test_xxx` / `pk_test_xxx`) during development. Switch to live keys only when ready for production.

## 📁 Project Structure

```
Ecommerce-2.0/
├── api/
│   ├── __init__.py
│   └── index.py                  # Flask backend (Vercel serverless)
├── src/
│   ├── components/
│   │   ├── Animations.jsx        # Framer Motion wrappers
│   │   ├── FluxToastStack.jsx    # Toast notification system
│   │   ├── Footer.jsx            # Site footer
│   │   ├── Navbar.jsx            # Glass morphism navbar
│   │   ├── OptionWheel.jsx       # Category filter wheel
│   │   ├── ProductCard.jsx       # Product card with hover effects
│   │   ├── SideRays.jsx          # OGL WebGL hero effect
│   │   ├── SolarFlareLoader.jsx  # Three.js splash screen
│   │   ├── SplashScreen.jsx      # Full-page loader wrapper
│   │   └── StarRating.jsx        # Interactive star rating
│   ├── hooks/
│   │   ├── useAuth.js            # JWT authentication hook
│   │   └── useCart.jsx           # Cart context (localStorage)
│   ├── lib/
│   │   └── api.js                # Centralized API client
│   ├── pages/
│   │   ├── Auth.jsx              # Login / Signup
│   │   ├── Cart.jsx              # Cart + Checkout
│   │   ├── Dashboard.jsx         # Seller Dashboard
│   │   ├── Home.jsx              # Landing Page
│   │   ├── ProductDetail.jsx     # Product Detail + Reviews
│   │   ├── Products.jsx          # Product Grid
│   │   └── Profile.jsx           # User Profile
│   ├── App.jsx
│   └── main.jsx
├── .env.example                  # Environment template
├── index.html
├── migrations.sql                # Database schema
├── requirements.txt              # Python dependencies
├── seed.sql                      # Sample data
├── vercel.json                   # Vercel config
├── vercel.md                     # Deployment guide
└── vite.config.js
```

## 📡 API Reference

All routes are prefixed with `/api/` and served by `api/index.py` as a Vercel serverless function.

<details>
<summary><strong>🔐 Authentication</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `POST` | `/api/auth/signup` | Create account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` | Get current user |

</details>

<details>
<summary><strong>🏪 Stores</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `POST` | `/api/stores` | Create store |
| `GET` | `/api/stores/mine` | Get own store |
| `PUT` | `/api/stores/mine` | Update own store |
| `GET` | `/api/stores/by-slug/:slug` | Get store by slug |

</details>

<details>
<summary><strong>📦 Products</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `GET` | `/api/products` | List own products |
| `POST` | `/api/products` | Create product |
| `GET` | `/api/products/:id` | Get product detail |
| `PUT` | `/api/products/:id` | Update product |
| `DELETE` | `/api/products/:id` | Delete product |

</details>

<details>
<summary><strong>⭐ Reviews</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `GET` | `/api/products/:id/reviews` | Get product reviews |
| `POST` | `/api/products/:id/reviews` | Create review |

</details>

<details>
<summary><strong>🛒 Orders</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `GET` | `/api/orders` | List own orders |
| `PUT` | `/api/orders/:id` | Update order status |
| `POST` | `/api/orders/public/create` | Create customer order |

</details>

<details>
<summary><strong>🏷️ Coupons</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `GET` | `/api/coupons` | List own coupons |
| `POST` | `/api/coupons` | Create coupon |
| `DELETE` | `/api/coupons/:id` | Delete coupon |

</details>

<details>
<summary><strong>📊 Analytics</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `GET` | `/api/analytics/overview` | Dashboard stats |
| `GET` | `/api/analytics/revenue-by-status` | Revenue breakdown |
| `GET` | `/api/analytics/top-products` | Top products |
| `GET` | `/api/customers` | List store customers |

</details>

<details>
<summary><strong>💳 Billing</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `GET` | `/api/billing/plans` | List plans |
| `GET` | `/api/billing/current` | Current subscription |
| `POST` | `/api/billing/checkout` | Initialize Paystack payment |
| `POST` | `/api/billing/webhook` | Paystack webhook |

</details>

<details>
<summary><strong>🌐 Public Storefront</strong></summary>

| Method | Route | Description |
|:---:|:---|:---|
| `GET` | `/api/public/store/:slug/products` | Store products |
| `POST` | `/api/public/store/:slug/validate-coupon` | Validate coupon |

</details>

## 💰 Subscription Tiers

| Plan | Price | Products | Coupons | Platform Fee |
|:---|:---|:---:|:---:|:---:|
| **Free** | $0/mo | 25 | 3 | 5% |
| **Starter** | ₦1,900/mo | 100 | 20 | 3% |
| **Growth** | ₦4,900/mo | 500 | ∞ | 1.5% |
| **Enterprise** | ₦9,900/mo | ∞ | ∞ | 0% |

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Made with ❤️ by [Omonire](https://github.com/omonire)**

</div>
