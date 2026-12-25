import http from 'http';
import app from './app.js';
import { connectDatabase } from './config/db.js';
import { env, validateRequiredEnv } from './config/env.js';
import { initSocket } from './sockets/socket.js';

async function startServer() {
  try {
    validateRequiredEnv();
    await connectDatabase();

    const httpServer = http.createServer(app);
    initSocket(httpServer);

    httpServer.listen(env.port, () => {
      console.log(
        `[SERVER] Royal Stay API listening on http://localhost:${env.port} (${env.nodeEnv})`
      );
    });
  } catch (err) {
    console.error('[STARTUP ERROR]', err.message);
    process.exit(1);
  }
}

startServer();
