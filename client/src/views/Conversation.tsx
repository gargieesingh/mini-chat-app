import { useState, useRef, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatCircleDots, ArrowLeft, PaperPlaneRight, Phone, VideoCamera, Circle } from '@phosphor-icons/react';
import { Avatar } from '../components/Avatar';
import { MessageList } from '../components/MessageList';
import type { Message } from '../../../server/types';

interface ConversationProps {
  currentUser: string;
  activeChat: string;
  messages: Message[];
  typingUsers: string[];
  onlineUsers: string[];
  onSendMessage: (text: string, to?: string) => void;
  onSendTyping: (isTyping: boolean) => void;
  onSelectChat: (username: string) => void;
  onBackToLobby: () => void;
}

export function Conversation({
  currentUser,
  activeChat,
  messages,
  typingUsers,
  onlineUsers,
  onSendMessage,
  onSendTyping,
  onSelectChat,
  onBackToLobby,
}: ConversationProps) {
  const [text, setText] = useState('');
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSendMessage(text.trim(), activeChat);
      setText('');
      onSendTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    onSendTyping(true);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      onSendTyping(false);
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  // Sync input field clearing when switching active chat
  useEffect(() => {
    setText('');
    onSendTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [activeChat]);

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

  // Filter messages for current active chat
  const activeMessages = messages.filter((msg) => {
    if (msg.system) return true;
    return (
      (msg.username === currentUser && msg.to === activeChat) ||
      (msg.username === activeChat && msg.to === currentUser)
    );
  });

  const isOnline = onlineUsers.includes(activeChat);
  const isActiveTyping = typingUsers.includes(activeChat);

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
        <div className="w-full md:w-[80%] flex flex-col md:flex-row gap-8 h-[calc(100vh-12rem)] md:h-[650px] min-h-[500px]">
          
          {/* Left Column: Your Chats (30%) */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl shadow-slate-200/60 w-full md:w-[30%] flex flex-col overflow-hidden p-6 shrink-0 hidden md:flex">
            <div className="flex justify-between items-center mb-6 px-2">
              <h2 className="text-base font-bold text-slate-900">Your chats</h2>
              {conversations.length > 0 && (
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {conversations.length}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5">
              {conversations.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-slate-400 italic">
                  <p className="text-xs">No recent conversations.</p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {conversations.map((conv, i) => {
                    const convOnline = onlineUsers.includes(conv.name);
                    const convTyping = typingUsers.includes(conv.name);
                    const isActive = conv.name === activeChat;

                    return (
                      <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ delay: i * 0.03 }}
                        key={conv.name}
                        onClick={() => onSelectChat(conv.name)}
                        className={`w-full text-left p-3 rounded-2xl flex items-center gap-3 transition-all relative overflow-hidden ${
                          isActive
                            ? 'bg-emerald-50/60 border border-emerald-100/50 shadow-sm'
                            : 'hover:bg-slate-50 border border-transparent'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeChatIndicator"
                            className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 rounded-r-full"
                          />
                        )}
                        <div className="relative shrink-0">
                          <Avatar username={conv.name} className="w-10 h-10 text-xs" />
                          <div
                            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                              convOnline ? 'bg-emerald-500' : 'bg-slate-300'
                            }`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h3 className={`font-bold text-xs truncate ${isActive ? 'text-emerald-800' : 'text-slate-900'}`}>
                              @{conv.name}
                            </h3>
                            <span className={`text-[9px] shrink-0 ${isActive ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                              {conv.timestamp}
                            </span>
                          </div>
                          <p className={`text-[11px] truncate ${isActive ? 'text-emerald-700' : 'text-slate-500'} ${convTyping ? 'animate-pulse font-medium' : ''}`}>
                            {convTyping ? 'Typing...' : conv.lastMessage}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Right Column: Chat Window (70%) */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl shadow-slate-200/60 flex-1 flex flex-col overflow-hidden relative">
            {/* Window Header */}
            <header className="px-6 py-4 md:px-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10 shadow-sm shadow-slate-100/50">
              <div className="flex items-center gap-3">
                {/* Back Button */}
                <button
                  onClick={onBackToLobby}
                  className="p-2 rounded-full border border-slate-100 text-slate-500 hover:bg-slate-50 hover:text-emerald-600 transition-colors"
                >
                  <ArrowLeft size={18} weight="bold" />
                </button>

                <div className="relative">
                  <Avatar username={activeChat} className="w-10 h-10 text-xs" />
                  {isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm leading-tight">
                    @{activeChat}
                  </h3>
                  <div className="flex items-center gap-1 mt-0.5">
                    {isOnline ? (
                      <>
                        <Circle size={6} weight="fill" className="text-emerald-500" />
                        <span className="text-[10px] text-emerald-600 font-medium">
                          {isActiveTyping ? 'Typing...' : 'Online'}
                        </span>
                      </>
                    ) : (
                      <span className="text-[10px] text-slate-400">Offline</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="w-9 h-9 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors">
                  <Phone size={18} />
                </button>
                <button className="w-9 h-9 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors">
                  <VideoCamera size={18} />
                </button>
              </div>
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto bg-slate-50/80 min-h-0 flex flex-col">
              <MessageList messages={activeMessages} currentUser={currentUser} />
            </div>

            {/* Input Bar */}
            <div className="p-4 md:p-6 bg-white border-t border-slate-100 shrink-0">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 bg-slate-50 p-1.5 pl-5 rounded-3xl border border-slate-200 focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:border-emerald-400 focus-within:bg-white transition-all shadow-inner shadow-slate-100"
              >
                <input
                  autoFocus
                  type="text"
                  value={text}
                  onChange={handleChange}
                  placeholder={`Message @${activeChat}...`}
                  className="flex-1 bg-transparent border-none outline-none text-slate-900 placeholder:text-slate-400 py-2.5 text-sm"
                />
                <motion.button
                  whileTap={text.trim() ? { scale: 0.92 } : {}}
                  type="submit"
                  disabled={!text.trim()}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
                    text.trim()
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <PaperPlaneRight size={18} weight={text.trim() ? "fill" : "regular"} />
                </motion.button>
              </form>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
