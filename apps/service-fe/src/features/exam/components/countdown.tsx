import { Timer } from 'lucide-react';
import { useEffect, useState } from 'react';

const SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;
const PAD_LENGTH = 2;

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / SECOND_MS));
  const minutes = Math.floor(total / SECONDS_PER_MINUTE);
  const seconds = total % SECONDS_PER_MINUTE;
  return `${String(minutes).padStart(PAD_LENGTH, '0')}:${String(seconds).padStart(PAD_LENGTH, '0')}`;
}

export function Countdown({ startedAt, limitMin }: { startedAt: string; limitMin: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, SECOND_MS);
    return () => {
      clearInterval(timer);
    };
  }, []);

  const deadline = new Date(startedAt).getTime() + limitMin * SECONDS_PER_MINUTE * SECOND_MS;
  const remaining = deadline - now;
  return (
    <span className={remaining <= 0 ? 'flex items-center gap-1 text-destructive' : 'flex items-center gap-1'}>
      <Timer className="size-4" />
      <span className="font-mono">{remaining <= 0 ? '시간 종료' : formatRemaining(remaining)}</span>
    </span>
  );
}
