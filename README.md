# VoteXRank

A real-time ranked polling web app built with Express 5, TypeScript, Prisma 7, PostgreSQL (Neon), Socket.io, React 19, Vite, and Tailwind CSS v4.

Create polls with **Single Choice**, **Multiple Choice**, or **Ranked Choice (Borda points)** voting, share an alphanumeric 6-character room code or QR code, and watch leaderboards update live over WebSockets with zero login required to vote.

## Key Features

- **Three Voting Modes:**
  - **Single Choice (Default):** Strictly 1 option per voter enforced inside a Prisma database transaction (`$transaction`). Clicking another option switches your vote atomically.
  - **Multiple Choice:** Voters pick up to the creator-configured maximum (`2–5` options).
  - **Ranked Choice (Points System):** Voters rank up to 3 preferences (`1st = 3 pts`, `2nd = 2 pts`, `3rd = 1 pt`), and options are ranked live by total Borda points.
- **No Login Wall for Voters:** Guests vote instantly via share link (`/r/K7M9P2`) or alphanumeric room code using a persistent browser voter key.
- **Real-Time Leaderboards (Socket.io):** Instant updates for ranks, vote counts, percentages, points, poll lock state, and live viewer count.
- **QR Code & Share Modal:** Client-side QR code generation (`qrcode`), one-click link copy, WhatsApp share, and PNG download.
- **Creator Controls & Dashboard (`/my-polls`):**
  - Open / Close poll (shows a final winner banner when closed).
  - Optional auto-expiry timer (`1h`, `24h`, `7d`).
  - Public vs. Unlisted visibility.
  - Hide results until voted (anti-bias mode).
  - Allow signed-in voters to add new options.
  - Reset all votes to zero without deleting the poll.
  - Export results as CSV.
- **Clean Editorial UI:** Warm paper background (`#FAF9F6`), crisp white cards (`#FFFFFF`), deep charcoal ink (`#18181B`), rich deep teal accent (`#0F766E`), custom geometric rising-rank logo mark, and Newsreader + Inter + JetBrains Mono typography.

## Project Structure

```text
VoteXRank/
├── backend/
│   ├── prisma/schema.prisma      # User, List, Item, Vote models (VoteMode & Visibility enums)
│   ├── prisma.config.ts          # Prisma 7 datasource config
│   └── src/
│       ├── index.ts              # Express 5 + Socket.io server & global error handler
│       ├── lib/
│       │   ├── code.ts           # Guaranteed alphanumeric 6-char room code generator
│       │   ├── prisma.ts         # PrismaClient singleton with pg adapter
│       │   ├── ranking.ts        # Vote & Borda-point ranking calculator + room broadcaster
│       │   └── socket.ts         # Socket.io rooms & live viewer counts
│       ├── middleware/auth.ts    # requireAuth, optionalAuth, resolveVoterKey
│       └── routes/               # /auth, /lists (including /vote, /reset, /export), /items
└── frontend/
    ├── public/favicon.svg        # Custom rising-rank geometric VoteXRank mark
    ├── vercel.json               # SPA rewrite rules
    └── src/
        ├── api.ts                # Resilient fetch client (Render cold-start aware) + CSV export
        ├── types.ts              # Shared TypeScript interfaces & helpers
        ├── components/           # LogoMark, Navbar, ShareModal (QR)
        └── pages/                # Explore, CreatePoll, PollPage, MyPolls, Login, Signup
```

## API Reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Server health check |
| `POST` | `/auth/signup` | Public | Register user & return JWT |
| `POST` | `/auth/login` | Public | Authenticate & return JWT |
| `GET` | `/auth/me` | Required | Current authenticated user |
| `GET` | `/lists` | Optional | Public Explore feed (`?q=`, `?category=`, `?sort=`) or creator dashboard (`?mine=true`) |
| `POST` | `/lists` | Required | Create poll with alphanumeric code, mode, visibility, timer & initial options |
| `GET` | `/lists/:idOrCode` | Optional | Fetch poll by numeric ID or room code with ranked items & voter state |
| `POST` | `/lists/:id/vote` | Optional* | Atomic vote endpoint for `SINGLE`, `MULTIPLE`, and `RANKED` modes |
| `PATCH` | `/lists/:id` | Required | Close or reopen poll (owner only) |
| `POST` | `/lists/:id/reset` | Required | Reset all votes on a poll (owner only) |
| `GET` | `/lists/:id/export` | Required | Download results as CSV (owner only) |
| `DELETE` | `/lists/:id` | Required | Delete poll (owner only) |
| `POST` | `/lists/:id/items` | Required | Add option (owner always; voters when enabled) |
| `DELETE` | `/items/:id` | Required | Remove option (owner or creator) |

*\*Guests authenticate votes using the `x-voter-id` header generated automatically by the frontend.*

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Add your Neon PostgreSQL DATABASE_URL and JWT_SECRET in backend/.env
npx prisma generate
npx prisma db push
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.
