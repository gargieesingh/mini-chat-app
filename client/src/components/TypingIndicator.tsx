import { useEffect, useState } from 'react';

interface Props {
  typingUsers: string[];
}

export function TypingIndicator({ typingUsers }: Props) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (typingUsers.length === 0) return;
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);
    return () => clearInterval(interval);
  }, [typingUsers.length]);

  if (typingUsers.length === 0) {
    return <div style={{ height: '20px', opacity: 0, transition: 'opacity 0.3s' }}></div>;
  }

  const text = typingUsers.length === 1
    ? `${typingUsers[0]} is typing`
    : `${typingUsers.length} people are typing`;

  return (
    <div style={{ height: '20px', color: 'var(--muted)', fontSize: '12px', opacity: 1, transition: 'opacity 0.3s' }}>
      • {text}{dots}
    </div>
  );
}
