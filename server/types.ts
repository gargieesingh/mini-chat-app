export interface Message {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  to?: string; // Optional recipient for private messages
  system?: boolean;
}

export interface ServerToClientEvents {
  message: (message: Message) => void;
  'user:join': (data: { username: string; onlineCount: number }) => void;
  'user:leave': (data: { username: string; onlineCount: number }) => void;
  'typing:update': (data: { username: string; isTyping: boolean }) => void;
  history: (messages: Message[]) => void;
  'online:count': (count: number) => void;
  'online:users': (users: string[]) => void;
}

export interface ClientToServerEvents {
  message: (data: { text: string; to?: string }) => void;
  typing: (data: { isTyping: boolean }) => void;
  join: (data: { username: string }) => void;
}

export interface InterServerEvents {
  // empty
}

export interface SocketData {
  username: string;
}
