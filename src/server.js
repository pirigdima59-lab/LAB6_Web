import 'dotenv/config';
import { createApp } from './app.js';
import { db } from './db.js';

const PORT = Number(process.env.PORT) || 8080;
const app = createApp();

async function start() {
  try {
    await db.one('SELECT 1 AS ok');
    console.log('Connected to PostgreSQL successfully');
  } catch (err) {
    console.warn('Warning: PostgreSQL is not reachable at startup:', err.message);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`URL Shortener running on http://localhost:${PORT}`);
    console.log(`Swagger UI available at http://localhost:${PORT}/docs`);
  });
}

start();
