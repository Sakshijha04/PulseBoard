# PulseBoard

PulseBoard is a full-stack polling application for creating polls, sharing them with respondents, collecting answers, and viewing live analytics. It supports both anonymous and authenticated respondent flows, JWT-based authentication, PostgreSQL persistence, and real-time updates through Socket.IO.

## Features

- User registration and login
- JWT access token and refresh token authentication
- Create polls with multiple questions and options
- Mark questions as required or optional
- Configure poll expiry date and time
- Choose respondent type: `anonymous` or `authenticated`
- Share public/protected poll links
- Submit poll responses
- Publish poll results
- View poll analytics with Highcharts visualizations
- Real-time analytics updates with Socket.IO
- PostgreSQL database managed with Drizzle ORM

## Tech Stack

**Frontend**

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Hook Form
- Axios
- React Router
- Highcharts
- Socket.IO Client

**Backend**

- Node.js
- Express
- TypeScript
- PostgreSQL
- Drizzle ORM
- Drizzle Kit
- Socket.IO
- Zod
- JSON Web Tokens

## Project Structure

```txt
PulseBoard/
  backend/
    src/
      app/
        auth/             # Auth controllers, routes, validation, token helpers
        middleware/       # Authentication middleware
        poll/             # Poll routes, controllers, services, models
      db/
        schema/           # Drizzle table schemas
        index.ts          # Database client
      socket/             # Socket.IO setup
      index.ts            # Backend entry point
    drizzle/              # Generated migrations
    docker-compose.yml    # Local PostgreSQL service
    drizzle.config.js
    package.json

  client/
    src/
      components/         # CreatePoll and PollAnalytics
      config/             # Auth form field config
      pages/              # Auth, dashboard, poll page
      routes/             # Route config
      services/           # API, endpoints, socket client
      main.tsx
    public/
    package.json
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Docker Desktop, if you want to run PostgreSQL with the included Docker Compose file
- PostgreSQL, if you prefer running the database manually

## Environment Variables

Create a `.env` file inside the `backend` folder.

```env
PORT=8080
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pulseboard
JWT_ACCESS_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
```

The client currently talks to the backend at:

```txt
http://localhost:8080
```

The backend allows frontend CORS from:

```txt
http://localhost:5173
http://127.0.0.1:5173
```

## Installation

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd client
npm install
```

## Database Setup

Start PostgreSQL with Docker:

```bash
cd backend
docker compose up -d
```

Run Drizzle migrations:

```bash
cd backend
npm run db:migrate
```

Optional: open Drizzle Studio:

```bash
cd backend
npm run studio
```

## Running Locally

Start the backend:

```bash
cd backend
npm run dev
```

The backend runs on:

```txt
http://localhost:8080
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

The frontend runs on:

```txt
http://localhost:5173
```

## Build Commands

Build the backend:

```bash
cd backend
npm run build
```

Build the frontend:

```bash
cd client
npm run build
```

Lint the frontend:

```bash
cd client
npm run lint
```

## Main User Flow

1. A user registers or logs in.
2. The user lands on the dashboard.
3. The user creates a poll with a title, respondent type, expiry, questions, and options.
4. The poll appears in "My Polls".
5. The user copies a poll link and shares it.
6. Respondents open the poll and submit answers.
7. The owner can view analytics on the dashboard.
8. The owner can publish results.
9. Once published, the poll page shows the results view.

## Frontend Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | Auth page | Login screen |
| `/login` | Auth page | Login screen |
| `/register` | Auth page | Registration screen |
| `/dashboard` | Dashboard | Create polls and view analytics |
| `/public/:pollId` | Poll page | Public poll access |
| `/protected/:pollId` | Poll page | Token-protected poll access |
| `/poll` | Poll page | Poll page fallback route |

## Backend API Routes

### Auth

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/sign-up` | No | Create a new user |
| `POST` | `/auth/sign-in` | No | Login and receive access/refresh tokens |
| `GET` | `/auth/me` | Yes | Get current user details |
| `POST` | `/auth/refresh` | No | Refresh access token |
| `POST` | `/auth/logout` | Yes | Clear stored refresh token |

### Polls

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/poll/create` | Yes | Create a poll |
| `POST` | `/poll/update/:pollId` | Yes | Update a poll |
| `POST` | `/poll/delete/:pollId` | Yes | Delete a poll |
| `GET` | `/poll/public/:pollId` | No | Fetch a poll through public route |
| `GET` | `/poll/protected/:pollId` | Yes | Fetch a poll through protected route |
| `GET` | `/poll/my-polls` | Yes | Fetch polls created by current user |
| `POST` | `/poll/submit-response` | No | Submit poll answers |
| `PATCH` | `/poll/publish/:pollId` | Yes | Publish poll results |
| `GET` | `/poll/analytics/:pollId` | Yes | Fetch analytics for a poll owner |

## Database Model

PulseBoard uses Drizzle ORM with PostgreSQL.

Core tables:

- `users`: stores account details, password hash, salt, and hashed refresh token
- `polls`: stores poll metadata, owner, respondent type, expiry, and publish status
- `questions`: stores poll questions
- `options`: stores answer options for each question
- `responses`: stores each submitted response
- `answers`: stores selected options for each response/question pair

The `polls.type_of_respondents` field uses a PostgreSQL enum:

```txt
anonymous | authenticated
```

## Real-Time Updates

Socket.IO is used for live poll updates.

Client events:

- `join-poll`
- `leave-poll`

Server-emitted events:

- `analytics-update`
- `poll-published`

The dashboard and poll page join a room by `pollId`, so analytics and publish updates can be pushed live to connected clients.

## Authentication Notes

- Access tokens expire after 15 minutes.
- Refresh tokens expire after 7 days.
- Refresh tokens are hashed before being stored in the database.
- The frontend stores tokens in `localStorage`.
- Axios automatically attaches the access token for protected requests.
- On a `401`, the client attempts token refresh and retries queued requests.

## Poll States

The poll page renders different states based on the poll data:

- Active poll: respondents can select options and submit answers.
- Submitted poll: respondent sees a thank-you state.
- Expired poll: voting is disabled.
- Published poll: analytics/results are visible.

## Development Notes

- Backend source is compiled from `backend/src` to `backend/dist`.
- Database migrations live in `backend/drizzle`.
- Frontend API and socket URLs are currently hardcoded to `http://localhost:8080`.
- Backend CORS is configured for Vite's default local dev ports.

## Useful Commands

```bash
# Backend
cd backend
npm run dev
npm run build
npm run db:migrate
npm run studio

# Frontend
cd client
npm run dev
npm run build
npm run lint
```

## Status

This project is set up as a local full-stack polling app with authentication, poll creation, response collection, analytics, and live updates.
