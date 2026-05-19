'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu';
import { APP_NAME } from '@constants/index';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import {
  deleteSessionOptions,
  retrieveSessionOptions,
  SESSIONS_QUERY_KEYS,
} from '@services/sessions/sessions.options';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface NavbarProps extends React.ComponentProps<'nav'> {}

export const Navbar: React.FC<NavbarProps> = ({ className, ...props }) => {
  const router = useRouter();
  const { data: session } = useQuery(retrieveSessionOptions());
  const { mutate: signOut } = useMutation(deleteSessionOptions());
  const queryClient = useQueryClient();
  const user = session?.user;

  const handleSignOut = () => {
    signOut(
      {},
      {
        onSuccess: () => {
          queryClient.setQueryData(
            SESSIONS_QUERY_KEYS.retrieve('current'),
            null,
          );
          router.push(ROUTES.auth.signin());
        },
      },
    );
  };

  return (
    <nav className={cn('bg-comic-ink h-fit w-full', className)} {...props}>
      <div className="mx-auto flex h-16 max-w-7xl flex-row items-center gap-4 px-4">
        <Link
          href={ROUTES.home()}
          className="font-heading text-comic-red text-3xl"
        >
          {APP_NAME}
        </Link>
        <div className="flex flex-1 flex-row items-center justify-end gap-4">
          {session && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex cursor-pointer flex-row items-center gap-2 [&[data-state=open]>svg]:rotate-180">
                <Avatar size="lg">
                  <AvatarImage src={user.avatarUrl ?? ''} alt="User Avatar" />
                  <AvatarFallback />
                </Avatar>
                <ChevronDown className="text-comic-white transition-transform" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center">
                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href="/">Profile</Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={handleSignOut}>
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <></>
          )}
        </div>
      </div>
    </nav>
  );
};
