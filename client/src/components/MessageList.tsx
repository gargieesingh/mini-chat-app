import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Message } from '../../../server/types';
import { MessageBubble } from './MessageBubble';

interface Props {
  messages: Message[];
  currentUser: string;
}

export function MessageList({ messages, currentUser }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [showNudge, setShowNudge] = useState(false);

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowNudge(false);
  };

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    // If we are close to the bottom (within 50px), hide nudge
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    if (isAtBottom && showNudge) {
      setShowNudge(false);
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;

    // Small delay to allow layout to settle before scrolling
    setTimeout(() => {
      if (isAtBottom) {
        scrollToBottom();
      } else {
        setShowNudge(true);
      }
    }, 100);
  }, [messages]);

  return (
    <div className="flex-1 relative min-h-0 flex flex-col">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-6 py-6 md:px-10 flex flex-col"
      >
        <div className="text-center mb-8 mt-2">
          <span className="bg-slate-200/50 text-slate-500 text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
            Today
          </span>
        </div>
        
        <div className="flex flex-col">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} isSelf={msg.username === currentUser} />
          ))}
          <div ref={endRef} className="h-4 shrink-0" />
        </div>
      </div>

      <AnimatePresence>
        {showNudge && (
          <motion.button
            initial={{ opacity: 0, y: 10, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 10, x: "-50%" }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={scrollToBottom}
            className="absolute bottom-6 left-1/2 bg-white text-emerald-600 border border-slate-200 shadow-lg shadow-slate-200/50 rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-2 transition-colors hover:border-emerald-200"
          >
            <span>↓</span>
            <span>New messages</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
