import { ComicBurst } from '@components/comic-burst';
import { Navbar } from '@components/layout/navbar';
import { Button } from '@components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@components/ui/card';
import ROUTES from '@constants/routes';
import Link from 'next/link';

const NotFound: React.FC = () => (
  <>
    <header className="sticky top-0 z-10">
      <Navbar />
    </header>
    <main className="relative flex-1 flex flex-col justify-center items-center gap-4 p-8 overflow-hidden">
      <div
        className="absolute inset-0 -z-10
                   [background:repeating-conic-gradient(from_0deg_at_50%_50%,var(--comic-blue)_0deg_6deg,transparent_6deg_12deg)]"
      />

      <ComicBurst title="404" subtitle="Error" />

      <Card className="max-w-lg w-full">
        <CardHeader className="space-y-2">
          <CardTitle className="text-center text-2xl">Page Not Found</CardTitle>
          <CardDescription className="text-center">
            What you are searching for may have slipped into another timeline.
          </CardDescription>
        </CardHeader>
      </Card>

      <Button size="lg" variant="primary" asChild>
        <Link href={ROUTES.home()}>Go Home</Link>
      </Button>
    </main>
  </>
);

export default NotFound;
