import { APP_NAME } from '@constants/index';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import Link from 'next/link';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface NavbarProps extends React.ComponentProps<'nav'> {}

export const Navbar: React.FC<NavbarProps> = ({ className, ...props }) => (
  <nav className={cn('w-full h-fit bg-comic-ink', className)} {...props}>
    <div className="max-w-5xl mx-auto px-4 flex flex-row gap-4 items-center h-16">
      <Link
        href={ROUTES.home()}
        className="text-3xl font-heading text-comic-red"
      >
        {APP_NAME}
      </Link>
    </div>
  </nav>
);
