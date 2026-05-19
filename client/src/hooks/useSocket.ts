import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents, Message } from '../../../server/types'; // types are up two dirs from hooks? src/hooks -> src -> client -> server

// Wait, the hook is in src/hooks/useSocket.ts.
// Its path relative to root: client/src/hooks/useSocket.ts
// Root server types: server/types.ts
// So path is ../../../server/types
// Wait! client/src/hooks/useSocket.ts -> client/src/hooks (0), client/src (1), client (2), root (3), server/types.ts
// Correct: ../../../server/types

export function useSocket() {
  const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(0);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to the proxy we set up in vite.config.ts
    const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io('/');
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('history', (history) => {
      setMessages(history);
    });

    socket.on('message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('user:join', ({ username, onlineCount: count }) => {
      setOnlineCount(count);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          username: 'system',
          text: `• ${username} joined`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          system: true,
        },
      ]);
    });

    socket.on('user:leave', ({ username, onlineCount: count }) => {
      setOnlineCount(count);
      setTypingUsers((prev) => prev.filter((u) => u !== username));
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          username: 'system',
          text: `• ${username} left`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          system: true,
        },
      ]);
    });

    socket.on('typing:update', ({ username, isTyping }) => {
      setTypingUsers((prev) => {
        if (isTyping) {
          if (!prev.includes(username)) return [...prev, username];
          return prev;
        } else {
          return prev.filter((u) => u !== username);
        }
      });
    });

    socket.on('online:count', (count) => {
      setOnlineCount(count);
    });

    socket.on('online:users', (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sendMessage = useCallback((text: string, to?: string) => {
    if (socketRef.current) {
      socketRef.current.emit('message', { text, to });
    }
  }, []);

  const sendTyping = useCallback((isTyping: boolean) => {
    if (socketRef.current) {
      socketRef.current.emit('typing', { isTyping });
    }
  }, []);

  const join = useCallback((username: string) => {
    if (socketRef.current) {
      socketRef.current.emit('join', { username });
    }
  }, []);

  return {
    isConnected,
    messages,
    typingUsers,
    onlineCount,
    onlineUsers,
    sendMessage,
    sendTyping,
    join,
  };
}
