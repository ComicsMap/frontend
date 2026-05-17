import { Button } from '@components/ui/button';
import { Card, CardContent } from '@components/ui/card';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';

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

export const FormCardSeparator: React.FC = () => (
  <div className="bg-muted-foreground relative my-4 h-0.5">
    <span className="font-heading text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-sm">
      Or
    </span>
  </div>
);

export const HeroWrapper: React.FC<React.PropsWithChildren> = ({
  children,
}) => <div className="hidden @md:block">{children}</div>;
