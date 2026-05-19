import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData, Message } from './types.js'; // Note .js extension for ES modules if needed, or omit if bundler/tsx handles it. Wait, tsx resolves .ts if we don't specify, or .js. We'll use no extension for tsx compatibility, or just .js. Wait tsx is fine with .ts or omit, let's omit extension or use .ts. Wait, actually tsx supports omitting extension. Let's omit extension for now. Actually, using .js is standard for ES modules, but tsx handles omitting extensions like standard Node.

import crypto from 'crypto';

const app = express();
const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(httpServer, {
  cors: {
    origin: '*', // For development, allow any origin (Vite dev server handles this via proxy though, but just in case)
  }
});

const PORT = process.env.PORT || 3001;

// State
const users = new Map<string, string>(); // socket.id -> username
let messageHistory: Message[] = [];
const HISTORY_LIMIT = 50;

function addMessage(msg: Message) {
  messageHistory.push(msg);
  if (messageHistory.length > HISTORY_LIMIT) {
    messageHistory.shift();
  }
}

io.on('connection', (socket) => {
  // Wait for user to join with a username
  socket.on('join', ({ username }) => {
    socket.data.username = username;
    users.set(socket.id, username);
    
    // Join a room with their username for private messages
    socket.join(username);

    // Send history to the new user (only messages involving them, or global)
    const userHistory = messageHistory.filter(
      (m) => !m.to || m.to === username || m.username === username
    );
    socket.emit('history', userHistory);

    const onlineCount = users.size;
    const onlineUsersList = Array.from(users.values());
    
    // Send full list of online users to everyone
    io.emit('online:users', onlineUsersList);

    // Broadcast join to others
    socket.broadcast.emit('user:join', { username, onlineCount });
    // Update online count for everyone including the new user
    io.emit('online:count', onlineCount);
  });

  socket.on('message', ({ text, to }) => {
    const username = socket.data.username;
    if (!username) return;

    const msg: Message = {
      id: crypto.randomUUID(),
      username,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      to,
    };

    addMessage(msg);
    
    if (to) {
      // Send to recipient
      io.to(to).emit('message', msg);
      // Send back to sender if sender and recipient are different
      if (to !== username) {
        socket.emit('message', msg);
      }
    } else {
      io.emit('message', msg);
    }
  });

  socket.on('typing', ({ isTyping }) => {
    const username = socket.data.username;
    if (!username) return;
    socket.broadcast.emit('typing:update', { username, isTyping });
  });

  socket.on('disconnect', () => {
    const username = socket.data.username;
    if (username) {
      users.delete(socket.id);
      const onlineCount = users.size;
      const onlineUsersList = Array.from(users.values());
      
      io.emit('user:leave', { username, onlineCount });
      io.emit('online:count', onlineCount);
      io.emit('online:users', onlineUsersList);
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
