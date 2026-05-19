import { motion, AnimatePresence } from 'framer-motion';
import { ChatCircleDots, ArrowRight } from '@phosphor-icons/react';
import { Avatar } from '../components/Avatar';
import type { Message } from '../../../server/types';

interface LobbyProps {
  currentUser: string;
  messages: Message[];
  typingUsers: string[];
  onlineUsers: string[];
  onSelectChat: (username: string) => void;
}

export function Lobby({ currentUser, messages, typingUsers, onlineUsers, onSelectChat }: LobbyProps) {
  const availableOnlineUsers = onlineUsers.filter((u) => u !== currentUser);

  // Derive conversations from messages
  const conversationsMap = new Map<string, { lastMessage: string; timestamp: string }>();
  messages.forEach((msg) => {
    if (msg.system) return;
    const otherUser = msg.username === currentUser ? msg.to : msg.username;
    if (otherUser && otherUser !== currentUser) {
      conversationsMap.set(otherUser, { lastMessage: msg.text, timestamp: msg.timestamp });
    }
  });
  const conversations = Array.from(conversationsMap.entries()).map(([name, data]) => ({
    name,
    ...data,
  }));

  return (
    <div className="w-full min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-50 px-6 py-4 flex justify-between items-center text-slate-900 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
            <ChatCircleDots size={20} weight="fill" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            chat
          </span>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/50 py-1.5 pl-3 pr-1.5 rounded-full">
          <span className="text-xs font-semibold text-slate-600">@{currentUser}</span>
          <Avatar username={currentUser} className="w-8 h-8 text-[11px]" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 md:py-12 flex justify-center items-start">
        <div className="w-full md:w-[80%] flex flex-col md:flex-row gap-8 min-h-[500px]">
          
          {/* Left Panel: Your Chats */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl shadow-slate-200/60 flex-1 flex flex-col overflow-hidden p-6 md:p-8">
            <div className="flex justify-between items-center mb-6 px-2">
              <h2 className="text-lg font-bold text-slate-900">Your chats</h2>
              {conversations.length > 0 && (
                <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {conversations.length}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
              {conversations.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 italic">
                  <p className="text-sm">No recent conversations.</p>
                  <p className="text-xs mt-1">Select an online user to start chatting.</p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {conversations.map((conv, i) => {
                    const isOnline = onlineUsers.includes(conv.name);
                    const isTyping = typingUsers.includes(conv.name);

                    return (
                      <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ delay: i * 0.03 }}
                        key={conv.name}
                        onClick={() => onSelectChat(conv.name)}
                        className="w-full text-left p-4 rounded-2xl flex items-center gap-4 hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all group"
                      >
                        <div className="relative shrink-0">
                          <Avatar username={conv.name} className="w-12 h-12 text-sm" />
                          <div
                            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white transition-colors duration-300 ${
                              isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                            }`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className="font-bold text-sm text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                              @{conv.name}
                            </h3>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {conv.timestamp}
                            </span>
                          </div>
                          <p className={`text-xs truncate ${isTyping ? 'text-emerald-600 animate-pulse font-medium' : 'text-slate-500'}`}>
                            {isTyping ? 'Typing...' : conv.lastMessage}
                          </p>
                        </div>
                        <ArrowRight size={16} className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all shrink-0" />
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Right Panel: Online Now */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl shadow-slate-200/60 w-full md:w-[320px] flex flex-col overflow-hidden p-6 md:p-8 shrink-0">
            <div className="flex justify-between items-center mb-6 px-2">
              <h2 className="text-lg font-bold text-slate-900">Online now</h2>
              <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                {availableOnlineUsers.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
              {availableOnlineUsers.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 italic">
                  <p className="text-sm">No one else is online right now.</p>
                </div>
              ) : (
                availableOnlineUsers.map((user) => (
                  <button
                    key={user}
                    onClick={() => onSelectChat(user)}
                    className="w-full text-left p-3.5 rounded-2xl flex items-center gap-3 hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all group"
                  >
                    <div className="relative shrink-0">
                      <Avatar username={user} className="w-10 h-10 text-xs" />
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
                    </div>
                    <span className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                      @{user}
                    </span>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all ml-auto shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
