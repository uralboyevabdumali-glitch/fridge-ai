# Fridge AI

A mobile-first smart fridge and recipe application built with React, Vite, Express, and Google Gemini.

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Add a valid key to `.env`:

```text
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
```

Start the frontend and backend in separate terminals:

```powershell
npm run dev
npm run server
```

Open `http://localhost:5173`.

## Production

```powershell
npm run build
npm start
```

Open `http://localhost:3001`.
