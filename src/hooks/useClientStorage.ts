"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

function stableSnapshot<T>(
  next: T,
  cache: { serialized?: string; snapshot?: T },
): T {
  if (next !== null && typeof next === "object") {
    const serialized = JSON.stringify(next);
    if (cache.serialized === serialized && cache.snapshot !== undefined) {
      return cache.snapshot;
    }
    cache.snapshot = next;
    cache.serialized = serialized;
    return next;
  }
  return next;
}

export function useClientStorage<T>(
  read: () => T,
  serverDefault: T,
): T {
  const readRef = useRef(read);
  readRef.current = read;

  const snapshotCacheRef = useRef<{ serialized?: string; snapshot?: T }>({});

  const getSnapshot = useCallback(() => {
    const raw = readRef.current();
    return stableSnapshot(raw, snapshotCacheRef.current);
  }, []);

  const serverDefaultRef = useRef(serverDefault);
  serverDefaultRef.current = serverDefault;

  return useSyncExternalStore(
    (onStoreChange) => {
      const handler = () => {
        snapshotCacheRef.current = {};
        onStoreChange();
      };
      window.addEventListener("faelle-storage", handler);
      window.addEventListener("storage", handler);
      return () => {
        window.removeEventListener("faelle-storage", handler);
        window.removeEventListener("storage", handler);
      };
    },
    getSnapshot,
    () => serverDefaultRef.current,
  );
}