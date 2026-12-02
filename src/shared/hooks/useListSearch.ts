import { useEffect, useRef, useState } from "react";

/**
 * Search box state for the paginated admin lists (clients, users, orders),
 * which filter server-side through the API's `?search=` param.
 *
 * - `search`: what's in the input (updates on every keystroke).
 * - `searchParam`: `&search=...` to append to the SWR key, debounced so the
 *   API is hit once the user stops typing; "" when the box is empty.
 * - `onReset` (e.g. back to page 1) runs together with the debounced term, in
 *   the same update, so a page change made while typing can't leave the new
 *   search starting outside the first page.
 */
export const useListSearch = (onReset?: () => void, delay = 300) => {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  // Latest callbacks/values without re-running the debounce effect on render.
  const onResetRef = useRef(onReset);
  const debouncedRef = useRef(debounced);
  useEffect(() => {
    onResetRef.current = onReset;
    debouncedRef.current = debounced;
  });

  useEffect(() => {
    const id = setTimeout(() => {
      const next = search.trim();
      if (next === debouncedRef.current) return;
      // Both updates are batched into a single render.
      setDebounced(next);
      onResetRef.current?.();
    }, delay);
    return () => clearTimeout(id);
  }, [search, delay]);

  return {
    search,
    onSearchChange: setSearch,
    /** Trimmed, debounced term actually sent to the API. */
    activeSearch: debounced,
    searchParam: debounced ? `&search=${encodeURIComponent(debounced)}` : "",
  };
};
