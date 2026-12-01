# Dynamic feedback website

A small Node.js and Express app. Visitors can submit a name and message, and see the 50 most recent messages. Messages are stored in memory and reset when the server restarts.

## Run locally

1. Install Node.js 20 or newer.
2. In Terminal, run:

   ```bash
   cd /Users/dimple/Desktop/niti/web-designing/dynamic-app
   npm install
   npm start
   ```

3. Open http://localhost:3000. Stop the server with Control+C.

The app uses three main files: `server.js`, `public/index.html` (page, styles, and browser code), and `package.json`.
