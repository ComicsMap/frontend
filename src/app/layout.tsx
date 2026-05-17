import ReactQueryProvider from '@components/providers/react-query-provider';
import { SessionProvider } from '@components/providers/session-provider';
import { TooltipProvider } from '@components/ui/tooltip';
import { APP_NAME } from '@constants/index';
import { NODE_ENV } from '@lib/env';
import { cn } from '@lib/utils';
import '@styles/globals.css';
import type { Metadata } from 'next';
import { Bangers, Special_Elite } from 'next/font/google';

const bangers = Bangers({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bangers',
});
const specialElite = Special_Elite({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-special-elite',
});

export const metadata: Metadata = {
  title: {
    template: `%s - ${APP_NAME}`,
    default: APP_NAME,
  },
};

const RootLayout: React.FC<React.PropsWithChildren> = ({ children }) => (
  <html lang="en" className={cn(bangers.variable, specialElite.variable)}>
    <body
      className="bg-background bg-halftone-radial relative flex h-screen w-screen flex-col overflow-hidden antialiased"
      {...(NODE_ENV === 'development' && {
        suppressHydrationWarning: true,
      })}
    >
      <ReactQueryProvider>
        <SessionProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </SessionProvider>
      </ReactQueryProvider>
    </body>
  </html>
);

export default RootLayout;
