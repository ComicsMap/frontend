'use client';

import { createContext, useContext } from 'react';

export interface InitialViewport {
  x?: number;
  y?: number;
  zoom?: number;
}

export interface GraphContext {
  selectedIssue: {
    get: Nullable<string>;
    set: (issueUuid: Nullable<string>) => void;
  };
}

export const GraphCtx = createContext<Nullable<GraphContext>>(null);

export const useGraphCtx = (): GraphContext => {
  const ctx = useContext(GraphCtx);
  if (!ctx)
    throw new Error('useGraphCtx must be used within a GraphCtx.Provider');
  return ctx;
};
