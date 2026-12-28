import { createApp } from './app.js';
import { loadConfig } from './config/env.js';
import { openDatabase } from './database/connection.js';
import { createServices } from './services/index.js';

const config = loadConfig(process.env);
const db = openDatabase(config.databasePath);
const app = createApp({ services: createServices({ db, jwtSecret: config.jwtSecret }) });

const server = app.listen(config.port, error => {
  if (error) throw error;
  console.log(`TaskFlow API çalışıyor: http://localhost:${server.address().port}`);
});

function shutdown() {
  server.close(() => db.close());
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
