# WeBudget 💰

A modern financial management web application that helps users track expenses, manage budgets, split bills, and gain AI-powered insights into their spending patterns.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?style=flat-square&logo=supabase)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square&logo=clerk)

---

## ✨ Features

- 🏦 **Account Management** — Create multiple accounts (Current/Savings), set default account, track balances
- 💸 **Transaction Tracking** — Log income and expenses with 20+ categories, filter and sort by date
- 🔁 **Recurring Transactions** — Set up daily, weekly, monthly, or yearly recurring transactions processed automatically via background jobs
- 📊 **Budget Management** — Set monthly budgets, visualize spending progress, receive email alerts at 80% threshold
- 🤖 **AI Receipt Scanning** — Upload receipt images and auto-extract amount, date, description, merchant, and category using Gemini AI
- 📈 **Dashboard** — Overview of all accounts, budget progress, and recent transactions
- 📧 **Email Notifications** — Budget alert emails via Resend with React Email templates
- 🛡️ **Rate Limiting** — API protection with Arcjet (token bucket: 10 requests/hour per user)
- 🌙 **Dark Mode** — Full light/dark theme support
- 📱 **Responsive Design** — Works on mobile, tablet, and desktop

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4, shadcn/ui, Radix UI |
| Database | PostgreSQL (Supabase) via Prisma ORM |
| Authentication | Clerk |
| Email | Resend + React Email |
| AI | Google Gemini 2.5 Flash (receipt scanning) |
| Background Jobs | Inngest |
| Rate Limiting | Arcjet |
| Charts | Recharts |
| Forms | React Hook Form + Zod validation |
| Theming | next-themes (light/dark mode) |

---

## 📁 Project Structure
```
webudget/
├── app/
│   ├── (auth)/                    # Sign-in / Sign-up routes (Clerk)
│   ├── (main)/                    # Protected routes
│   │   ├── dashboard/             # Dashboard with account cards, budget progress
│   │   ├── account/[id]/          # Account detail with charts & transaction table
│   │   └── transaction/create/    # Transaction form with receipt scanner
│   ├── api/
│   │   ├── inngest/               # Inngest webhook endpoint
│   │   └── seed/                  # Database seeding endpoint
│   └── lib/schema.js              # Zod validation schemas
├── actions/                       # Server actions
│   ├── transactionServerActions.js
│   ├── accountsServerActions.js
│   ├── dashboardServerActions.js
│   ├── budgetServerActions.js
│   └── send-email.js
├── components/ui/                 # shadcn/ui components
├── data/
│   ├── categories.js              # Transaction category definitions
│   └── landing.js                 # Landing page content
├── emails/template.jsx            # React Email template
├── hooks/use-fetch.jsx            # Custom data fetching hook
├── lib/
│   ├── prisma.js                  # Prisma client singleton
│   ├── arcjet.js                  # Rate limiter config
│   ├── checkUser.js               # Auto-create DB user on first login
│   └── inngest/
│       ├── client.js              # Inngest client
│       └── functions.js           # Scheduled & event-driven functions
├── prisma/schema.prisma           # Database schema
└── middleware.js                  # Clerk auth middleware
```

---

## 🗄 Database Schema

- **User** — Synced from Clerk on first login. Has accounts, transactions, and a budget.
- **Account** — `CURRENT` or `SAVINGS`. Tracks balance and holds transactions. One account can be marked as default.
- **Transaction** — `INCOME` or `EXPENSE` with amount, category, date, optional receipt URL, and recurring settings. Status can be `PENDING`, `COMPLETED`, or `FAILED`.
- **Budget** — One per user. Stores monthly budget amount and last alert timestamp.

---

## ⚙️ Background Jobs (Inngest)

| Function | Schedule | Description |
|----------|----------|-------------|
| `CheckBudgetAlert` | Every 6 hours | Checks if spending exceeds 80% of budget and sends email alert (max once/month) |
| `triggerRecurringTransactions` | Daily at midnight | Finds due recurring transactions and queues them for processing |
| `processTriggeredTransactions` | Event-driven | Creates transaction instances, updates account balances (throttled: 10/min/user) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A PostgreSQL database (Supabase recommended)
- Accounts for: [Clerk](https://clerk.com), [Resend](https://resend.com), [Arcjet](https://arcjet.com), [Google AI Studio](https://aistudio.google.com)
- (Optional) [Inngest](https://inngest.com) for background job management

### 1. Clone the repository
```bash
git clone <repository-url>
cd webudget
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the project root:
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Database (PostgreSQL / Supabase)
DATABASE_URL="postgresql://user:password@host:port/db?pgbouncer=true"
DIRECT_URL="postgresql://user:password@host:port/db"

# Arcjet (Rate Limiting)
ARCJET_KEY=ajkey_...

# Resend (Email)
RESEND_API_KEY=re_...

# Google Gemini (AI Receipt Scanning)
GEMINI_API_KEY=AIzaSy...
```

### 4. Set up the database
```bash
npx prisma migrate dev
```

### 5. (Optional) Seed demo data

Start the dev server first, then visit:
```
http://localhost:3000/api/seed
```

### 6. Start the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run email` | Preview email templates (React Email dev server) |

---

## 🌐 Deployment

This app can be deployed on [Vercel](https://vercel.com). Make sure to:

1. Add all environment variables in the Vercel dashboard
2. Set up a PostgreSQL database (Supabase or any provider)
3. Configure Inngest integration for background jobs
4. Set the Prisma `postinstall` hook to run on build (`prisma generate`)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
