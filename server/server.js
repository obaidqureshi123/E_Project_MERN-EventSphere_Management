const http = require('http');
const app = require('./app');
const config = require('./config/env');
const connectDB = require('./config/db');
const logger = require('./config/logger');
const { initSocket } = require('./utils/socket');

const startServer = async () => {
  try {
    await connectDB();
    const server = http.createServer(app);
    initSocket(server);

    server.listen(config.port, () => {
      logger.info(`EventSphere API running on http://localhost:${config.port} (${config.nodeEnv})`);
    });
  } catch (err) {
    logger.error('Failed to start EventSphere server', { error: err.message });
    process.exit(1);
  }
};

startServer();
