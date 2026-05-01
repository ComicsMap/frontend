import { cn } from '@/lib/utils';

type LoadingBounceSize = 'sm' | 'md' | 'lg' | 'xl';

interface LoadingBounceProps {
  children: string;
  size?: LoadingBounceSize;
  className?: string;
  delayStep?: number;
}

const sizeMap: Record<LoadingBounceSize, string> = {
  sm: 'text-5xl  [--stroke:2.5px] [--shadow-offset:3px]',
  md: 'text-7xl  [--stroke:3.5px] [--shadow-offset:4px]',
  lg: 'text-8xl  [--stroke:4px]   [--shadow-offset:5px]',
  xl: 'text-9xl  [--stroke:5px]   [--shadow-offset:6px]',
};

const DEFAULT_DELAY_STEP = 0.055;

export const TextBounce: React.FC<LoadingBounceProps> = ({
  className,
  size = 'md',
  children: text,
  delayStep = DEFAULT_DELAY_STEP,
}) => {
  const letters = text.split('');

  if (!letters.length) return null;

  return (
    <div
      className={cn(
        'relative inline-flex flex-col items-center font-bangers',
        className,
      )}
    >
      <div className="relative flex items-end">
        <div
          aria-hidden
          className="absolute -bottom-3 left-[10%] right-[10%] h-2 rounded-full bg-comic-ink opacity-30 blur-xs"
        />

        <span
          className={cn(
            'flex font-display tracking-widest leading-none select-none',
            sizeMap[size],
          )}
          aria-label={text}
          role="status"
        >
          {letters.map((char, i) => (
            <Letter
              key={i}
              char={char}
              index={i}
              total={letters.length}
              delayStep={delayStep}
            />
          ))}
        </span>
      </div>
    </div>
  );
};

interface LetterProps {
  char: string;
  index: number;
  delayStep: number;
  total: number;
}

const Letter: React.FC<LetterProps> = ({ char, index, delayStep }) => {
  const delay = `${index * delayStep}s`;

  if (char === ' ') {
    return <span className="inline-block w-[0.3em]" aria-hidden />;
  }

  return (
    <span
      aria-hidden
      className="inline-block text-comic-teal font-display animate-bounce-letter fill-mode-[both] drop-shadow-[4px_4px_0px_#1a1008] [paint-order:stroke_fill] [-webkit-text-stroke:var(--stroke,3.5px)_#1a1008]"
      style={{ animationDelay: delay }}
    >
      {char}
    </span>
  );
};
