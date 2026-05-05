# AI Website Chatbot with Admin Knowledge Panel

A client-ready full-stack demo for a website chatbot that answers from saved FAQs, remembers short session context, captures leads, and gives admins a clean panel for managing chatbot knowledge.

## Demo Links

- Local website demo: `http://localhost:5000`
- Local admin panel: `http://localhost:5000/admin`
- GitHub repo: add your repository URL after pushing
- Live demo: `http://talkforweb.in/work/AssistFlow-AI`

## Features

- React website preview with responsive chatbot widget
- Express API with MySQL persistence
- Admin login with JWT and bcrypt password hashing
- FAQ knowledge CRUD from the admin panel
- Dashboard totals for FAQs, leads, and chat sessions
- Lead capture for name, email, phone number, and requirement
- Session memory for visitor name, contact details, last topic, and recent messages
- OpenAI Responses API integration with a fallback answer path

## Tech Stack

- Frontend: React, Vite, Lucide icons, CSS
- Backend: Node.js, Express.js, MySQL, JWT, bcrypt, dotenv
- AI: OpenAI SDK with the Responses API
- Database tables: `admins`, `knowledge_base`, `chat_sessions`, `chat_messages`, `leads`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
cp .env.example .env
```

3. Update `.env` if your MySQL credentials differ from the defaults.

4. Create tables and seed demo data:

```bash
npm run setup
```

5. Start the API and React app:

```bash
npm run dev
```

The default admin login from `.env.example` is:

```txt
admin@example.com
Admin@12345
```

## OpenAI Setup

Add your key to `.env`:

```txt
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-5.4-mini
```

The backend sends the visitor question, matched knowledge base content, known visitor context, and recent conversation history to the model. If the API key is missing or the request fails, the chatbot still replies from the closest saved FAQ.

OpenAI currently recommends the Responses API for new projects and lists current models through its model guide:

- https://platform.openai.com/docs/api-reference/responses
- https://developers.openai.com/api/docs/models

## Useful Scripts

```bash
npm run setup      # Create database tables and seed demo content
npm run server     # Start Express API on port 5000
npm run client     # Start Vite app on port 5173
npm run dev        # Run API and frontend together
npm run build      # Build React app for production
npm start          # Start API and serve dist when built
```

## Deployment Notes

For a simple live demo on `http://talkforweb.in/work/AssistFlow-AI`:

1. Push this project to GitHub.
2. Create a hosted MySQL database.
3. Deploy the Node app to a VPS, cPanel Node.js app, Render, Railway, or another Node-capable host.
4. Add environment variables from `.env.example`.
5. Run `npm run setup` once against the production database.
6. Run `npm run build`, then `npm start`.

The Express server serves the built React app from `dist`, so one Node deployment can host both frontend and backend.

When deploying under `/work/AssistFlow-AI`, set these frontend build variables before `npm run build`:

```txt
VITE_BASE_PATH=/work/AssistFlow-AI/
VITE_API_URL=/work/AssistFlow-AI/api
```

The server should proxy `http://talkforweb.in/work/AssistFlow-AI` to the running Node app.

For Apache-specific setup, see `docs/apache-deployment.md`.

## GitHub Push Steps

```bash
git init
git add .
git commit -m "Initial commit: AI website chatbot with admin panel"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/AssistFlow-AI.git
git push -u origin main
```

Keep `.env` private. Only commit `.env.example`.
