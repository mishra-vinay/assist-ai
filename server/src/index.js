import dotenv from 'dotenv';
import { createApp } from './app.js';
import { closePool } from './config/database.js';

dotenv.config({ quiet: true });

const port = Number(process.env.PORT || 5000);
const app = createApp();

const server = app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});

async function shutdown() {
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
