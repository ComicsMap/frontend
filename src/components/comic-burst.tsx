import { cn } from '@lib/utils';

export interface ComicBurstProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  size?: string;
  color?: string;
  colorDark?: string;
  textColor?: string;
  backgroundColor?: string;
  animate?: boolean;
  className?: string;
}

export const ComicBurst: React.FC<ComicBurstProps> = ({
  title,
  subtitle,
  size = 'min(640px, 86vw)',
  color = 'var(--comic-blue)',
  colorDark = 'var(--comic-blue-dark)',
  textColor = 'var(--comic-blue)',
  backgroundColor = '#ffffff',
  animate = true,
  className,
}) => (
  <div
    className={cn(
      'relative flex items-center justify-center',
      animate && 'animate-bobble',
      className,
    )}
    style={{ width: size, aspectRatio: '1.15 / 1' }}
  >
    <svg
      viewBox="0 0 600 520"
      preserveAspectRatio="xMidYMid meet"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <path
          id="cb-spikes"
          d="M 300,10 L 340,80 L 410,40 L 390,120 L 470,90 L 430,170
               L 540,150 L 470,210 L 590,260 L 470,290 L 560,360
               L 460,360 L 510,450 L 410,390 L 420,490 L 350,420
               L 300,510 L 250,420 L 180,490 L 190,390 L 90,450
               L 140,360 L 40,360 L 130,290 L 10,260 L 130,210
               L 70,150 L 170,170 L 130,90 L 210,120 L 190,40
               L 260,80 Z"
        />
      </defs>
      <use href="#cb-spikes" fill="var(--comic-ink)" />
      <g transform="translate(300 260) scale(0.93) translate(-300 -260)">
        <use href="#cb-spikes" fill={color} />
      </g>
      <g transform="translate(300 260) scale(0.86) translate(-300 -260)">
        <use href="#cb-spikes" fill={colorDark} />
      </g>
      <g transform="translate(300 260) scale(0.78) translate(-300 -260)">
        <use href="#cb-spikes" fill={backgroundColor} />
      </g>
    </svg>

    <div
      className="font-heading relative z-10 text-center leading-[0.9] tracking-[4px] [-webkit-text-stroke:3px_var(--comic-ink)]"
      style={{ color: textColor }}
    >
      <span className="drop-shadow-comic-md block text-[clamp(70px,12vw,130px)]">
        {title}
      </span>
      {subtitle && (
        <span className="font-heading drop-shadow-comic-md mt-1 block text-[clamp(40px,7vw,72px)]">
          {subtitle}
        </span>
      )}
    </div>
  </div>
);
