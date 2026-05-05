# Apache Deployment

Use Apache as the public server and run the Node.js app behind it.

Target URL:

```txt
http://talkforweb.in/work/AssistFlow-AI
```

## Important

Apache alone cannot run this project as a normal static/PHP folder because the chatbot needs:

- Express.js API
- MySQL database access
- JWT admin login
- OpenAI API calls

So Apache should reverse proxy the `/work/AssistFlow-AI` URL to the Node app.

## 1. Enable Apache Proxy Modules

On Ubuntu/Debian:

```bash
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2enmod headers
sudo systemctl restart apache2
```

On XAMPP/Windows, enable these modules in `httpd.conf` by removing `#`:

```apache
LoadModule proxy_module modules/mod_proxy.so
LoadModule proxy_http_module modules/mod_proxy_http.so
LoadModule headers_module modules/mod_headers.so
```

Restart Apache after editing.

## 2. Server Environment

Create `.env` on the live server:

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

## 3. Install And Build

```bash
git clone https://github.com/YOUR_USERNAME/AssistFlow-AI.git
cd AssistFlow-AI
npm install
npm run setup
npm run build
```

## 4. Run Node App

Use PM2 so the app stays online:

```bash
npm install -g pm2
pm2 start server/src/index.js --name assistflow-ai
pm2 save
pm2 startup
```

The Node app should now run locally on:

```txt
http://127.0.0.1:5055
```

## 5. Apache Reverse Proxy

Add this inside the Apache virtual host for `talkforweb.in`:

```apache
ProxyPreserveHost On
ProxyPass /work/AssistFlow-AI/ http://127.0.0.1:5055/
ProxyPassReverse /work/AssistFlow-AI/ http://127.0.0.1:5055/

ProxyPass /work/AssistFlow-AI http://127.0.0.1:5055/
ProxyPassReverse /work/AssistFlow-AI http://127.0.0.1:5055/
```

Restart Apache:

```bash
sudo systemctl restart apache2
```

Then open:

```txt
http://talkforweb.in/work/AssistFlow-AI
http://talkforweb.in/work/AssistFlow-AI/admin
```

## Shared Hosting Note

If your Apache hosting does not allow Node.js, PM2, SSH, or reverse proxy configuration, deploy only the React frontend on that Apache server and host the backend separately on Render, Railway, VPS, or any Node.js host.

In that case build the frontend with:

```txt
VITE_BASE_PATH=/work/AssistFlow-AI/
VITE_API_URL=https://your-node-api-domain.com/api
```
