const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const logger = require('../config/logger');

let ioInstance = null;

const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: config.clientUrl,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, config.jwtSecret);
        socket.user = decoded;
      } catch {
        // Allow read-only public room connections for live floor plan & schedule updates
      }
    }
    next();
  });

  ioInstance.on('connection', (socket) => {
    if (socket.user?.id) {
      socket.join(`user:${socket.user.id}`);
      socket.join(`role:${socket.user.role}`);
    }

    socket.on('expo:join', (expoId) => {
      if (expoId) {
        socket.join(`expo:${expoId}`);
      }
    });

    socket.on('expo:leave', (expoId) => {
      if (expoId) {
        socket.leave(`expo:${expoId}`);
      }
    });

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  logger.info('Socket.io real-time engine initialized');
  return ioInstance;
};

const getIO = () => ioInstance;

const emitExpoUpdate = (expoId, eventName, payload) => {
  if (!ioInstance) return;
  ioInstance.to(`expo:${expoId}`).emit(eventName, payload);
  ioInstance.emit(`global:${eventName}`, { expoId, ...payload });
};

const emitUserNotification = (userId, payload) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId.toString()}`).emit('notification:new', payload);
};

module.exports = { initSocket, getIO, emitExpoUpdate, emitUserNotification };
