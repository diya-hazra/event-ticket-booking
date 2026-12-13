import { useCallback, useState } from "react";
import { ApiError } from "./api";

/** Runs an API call, exposing its error message and signing out on an expired token. */
export function useAction(onExpired?: () => void) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = useCallback(async (action: () => Promise<unknown>) => {
    setError("");
    setBusy(true);
    try {
      await action();
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onExpired?.();
      setError(e instanceof Error ? e.message : "Something went wrong");
      return false;
    } finally {
      setBusy(false);
    }
    // onExpired is recreated each render but always does the same thing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { run, error, busy };
}
