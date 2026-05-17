'use client';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@comics-map/shared/constants/users.constants';
import { cn } from '@lib/utils';
import { useMemo } from 'react';

export type PasswordStrengthMeterProps = {
  password: string;
  className?: string;
};

type Score = 0 | 1 | 2 | 3 | 4;

const LEVELS: Record<Score, { label: string; color: string }> = {
  0: { label: '', color: 'bg-muted' },
  1: { label: 'WEAK', color: 'bg-comic-red' },
  2: { label: 'MEDIUM', color: 'bg-comic-orange' },
  3: { label: 'GOOD', color: 'bg-comic-yellow' },
  4: { label: 'STRONG', color: 'bg-comic-green' },
};

const computeScore = (password: string): Score => {
  if (!password) return 0;

  if (password.length > PASSWORD_MAX_LENGTH) return 1;

  let score = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  return score as Score;
};

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  className,
}) => {
  const score = useMemo(() => computeScore(password), [password]);
  const { label, color } = LEVELS[score];

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-sm border transition-colors',
              i <= score ? color : 'bg-muted',
            )}
          />
        ))}
      </div>
      {label && (
        <p className="text-muted-foreground font-heading text-xs font-medium tracking-wide">
          STRENGTH: <span className="text-foreground">{label}</span>
        </p>
      )}
    </div>
  );
};
