# Reclaim

A campus lost-and-found web app built with the MERN stack.

Lost items are usually reported in chat groups, where messages get buried and nobody knows whether an item was returned. Reclaim keeps every lost and found post searchable and tracks each one until it reaches its owner.

## Features

- Sign up and log in
- Post a lost or found item, then edit or delete it
- Search by title, description or location, and filter by type, category and status
- Claim an item with a message that helps prove ownership
- The poster approves or rejects claims; approving marks the item returned
- Contact emails are shared only between the two people of an approved claim
- "My activity" page listing your posts and claims

## Technologies

| Layer | Tools |
|---|---|
| Frontend | React, React Router, Vite, plain CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Testing | Node test runner, Supertest |

## Architecture

```
client/src
  pages/         one component per screen
  components/    shared UI (ItemCard, ClaimList)
  api.js         single fetch wrapper that adds the token and handles errors
  auth.jsx       login state shared through React context
  useApi.js      loading and error state for data requests

server/src
  routes/        maps URLs to controllers
  controllers/   request handling and business rules
  models/        Mongoose schemas and validation
  middleware/    authentication and error handling
server/tests/    API tests
```

A request flows from React to the Vite proxy, then through an Express route, the auth middleware and a controller to MongoDB. All errors are returned as `{ "message": "..." }`.

## Setup

Requirements: Node.js 22 or later, and MongoDB running locally.

```bash
git clone https://github.com/Salonieee/Reclaim.git
cd Reclaim
cd server
npm install
cd ../client
npm install
```

Copy `server/.env.example` to `server/.env` and set `JWT_SECRET` to a long random string.

## Running the app

Use two terminals.

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

Open http://localhost:5173.

## Testing

```bash
cd server
npm test
```

The tests use a separate `reclaim_test` database, which they clear before and after each run. They cover registration and login, input validation, search, ownership rules, the claim workflow and error responses.

## API

| Method | Endpoint | Login | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/items` | No | List, search and filter (`q`, `type`, `category`, `status`, `page`) |
| GET | `/api/items/:id` | No | Item details |
| GET | `/api/items/mine` | Yes | Your posts |
| POST | `/api/items` | Yes | Create a post |
| PUT | `/api/items/:id` | Owner | Edit a post |
| DELETE | `/api/items/:id` | Owner | Delete a post and its claims |
| POST | `/api/items/:id/claims` | Yes | Claim an item |
| GET | `/api/items/:id/claims` | Yes | Owner sees all claims; others see their own |
| GET | `/api/claims/mine` | Yes | Your claims |
| PATCH | `/api/claims/:id` | Owner | Approve or reject |

## Known limitations

- No photo uploads or notifications
- No email verification, password reset or login rate limiting
- The login token is kept in `localStorage`, which is exposed if the site ever has a script injection flaw
- A claim cannot be edited, withdrawn or sent again after rejection
- Approving a claim updates several documents without a database transaction
- The frontend has no automated tests
