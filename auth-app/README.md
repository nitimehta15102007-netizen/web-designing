# Experiment 9: User Authentication

Small browser app following the lab example: Node.js and Express handle the API, MongoDB stores user records and tasks, bcrypt hashes passwords, and JWT protects the profile and to-do routes.

## Setup

1. Use Node.js 18 or newer and start MongoDB locally, or use a MongoDB connection URI.
2. In this folder, install the packages with `npm install`.
3. Copy `.env.example` to `.env`. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a random secret of at least 32 characters.
4. Run `npm start`, then open [http://localhost:3000](http://localhost:3000).

## Routes

- `POST /register` — creates an account from `{ "email": "person@example.com", "password": "at-least-8-chars" }`.
- `POST /login` — checks the password and returns a signed JWT valid for one hour.
- `GET /profile` — protected route; send `Authorization: Bearer <token>`.
- `POST /logout` — tells the browser to remove its saved token.
- `GET /todos`, `POST /todos`, `PATCH /todos/:id`, `DELETE /todos/:id` — protected to-do list routes; tasks belong to the signed-in user.

The browser keeps the token in `sessionStorage` and sends it as a Bearer token when loading the protected profile and task list. Logout removes it from this browser tab. Since this is a class demonstration, it follows the lab's approach; a copied token can still be used until it expires, and `sessionStorage` is accessible to page JavaScript. Use an HTTP-only cookie and server-side revocation for a production application.

## Example requests

```sh
curl -i -H 'Content-Type: application/json' \
  -d '{"email":"person@example.com","password":"a-long-password"}' \
  http://localhost:3000/register
curl -i -H 'Content-Type: application/json' \
  -d '{"email":"person@example.com","password":"a-long-password"}' \
  http://localhost:3000/login
```
