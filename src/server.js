import { createApp } from './app.js';
import { loadConfig } from './config/env.js';

const config = loadConfig(process.env);

const server = createApp().listen(config.port, error => {
  if (error) throw error;
  console.log(`TaskFlow API çalışıyor: http://localhost:${server.address().port}`);
});

function shutdown() {
  server.close();
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
