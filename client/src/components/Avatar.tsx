

interface AvatarProps {
  username: string;
  className?: string;
}

export function Avatar({ username, className = "w-10 h-10 text-sm" }: AvatarProps) {
  // Hash the username to get a hue value (0–360)
  let h = 0;
  for (let i = 0; i < username.length; i++) {
    h = username.charCodeAt(i) + ((h << 5) - h);
  }
  const hue = Math.abs(h) % 360;
  
  // Background color: hsl(hue, 65%, 55%)
  const backgroundColor = `hsl(${hue}, 65%, 55%)`;

  // Get the first two characters of the username, uppercase
  // Handles names shorter than 2 characters gracefully
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold text-white select-none shrink-0 ${className}`}
      style={{ backgroundColor }}
    >
      {initials}
    </div>
  );
}
