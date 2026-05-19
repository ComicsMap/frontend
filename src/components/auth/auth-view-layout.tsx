import { Button, ButtonProps } from '@components/ui/button';
import { Card, CardContent } from '@components/ui/card';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import Link from 'next/link';

export const AuthViewLayout: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  return (
    <main className="@container mx-auto w-full max-w-7xl flex-1 p-8">
      <div className="grid h-full grid-cols-1 gap-8 p-8 @md:grid-cols-2 @lg:grid-cols-[3fr_2fr]">
        {children}
      </div>
    </main>
  );
};

interface FormCardProps
  extends React.PropsWithChildren, React.ComponentProps<'div'> {
  from: 'signin' | 'signup';
}

export const FormCard: React.FC<FormCardProps> = ({
  className,
  children,
  from,
  ...props
}) => {
  return (
    <Card
      className={cn('shadow-comic-lg my-auto h-fit rounded-4xl p-0', className)}
      {...props}
    >
      <div className="bg-comic-ink grid grid-cols-2">
        <Button
          className={cn(
            'hover:text-comic-white rounded-none rounded-t-2xl border-none bg-transparent text-gray-600 hover:bg-transparent',
            from === 'signin' &&
              'bg-card text-comic-ink hover:bg-card hover:text-comic-ink',
          )}
          comicShadow="none"
          hoverTransform="none"
          size="lg"
          asChild
        >
          <a href={ROUTES.auth.signin()}>Sign In</a>
        </Button>
        <Button
          className={cn(
            'hover:text-comic-white rounded-none rounded-t-2xl border-none bg-transparent text-gray-600 hover:bg-transparent',
            from === 'signup' &&
              'bg-card text-comic-ink hover:bg-card hover:text-comic-ink',
          )}
          comicShadow="none"
          hoverTransform="none"
          size="lg"
          asChild
        >
          <a href={ROUTES.auth.signup()}>Sign Up</a>
        </Button>
      </div>
      <CardContent className="space-y-8 p-4">{children}</CardContent>
    </Card>
  );
};

export const FormCardTitle: React.FC<React.ComponentProps<'h1'>> = ({
  className,
  ...props
}) => (
  <h1
    className={cn('font-heading text-center text-3xl', className)}
    {...props}
  />
);

export const FormCardSeparator: React.FC = () => (
  <div className="bg-muted-foreground relative my-4 h-0.5">
    <span className="font-heading text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-sm">
      Or
    </span>
  </div>
);

export const OAuthButtonsWrapper: React.FC<React.PropsWithChildren> = ({
  children,
}) => <div className="flex flex-col items-center gap-4">{children}</div>;

export const GoogleOAuthButton: React.FC<Omit<ButtonProps, 'children'>> = ({
  className,
  size = 'icon-xl',
  ...props
}) => (
  <Button
    asChild
    className={cn('bg-card hover:bg-card rounded-full', className)}
    size={size}
    {...props}
  >
    <Link href={ROUTES.auth.googleOAuth(ROUTES.home())}>
      <svg
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        xmlnsXlink="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
        <path fill="none" d="M0 0h48v48H0z" />
      </svg>
    </Link>
  </Button>
);

export const HeroWrapper: React.FC<React.PropsWithChildren> = ({
  children,
}) => <div className="hidden @md:block">{children}</div>;
