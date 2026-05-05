# Live Deployment Guide

Target URL:

```txt
http://talkforweb.in/work/AssistFlow-AI
```

## Push To GitHub

Create a new empty repository on GitHub named `AssistFlow-AI`, then run:

```bash
git init
git add .
git commit -m "Initial commit: AI website chatbot with admin panel"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/AssistFlow-AI.git
git push -u origin main
```

Do not commit `.env`. It is already ignored by `.gitignore`.

## Live Server Requirements

The project needs:

- Node.js 20 or newer
- MySQL
- A domain or subfolder reverse proxy to the Node app
- Environment variables from `.env.example`

This is not a plain PHP/static upload because the chatbot and admin panel use an Express API.

## Install On Server

SSH into the server and clone the repo:

```bash
cd /home/YOUR_USER/apps
git clone https://github.com/YOUR_USERNAME/AssistFlow-AI.git
cd AssistFlow-AI
npm install
```

Create `.env`:

```txt
PORT=5055
CLIENT_URL=http://talkforweb.in
JWT_SECRET=replace-with-a-long-random-secret

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=YOUR_DB_USER
DB_PASSWORD=YOUR_DB_PASSWORD
DB_NAME=YOUR_DB_NAME

OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-5.4-mini

ADMIN_NAME=Demo Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeThisStrongPassword

VITE_BASE_PATH=/work/AssistFlow-AI/
VITE_API_URL=/work/AssistFlow-AI/api
```

Create the database in cPanel or MySQL, then run:

```bash
npm run setup
npm run build
```

Start the app with PM2:

```bash
npm install -g pm2
pm2 start server/src/index.js --name assistflow-ai
pm2 save
pm2 startup
```

## Apache Reverse Proxy

Point the subfolder URL to the Node app running on port `5055`.

See the full Apache guide here: `docs/apache-deployment.md`.

Apache virtual host example:

```apache
ProxyPreserveHost On
ProxyPass /work/AssistFlow-AI/ http://127.0.0.1:5055/
ProxyPassReverse /work/AssistFlow-AI/ http://127.0.0.1:5055/
```

After Apache reload, open:

```txt
http://talkforweb.in/work/AssistFlow-AI
http://talkforweb.in/work/AssistFlow-AI/admin
```

## cPanel Node.js App Alternative

If your hosting has **Setup Node.js App**:

1. Create a Node app with app root pointing to this project folder.
2. Set startup file to `server/src/index.js`.
3. Add the `.env` variables in the cPanel UI.
4. Run `npm install`, `npm run setup`, and `npm run build` from the cPanel terminal.
5. Configure the app URL or proxy path as `/work/AssistFlow-AI`.

If your hosting does not support Node.js, host the API on a Node platform such as Render or Railway, then build the frontend with `VITE_API_URL` pointing to that API.
