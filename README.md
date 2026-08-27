<!-- Deployment configurations - Member 5 (DevOps Lead: Sandeep Verma) -->
# Multi-Tenant E-Commerce SaaS Platform

A comprehensive SaaS architecture empowering independent vendors to launch their own digital storefronts (subdomains) and manage inventory, pricing, and visual branding in one unified ecosystem.

## Core Stack

- **Frontend**: React (Vite), Redux Toolkit (State Management), Tailwind CSS (Theme/Styling), React Router, Recharts (Sales & Volume Analytics).
- **Backend**: Node.js, Express.js (scoping router pipeline).
- **Database**: MongoDB & Mongoose (scoped query indexes and document isolation).
- **Integrations**: Stripe API (Checkout & Webhooks), Cloudinary (Image uploads), Nodemailer (HTML receipts).

---

## Directory Layout

```text
multi-tenant-ecommerce/
├── backend/            # Express Node Server
│   ├── config/         # DB and Cloudinary configurations
│   ├── controllers/    # API controllers (Auth, Store, Products, Orders, Analytics)
│   ├── middleware/     # Tenant scoping and JWT auth middlewares
│   ├── models/         # Mongoose Schemas (compound indexes defined)
│   ├── routes/         # API routes
│   └── utils/          # Nodemailer receipt outbox
└── frontend/           # Vite React Single Page App
    ├── src/
    │   ├── components/ # Navbar and Dev Tenant Banner
    │   ├── pages/      # Landing Page, Login, Register, Storefront, Dashboard
    │   └── store/      # Redux Toolkit store (auth, tenant, products, cart slices)
    └── vercel.json     # SPA rewrites config
```

---

## Environment Configuration

Create a `.env` file in `/backend` using `/backend/.env.example` as a template:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_uri
JWT_SECRET=your_jwt_signature_secret
JWT_EXPIRES_IN=7d

# Third Party Integrations (Optional fallbacks configured)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret_signing_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# SMTP Mail parameters
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_smtp_username
EMAIL_PASSWORD=your_smtp_password
```

---

## Local Development

### 1. Backend Server Setup
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend React Client Setup
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

---

## Production Deployment

### Frontend (Vercel)
The project includes a `vercel.json` file to support client-side SPA routing.
1. Install Vercel CLI or link your repository to Vercel.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set Environment Variable: `VITE_API_URL = https://your-backend.render.com`

### Backend (Render or AWS)
1. Deploy the backend directory as a Node service on Render/AWS.
2. Build command: `npm install`
3. Start command: `npm start`
4. Define environment parameters: `MONGODB_URI`, `JWT_SECRET`, etc.
5. Setup the Stripe Webhook pointing to `https://your-backend.render.com/api/orders/webhook`.
