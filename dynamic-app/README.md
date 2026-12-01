# Dynamic feedback website

A small Node.js and Express website for Experiment 10. The form sends feedback to the Express server, and the server returns the recent messages to the page. It uses no database; messages are held in memory and clear when the server restarts.

## Run locally

1. Install Node.js 20 or newer if it is not already installed.
2. In Terminal, open this folder and install the dependency:

   ```bash
   cd /Users/dimple/Desktop/niti/web-designing/dynamic-app
   npm install
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000). Stop the server with **Control+C**.

The server status endpoint is `/health`; the feedback list endpoint is `/api/feedback`.

## Optimizations included

- Static files in `/assets` are cached for one hour and can be revalidated with ETags and Last-Modified headers. HTML is revalidated, and API responses are not cached.
- The page loads the compact `assets/style.min.css` and `assets/app.min.js` files. Keep `style.css` and `app.js` as the readable source versions when making edits, and update the compact copies before publishing.
- The decorative local SVG uses lazy loading so the browser can defer downloading it until it is close to view.

## Deploying on AWS later

This folder is self-contained for a Node.js host: it has a `package.json` with a `start` command and the server listens on the host-provided `PORT`. For a Git repository containing both sites, select `dynamic-app` as the app's source or working directory in the hosting setup. Keep any account on its free plan and check the estimated resource costs before creating cloud resources.
