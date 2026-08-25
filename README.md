# ✈️ TRAVELORA — Premium Travel Agency Platform

A complete **full-stack** travel agency web application: React frontend, REST API backend, and a relational database — bookings, authentication, favorites, reviews, search & filters, a traveler dashboard and a full admin console with analytics.

> The platform runtime provides **Next.js (App Router) + PostgreSQL + Drizzle ORM**, so the API layer is implemented as REST route handlers (the exact equivalent of the requested PHP endpoints), with sessions (JWT httpOnly cookies), bcrypt password hashing and prepared/parameterized queries via Drizzle. Every requested module is implemented end-to-end.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 · Next.js 16 · TypeScript · Tailwind CSS v4 · Framer Motion · Swiper.js · Axios · Lucide Icons |
| Backend | REST API Routes (`/api/*`) · JWT Sessions (httpOnly cookie) · bcrypt hashing |
| Database | PostgreSQL + Drizzle ORM (prepared statements everywhere) |
| Charts | Recharts |
| Runtime | Node.js |

## 📁 Project Structure

```
src/
├── app/
│   ├── api/                     # REST API (equivalent of backend/api)
│   │   ├── auth/                # register / login / logout / me (profile)
│   │   ├── tours/               # list+create, [id]: get / update / delete
│   │   ├── destinations/        # list + create
│   │   ├── bookings/            # create / list, [id]: update-status
│   │   ├── reviews/             # list / create
│   │   ├── favorites/           # list / toggle
│   │   ├── users/               # admin: list, [id]: role / delete
│   │   ├── admin/stats/         # dashboard analytics
│   │   ├── newsletter/  contact/  stats/
│   │   └── health/
│   ├── page.tsx                 # Home (hero video, slider, destinations, tours…)
│   ├── tours/  tour/[id]/  book/[id]/  destinations/  favorites/
│   ├── login/  register/  dashboard/  about/  contact/
│   └── admin/                   # dashboard · tours · bookings · users
├── components/                  # Navbar, Footer, Hero, HeroSlider, TourCard,
│                                # Cards, ui (Modal/Toast/FAQ/Counter/…), Providers…
├── db/                          # schema.ts · seed.ts · index.ts
├── services/api.ts              # axios instance (base URL from env)
└── lib/auth.ts                  # bcrypt + JWT + session helpers
```

## 🗄️ Database

Tables: `users`, `destinations`, `tours`, `bookings`, `reviews`, `favorites`, `newsletter_subscribers`, `contact_messages` — seeded with **10 destinations, 16 tours, 6 users, 12 bookings, 16 reviews**.

Apply schema + seed:

```bash
npx drizzle-kit push --force
npx tsx src/db/seed.ts
```

## 🚀 Run

```bash
npm install
# set DATABASE_URL in .env (defaults provided in sandbox)
npx drizzle-kit push && npx tsx src/db/seed.ts
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build && npm run start
```

## 👤 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@travelora.com` | `Admin@123` |
| Traveler | `sara@example.com` | `User@123` |

Passwords are stored as **bcrypt hashes** only.

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account (bcrypt hash) |
| POST | `/api/auth/login` | Sign in → httpOnly session cookie |
| POST | `/api/auth/logout` | Destroy session |
| GET/PUT | `/api/auth/me` | Current user / update profile |
| GET/POST | `/api/tours` | List w/ search + filters / admin create |
| GET/PUT/DELETE | `/api/tours/:id` | Details / admin update / admin delete |
| GET/POST | `/api/destinations` | List (+counts) / admin create |
| GET/POST | `/api/bookings` | My bookings (admin: `?scope=all`) / create |
| PATCH | `/api/bookings/:id` | Status: pending → confirmed/completed/cancelled |
| GET/POST | `/api/reviews` | By tour / create (requires booking) |
| GET/POST | `/api/favorites` | List (+`?ids=1`) / toggle |
| GET/PATCH/DELETE | `/api/users…` | Admin user management & roles |
| GET | `/api/admin/stats` | Revenue, charts, recent activity |
| POST | `/api/newsletter` · `/api/contact` | Subscribe / contact message |

## 🎨 Design System

- Primary `#0B3D91` · Secondary `#00A8E8` · Accent `#F4B942` · Dark `#071A2B` · Background `#F8FAFC`
- Playfair Display (display serif) + Manrope (sans)
- Glassmorphism nav, Ken Burns slides, scroll reveals, animated counters, page transitions
- Fully responsive (mobile-first), no horizontal overflow
