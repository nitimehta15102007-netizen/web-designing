# Private Journal (MERN)

A small React journal with a Node.js/Express API, MongoDB storage, and register/login/logout. Passwords use bcrypt; the signed JWT stays in an HTTP-only cookie. Each account can see and delete only its own entries.

## Run locally

1. Install Node.js 20+ and start MongoDB locally, or create an Atlas database.
2. In Terminal:

   ```bash
   cd /Users/dimple/Desktop/niti/web-designing/mern-app
   npm install
   cp .env.example .env
   ```

3. Edit `.env`: set `MONGODB_URI` and replace `JWT_SECRET` with a private random string of at least 32 characters.
4. Run `npm start` and open http://localhost:3000. Stop with Control+C.

Cookies are HTTP-only and SameSite Strict; they use Secure in production. React loads from esm.sh, so a browser internet connection is needed.
