import { NEXT_PUBLIC_API_URL } from '@lib/env';

const AUTH_ROUTES = {
  signin: () => '/signin',
  signup: () => '/signup',

  googleOAuth: (redirect?: string) => {
    const url = new URL(`${NEXT_PUBLIC_API_URL}/sessions/google`);
    if (redirect) url.searchParams.set('redirect', redirect);
    return url.toString();
  },
} as const;

export default AUTH_ROUTES;
