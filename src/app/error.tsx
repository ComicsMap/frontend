'use client';

import { ComicBurst } from '@components/comic-burst';
import { Navbar } from '@components/layout/navbar';
import { Button } from '@components/ui/button';
import { Card, CardHeader, CardTitle } from '@components/ui/card';
import ROUTES from '@constants/routes';
import { useQueryClient } from '@tanstack/react-query';
import { RotateCcw } from 'lucide-react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const Error: React.FC<ErrorProps> = ({ reset }) => {
  const queryClient = useQueryClient();

  const handleRetry = () => {
    queryClient.resetQueries();
    reset();
  };

  return (
    <>
      <header className="sticky top-0 z-10">
        <Navbar />
      </header>
      <main className="relative flex-1 flex flex-col justify-center items-center gap-4 p-8 overflow-hidden">
        <div
          className="absolute inset-0 -z-10
                   [background:repeating-conic-gradient(from_0deg_at_50%_50%,var(--comic-orange)_0deg_6deg,transparent_6deg_12deg)]"
        />

        <ComicBurst
          title="BOOM!"
          textColor="var(--comic-red)"
          color="var(--comic-yellow)"
          colorDark="var(--comic-orange)"
        />

        <Card className="max-w-lg w-full">
          <CardHeader className="space-y-2">
            <CardTitle className="text-center text-2xl">
              Oops! Something went wrong
            </CardTitle>
          </CardHeader>
        </Card>

        <div className="flex gap-4">
          <Button size="lg" onClick={handleRetry}>
            <RotateCcw className="size-4" />
            Retry
          </Button>
          <Button size="lg" variant="primary" asChild>
            <Link href={ROUTES.home()}>Go Home</Link>
          </Button>
        </div>
      </main>
    </>
  );
};

export default Error;
