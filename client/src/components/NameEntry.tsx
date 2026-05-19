import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChatCircleDots } from '@phosphor-icons/react';

interface Props {
  onJoin: (name: string) => void;
}

export function NameEntry({ onJoin }: Props) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onJoin(name.trim());
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="bg-white p-10 rounded-[2.5rem] w-full max-w-md border border-slate-200/50 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)]"
    >
      <div className="flex flex-col items-center mb-8">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6">
          <ChatCircleDots size={32} weight="fill" />
        </div>
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 mb-2">Welcome Back</h2>
        <p className="text-slate-500 text-center text-sm">
          Enter a display name to join the workspace and start chatting with your team.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="name-input" className="text-sm font-medium text-slate-700 ml-1">
            Display Name
          </label>
          <input
            id="name-input"
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sarah Connor"
            maxLength={20}
            className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-900 placeholder:text-slate-400"
          />
        </div>
        
        <motion.button 
          whileTap={{ scale: 0.98 }}
          type="submit" 
          disabled={!name.trim()}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-4 rounded-2xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Join Workspace
        </motion.button>
      </form>
    </motion.div>
  );
}
