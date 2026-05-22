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

const ADMIN_ROUTES = () => '/admin';

const ROUTES = {
  home: () => '/',
  graph: (query: { x?: number; y?: number; zoom?: number; sheet?: string }) => {
    const params = new URLSearchParams();
    if (query.x !== undefined) params.set('x', query.x.toString());
    if (query.y !== undefined) params.set('y', query.y.toString());
    if (query.zoom !== undefined) params.set('zoom', query.zoom.toString());
    if (query.sheet) params.set('sheet', query.sheet);
    return `graph?${params.toString()}`;
  },
  library: (query: { author?: string }) => {
    const params = new URLSearchParams();
    if (query.author) params.set('author', query.author);
    return `library?${params.toString()}`;
  },

  auth: AUTH_ROUTES,

  admin: ADMIN_ROUTES,
} as const;

export default ROUTES;
