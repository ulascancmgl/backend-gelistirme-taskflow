import { createApp } from './app.js';
import { loadConfig } from './config/env.js';
import { createJsonStore } from './database/json-store.js';
import { createServices } from './services/index.js';

const config = loadConfig(process.env);
const store = createJsonStore(config.dataFile);
store.read(); // Bozuk veri dosyasıyla sunucu hiç başlamasın.
const app = createApp({
  services: createServices({ store, jwtSecret: config.jwtSecret }),
  proxyHops: config.proxyHops,
});

const server = app.listen(config.port, error => {
  if (error) throw error;
  console.log(`TaskFlow API çalışıyor: http://localhost:${server.address().port}`);
});

function shutdown() {
  server.close();
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
