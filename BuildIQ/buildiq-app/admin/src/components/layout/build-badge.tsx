import { useEffect, useState } from "react";

type BuildInfo = { build: string; environment: string };

/** Small "Build 54 · QA" label from the backend's /health/version. Renders nothing if the call fails. */
export function BuildBadge() {
  const [info, setInfo] = useState<BuildInfo | null>(null);

  useEffect(() => {
    let live = true;
    if (typeof fetch !== "function") return;
    fetch("/health/version", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (live && data?.build && data?.environment) setInfo(data);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  if (!info) return null;
  return (
    <span
      title={`Version ${info.build} running in ${info.environment}`}
      aria-label={`Version ${info.build}, ${info.environment} environment`}
      className="hidden items-center rounded-md border px-2 py-0.5 text-xs text-muted-foreground sm:inline-flex"
    >
      ver: {info.build} - {info.environment}
    </span>
  );
}
