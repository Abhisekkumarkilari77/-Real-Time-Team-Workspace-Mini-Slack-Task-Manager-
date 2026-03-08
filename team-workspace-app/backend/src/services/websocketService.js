const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const Channel = require('../models/Channel');
const Workspace = require('../models/Workspace');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: env.clientUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error - No token'));

      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.id);

      if (!user) return next(new Error('Authentication error - User not found'));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.user.name} (${socket.user._id})`);
    socket.join(`user:${socket.user._id.toString()}`);
    User.findByIdAndUpdate(socket.user._id, { isOnline: true }).catch(() => {});

    // Handle user joining a channel
    socket.on('join_channel', async ({ channelId }) => {
      const channel = await Channel.findById(channelId);
      if (!channel) return;

      const workspace = await Workspace.findById(channel.workspace);
      if (!workspace) return;

      const isMember = workspace.members.some((m) => m.user.toString() === socket.user._id.toString());
      if (!isMember) return;

      if (channel.isPrivate && !channel.members.some((m) => m.toString() === socket.user._id.toString())) {
        return;
      }

      socket.join(channelId);
      console.log(`User ${socket.user.name} joined channel ${channelId}`);
    });

    // Handle user leaving a channel
    socket.on('leave_channel', ({ channelId }) => {
      socket.leave(channelId);
      console.log(`User ${socket.user.name} left channel ${channelId}`);
    });

    // Handle sending a message
    socket.on('send_message', (data) => {
      // Broadcast to the channel
      io.to(data.channelId).emit('receive_message', data);
    });

    // Typing Indicators
    socket.on('typing', ({ channelId, username }) => {
      socket.to(channelId).emit('user_typing', { username, channelId });
    });

    socket.on('stop_typing', ({ channelId, username }) => {
      socket.to(channelId).emit('user_stopped_typing', { username, channelId });
    });

    // Handling Disconnect
    socket.on('disconnect', () => {
      console.log(`User Disconnected: ${socket.user.name}`);
      User.findByIdAndUpdate(socket.user._id, { isOnline: false, lastSeen: new Date() }).catch(() => {});
    });
  });
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.io is not initialized');
  }
  return io;
};

module.exports = { initSocket, getIo };
