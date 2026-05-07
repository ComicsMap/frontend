const ROUTES = {
  home: () => '/',
  graph: (query: { root: string; sheet?: string }) =>
    `graph?${new URLSearchParams(query).toString()}`,
  library: (query: { author?: string }) =>
    `library?${new URLSearchParams(query).toString()}`,
} as const;

export default ROUTES;
