# Launchpad Backend

A tiny Express server that accepts registration form submissions and saves
them to `data/registrations.json`. No database installation needed.

## How to run

Open a terminal **inside this `backend` folder** and run:

```powershell
npm install
```
*(only needed the first time — downloads the required packages)*

```powershell
npm start
```

You should see:
```
✅ Launchpad backend running at http://localhost:4000
   Try it: http://localhost:4000/api/health
```

Keep this terminal window open while you use the registration form.

## Important: run both servers at the same time

You need **two terminal windows open together**:

1. One running the **frontend** (`npx serve` inside the main project folder) → `http://localhost:3000`
2. One running this **backend** (`npm start` inside this `backend` folder) → `http://localhost:4000`

The registration form on the website sends data to `http://localhost:4000/api/register`,
so the backend must be running for "Register your team" to work.

## Check submissions

While the backend is running, open this in your browser:
```
http://localhost:4000/api/registrations
```
This shows every team that has registered, as raw data. You can also just
open `data/registrations.json` in a text editor.

## Endpoints

| Method | URL                     | What it does                          |
|--------|-------------------------|----------------------------------------|
| GET    | /api/health             | Check the server is alive              |
| POST   | /api/register           | Save a new team registration           |
| GET    | /api/registrations      | List all registrations                 |

## Notes for later (when you're ready to go live)

- This stores data in a plain JSON file — fine for a hackathon with a few
  hundred teams, but swap for a real database (MongoDB, PostgreSQL, etc.)
  if you expect heavy traffic.
- `/api/registrations` has no password on it — anyone who knows the URL
  can see all submissions. Add authentication before deploying publicly.
- To actually put this online (not just on your own laptop), you'd deploy
  this folder to a free host like Render or Railway, then update the
  fetch URL in `js/script.js` from `localhost:4000` to your live backend URL.
