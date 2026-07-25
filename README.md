# ShopNest

A white-label SaaS ecommerce platform. Merchants sign up, create a store, add products, and sell to customers — all from a single deployment.

**Live Demo:** [Deploy your own](#deployment)  
**Built by:** Osaiomwan Ekhator Praise, JSS 2.

---

## Features

- **Multi-tenant stores** — each merchant gets their own store with slug-based URLs
- **Product management** — CRUD, categories, images, stock tracking, ratings
- **Order processing** — full checkout flow with customer details and shipping
- **Coupon system** — percentage or fixed discounts with min order, max uses, expiry
- **Store customization** — theme colors, logo, favicon, store name
- **Seller dashboard** — analytics, revenue breakdown, top products, order management
- **Subscription billing** — Free / Starter / Growth / Enterprise tiers via Paystack
- **JWT authentication** — secure token-based auth via Supabase Auth + Flask API
- **Responsive UI** — modern glass morphism design with framer-motion animations
- **WebGL effects** — OGL side rays, Three.js splash loader, animated toasts

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, Framer Motion |
| Backend | Python Flask (Vercel serverless function) |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth + Flask JWT |
| Storage | Supabase Storage |
| Payments | Paystack (NGN) |
| Deploy | Vercel (frontend + API) |

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.9+
- A [Supabase](https://supabase.com) account
- A [Paystack](https://paystack.com) account

### 1. Clone & Install

```bash
git clone https://github.com/Omonire/Ecommerce-2.0.git
cd Ecommerce-2.0

# Frontend dependencies
npm install

# Backend dependencies (for local testing)
pip install -r requirements.txt
```

### 2. Environment Variables

Copy the example and fill in your credentials:

```bash
cp .env.example .env
```

See `.env.example` for detailed instructions on where to get each value.

### 3. Set Up Database

Go to your Supabase project → SQL Editor → run the contents of:

1. `migrations.sql` — creates all tables
2. `seed.sql` — adds sample products (optional)

### 4. Run Locally

```bash
# Frontend (Vite dev server)
npm run dev

# Backend (Flask) — optional, only needed for local API testing
cd api
flask run
```

### 5. Deploy to Vercel

See [vercel.md](vercel.md) for the full deployment guide.

```bash
# Quick version:
# 1. Push to GitHub
# 2. Import on vercel.com
# 3. Set environment variables in Project Settings
# 4. Redeploy
```

## Project Structure

```
Ecommerce-2.0/
├── api/
│   ├── __init__.py
│   └── index.py              ← Flask backend (Vercel serverless function)
├── src/
│   ├── components/            ← Reusable UI components
│   │   ├── Animations.jsx     ← Framer Motion wrappers
│   │   ├── FluxToastStack.jsx ← Toast notifications
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   ├── OptionWheel.jsx    ← Category filter wheel
│   │   ├── ProductCard.jsx
│   │   ├── SideRays.jsx       ← OGL WebGL hero effect
│   │   ├── SolarFlareLoader.jsx ← Three.js splash screen
│   │   ├── SplashScreen.jsx
│   │   └── StarRating.jsx
│   ├── hooks/
│   │   ├── useAuth.js         ← JWT auth hook
│   │   └── useCart.jsx        ← Cart context (localStorage)
│   ├── lib/
│   │   └── api.js             ← Centralized Flask API client
│   ├── pages/
│   │   ├── Auth.jsx           ← Login / signup
│   │   ├── Cart.jsx           ← Cart + checkout
│   │   ├── Dashboard.jsx      ← Seller dashboard
│   │   ├── Home.jsx           ← Landing page
│   │   ├── ProductDetail.jsx  ← Product detail + reviews
│   │   ├── Products.jsx       ← Product grid
│   │   └── Profile.jsx        ← User profile
│   ├── App.jsx
│   └── main.jsx
├── .env.example               ← Environment variable template
├── index.html
├── migrations.sql              ← Database schema
├── requirements.txt            ← Python dependencies
├── seed.sql                    ← Sample product data
├── vercel.json                 ← Vercel build config
├── vercel.md                   ← Deployment guide
└── vite.config.js
```

## API Routes

All routes are prefixed with `/api/` and handled by `api/index.py`.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Create account |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/auth/me` | Yes | Get current user |
| POST | `/api/stores` | Yes | Create store |
| GET | `/api/stores/mine` | Yes | Get own store |
| PUT | `/api/stores/mine` | Yes | Update own store |
| GET | `/api/stores/by-slug/:slug` | No | Get store by slug |
| GET | `/api/products` | Yes | List own products |
| POST | `/api/products` | Yes | Create product |
| PUT | `/api/products/:id` | Yes | Update product |
| DELETE | `/api/products/:id` | Yes | Delete product |
| GET | `/api/products/:id` | No | Get product detail |
| GET | `/api/products/:id/reviews` | No | Get product reviews |
| POST | `/api/products/:id/reviews` | Yes | Create review |
| GET | `/api/orders` | Yes | List own orders |
| PUT | `/api/orders/:id` | Yes | Update order status |
| POST | `/api/orders/public/create` | No | Create customer order |
| GET | `/api/coupons` | Yes | List own coupons |
| POST | `/api/coupons` | Yes | Create coupon |
| DELETE | `/api/coupons/:id` | Yes | Delete coupon |
| GET | `/api/customers` | Yes | List store customers |
| GET | `/api/analytics/overview` | Yes | Dashboard stats |
| GET | `/api/analytics/revenue-by-status` | Yes | Revenue breakdown |
| GET | `/api/analytics/top-products` | Yes | Top products |
| GET | `/api/billing/plans` | No | List plans |
| GET | `/api/billing/current` | Yes | Current subscription |
| POST | `/api/billing/checkout` | Yes | Initialize Paystack payment |
| POST | `/api/billing/webhook` | No | Paystack webhook |
| GET | `/api/public/store/:slug/products` | No | Storefront products |
| POST | `/api/public/store/:slug/validate-coupon` | No | Validate coupon |

## Subscription Tiers

| Plan | Price | Products | Coupons | Platform Fee |
|---|---|---|---|---|
| Free | $0/mo | 25 | 3 | 5% |
| Starter | ₦1,900/mo | 100 | 20 | 3% |
| Growth | ₦4,900/mo | 500 | Unlimited | 1.5% |
| Enterprise | ₦9,900/mo | Unlimited | Unlimited | 0% |

## License

MIT
