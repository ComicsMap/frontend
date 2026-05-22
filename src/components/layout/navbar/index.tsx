'use client';

import { UserMenu } from '@components/layout/navbar/user-menu';
import { APP_NAME } from '@constants/index';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import { retrieveSessionOptions } from '@services/sessions/sessions.options';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

export type NavbarProps = React.ComponentProps<'nav'>;

export const Navbar: React.FC<NavbarProps> = ({ className, ...props }) => {
  const { data: session } = useQuery(retrieveSessionOptions());
  const user = session?.user;

  return (
    <nav
      className={cn('bg-navbar text-navbar-foreground h-fit w-full', className)}
      {...props}
    >
      <div className="mx-auto flex h-16 max-w-7xl flex-row items-center gap-4 px-4">
        <Link
          href={ROUTES.home()}
          className="font-heading text-comic-red text-3xl"
        >
          {APP_NAME}
        </Link>
        <div className="flex flex-1 flex-row items-center justify-end gap-4">
          {user ? <UserMenu user={user} /> : <></>}
        </div>
      </div>
    </nav>
  );
};
