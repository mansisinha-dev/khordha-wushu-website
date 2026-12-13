import { useCallback, useEffect, useState } from "react";

export function useAsyncData(fetcher, initialData = null) {
  const [state, setState] = useState({
    data: initialData,
    loading: true,
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.resolve()
      .then(() => fetcher())
      .then((result) => {
        if (!cancelled) {
          setState({ data: result, loading: false, error: null });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState((prev) => ({
            data: prev.data,
            loading: false,
            error: err?.message || "Unable to load content right now.",
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, attempt]);

  return { ...state, retry };
}
