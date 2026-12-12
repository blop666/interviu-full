"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "iconoir-react";

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const update = () => setIsOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-40 flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 sm:text-sm"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>
        Koneksi internet terputus. Draf jawaban Anda tetap tersimpan di perangkat.
      </span>
    </div>
  );
}
