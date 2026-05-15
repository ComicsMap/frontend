import { useEffect, useMemo, useRef } from 'react';

export const useDebouncedCallback = <Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number,
) => {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const timeoutRef = useRef<Nullable<ReturnType<typeof setTimeout>>>(null);

  const debounced = useMemo(() => {
    const fn = (...args: Args) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(
        () => callbackRef.current(...args),
        delay,
      );
    };
    fn.cancel = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    };
    return fn;
  }, [delay]);

  useEffect(() => () => debounced.cancel(), [debounced]);

  return debounced;
};
