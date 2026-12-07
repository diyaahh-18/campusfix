import { useEffect, useState } from 'react';

/**
 * Debounces rapidly changing values (such as search inputs and duplicate checks)
 * to avoid redundant computations per keystroke.
 */
export function useDebounce<T>(value: T, delayMs = 200): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
