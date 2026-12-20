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

## Demo video

[▶ Watch the walkthrough (about 3 minutes, with sound)](docs/demo/reclaim-walkthrough.mp4)

It shows every feature with captions and a text-to-speech voiceover.

## Screenshots

**Browse**

![Browse page listing a found item](docs/screenshots/browse.png)

**Claim review**

![Item page with a pending claim and approve and reject buttons](docs/screenshots/claim.png)

**My activity**

![My activity page showing posts and claims](docs/screenshots/activity.png)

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

## Demo data

```bash
cd server
npm run seed
```

This adds three demo users, seven items and four claims. Log in with `asha@example.com`, `ravi@example.com` or `meera@example.com`, using the password set in `server/scripts/seed.js`. Running it again resets only the demo records.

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

## AI development experience

I used the Code0 VS Code extension (Auto, free model through OpenRouter) to understand the code, add a test, refactor a component and fix a bug. I treated its answers as suggestions to check, because one explanation left out a detail and one refactor broke a feature.

### 1. Understanding the claim approval logic

- **Asked:** how `decideClaim` in `claimController.js` works, and why it uses `findOneAndUpdate`.
- **How it helped:** it walked through validation, the ownership check and the approval steps, and explained that putting `status: 'open'` in the query filter stops two approvals from both succeeding.
- **What I verified:** I compared it with the code and noticed it left out that `updateMany` excludes the claim being approved (`_id: { $ne: claim._id }`).
- **Outcome:** a clear understanding of the workflow, including the detail the answer missed.

### 2. Testing duplicate claims

- **Asked:** to write a test for claiming the same item twice, then run `npm test`.
- **How it helped:** it added a test expecting `201` for the first claim and `409` for the second. Its first edit failed to apply, and it re-read the file before adding the test.
- **What I verified:** I ran `npm test` and all 9 tests passed.
- **Outcome:** a rule that had no test is now covered.

### 3. Refactoring the filter bar

- **Asked:** to move the filter bar in `Home.jsx` into its own component.
- **How it helped:** it created `FilterBar.jsx` and updated `Home.jsx` to use it.
- **What I verified:** I did not notice at first that search had stopped working. Code0 reported that all API tests passed, but those tests do not cover the frontend.
- **Outcome:** a smaller `Home.jsx`, after the fix below. I also removed some unused code.

### 4. Debugging the broken search

- **Asked:** to fix the `TypeError` shown in the browser console when typing in the search box.
- **How it helped:** it found that `FilterBar` passed a plain object to `onChange`, while `updateFilter` expects the event, and changed `FilterBar` to pass the event.
- **What I verified:** I read the fix and understood why `event.target` was undefined.
- **Outcome:** search and filters work again.

## Known limitations

- No photo uploads or notifications
- No email verification, password reset or login rate limiting
- The login token is kept in `localStorage`, which is exposed if the site ever has a script injection flaw
- A claim cannot be edited, withdrawn or sent again after rejection
- Approving a claim updates several documents without a database transaction
- The frontend has no automated tests
