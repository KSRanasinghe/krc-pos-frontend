# KR Creations POS — Frontend

A Point of Sale (POS) dashboard for **KR Creations**, a graphic design business, to manage customers, services, orders, payments, and invoicing. Built with React, TypeScript, and Vite.

> Pairs with a Spring Boot backend API — [krc-pos-backend](https://github.com/KSRanasinghe/krc-pos-backend).

---

## Tech Stack

- **Framework:** React 19 + TypeScript, built with Vite
- **Routing:** React Router (protected/public route guards)
- **Styling:** Tailwind CSS v4 + shadcn/ui (Radix primitives)
- **HTTP Client:** Axios, with an interceptor for automatic access-token refresh
- **Notifications:** react-hot-toast
- **Testing:** Vitest + React Testing Library
- **CI/CD:** GitHub Actions

---

## Features

- JWT-based authentication with silent access-token refresh
- Protected routing — unauthenticated users are redirected to login
- Dashboard with key business metrics
- Customer, order, invoice, payment, and service management screens
- Server-side pagination on all list views
- Responsive layout (desktop + mobile)

---

## Getting Started

### Prerequisites

- Node.js 20+
- The backend API running locally or deployed (see [krc-pos-backend](https://github.com/KSRanasinghe/krc-pos-backend))

### Environment Variables

Copy `.env.example` to `.env.local` and set the backend URL:

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend API | `http://localhost:8080` |

> Vite env vars are baked in at build time — a redeploy is required after changing this value in a hosted environment.

### Running Locally

```bash
git clone https://github.com/KSRanasinghe/krc-pos-frontend.git
cd krc-pos-frontend
npm install
npm run dev
```

The app starts on `http://localhost:5173`.

### Running Tests

```bash
npm run test
```

### Linting

```bash
npm run lint
```

### Building for Production

```bash
npm run build
```

Outputs a static build to `dist/`.

---

## CI/CD

GitHub Actions runs on every push/PR: lint, test, and build. See [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

---

## Project Structure

```
src/
├── api/          # Axios instance + API call definitions
├── components/   # Shared/reusable components (layout, auth guards, ui)
├── hooks/        # Custom React hooks
├── pages/        # Route-level page components
├── lib/          # Shared helpers
├── types/        # TypeScript types
└── utils/        # Utility functions
```

---

## Deployment

Deployed on Vercel, with automatic builds on push to `main`. SPA routing is handled via [`vercel.json`](vercel.json).

---

## License

Private/internal project for KR Creations. Not currently licensed for public use.
