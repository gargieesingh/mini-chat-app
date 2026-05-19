import { motion } from 'framer-motion';
import type { Message } from '../../../server/types';
import { Avatar } from './Avatar';

interface Props {
  message: Message;
  isSelf: boolean;
}

export function MessageBubble({ message, isSelf }: Props) {
  if (message.system) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-center my-6"
      >
        <span className="bg-slate-100 text-slate-500 text-xs px-4 py-1.5 rounded-full font-medium">
          {message.text}
        </span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 150, damping: 20 }}
      className={`flex w-full mb-6 ${isSelf ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex max-w-[70%] gap-3 ${isSelf ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar (only for others) */}
        {!isSelf && (
          <Avatar username={message.username} className="w-8 h-8 text-[10px]" />
        )}

        <div className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
          <div
            className={`
              px-5 py-3.5 text-[15px] leading-relaxed break-words break-all
              ${isSelf 
                ? 'bg-emerald-600 text-white rounded-[1.25rem] rounded-br-sm shadow-md shadow-emerald-600/20' 
                : 'bg-white text-slate-900 rounded-[1.25rem] rounded-bl-sm border border-slate-200 shadow-sm'
              }
            `}
          >
            {message.text}
          </div>
          
          <div className="flex items-center gap-1 mt-1.5 px-1">
            <span className="text-[11px] font-medium text-slate-400">
              {message.timestamp}
            </span>
            {isSelf && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-emerald-500 ml-1">
                <path d="M20 6L9 17l-5-5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
