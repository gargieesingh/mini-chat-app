import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from './hooks/useSocket';
import { NameEntry } from './components/NameEntry';
import { Lobby } from './views/Lobby';
import { Conversation } from './views/Conversation';

type Screen = 'auth' | 'lobby' | 'conversation';

function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [currentScreen, setCurrentScreen] = useState<Screen>('auth');
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [direction, setDirection] = useState<number>(0); // 1 = slide right, -1 = slide left

  const {
    messages,
    typingUsers,
    onlineUsers,
    sendMessage,
    sendTyping,
    join,
  } = useSocket();

  const handleJoin = (name: string) => {
    setCurrentUser(name);
    join(name);
    setDirection(1);
    setCurrentScreen('lobby');
  };

  const handleSelectChat = (username: string) => {
    setActiveChat(username);
    setDirection(1);
    setCurrentScreen('conversation');
  };

  const handleBackToLobby = () => {
    setDirection(-1);
    setCurrentScreen('lobby');
  };

  return (
    <div
      className={`min-h-[100dvh] w-full overflow-x-hidden relative ${
        currentScreen === 'auth'
          ? 'flex items-center justify-center p-4 md:p-8'
          : 'flex flex-col'
      }`}
    >
      <AnimatePresence mode="wait">
        {currentScreen === 'auth' && (
          <motion.div
            key="auth"
            initial={{ x: direction * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -60, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="w-full flex justify-center items-center"
          >
            <NameEntry onJoin={handleJoin} />
          </motion.div>
        )}

        {currentScreen === 'lobby' && (
          <motion.div
            key="lobby"
            initial={{ x: direction * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -60, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="w-full flex-1 flex flex-col"
          >
            <Lobby
              currentUser={currentUser || ''}
              messages={messages}
              typingUsers={typingUsers}
              onlineUsers={onlineUsers}
              onSelectChat={handleSelectChat}
            />
          </motion.div>
        )}

        {currentScreen === 'conversation' && activeChat && (
          <motion.div
            key="conversation"
            initial={{ x: direction * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -60, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="w-full flex-1 flex flex-col"
          >
            <Conversation
              currentUser={currentUser || ''}
              activeChat={activeChat}
              messages={messages}
              typingUsers={typingUsers}
              onlineUsers={onlineUsers}
              onSendMessage={sendMessage}
              onSendTyping={sendTyping}
              onSelectChat={setActiveChat}
              onBackToLobby={handleBackToLobby}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
