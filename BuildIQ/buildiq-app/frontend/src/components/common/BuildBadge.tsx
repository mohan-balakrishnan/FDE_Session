import React from 'react';
import { API_ORIGIN } from '../../utils/apiOrigin';

type BuildInfo = { build: string; environment: string };

/** Small "Build 54 · QA" label from the backend's /health/version. Renders nothing if the call fails. */
const BuildBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [info, setInfo] = React.useState<BuildInfo | null>(null);

  React.useEffect(() => {
    let live = true;
    if (typeof fetch !== 'function') return;
    fetch(`${API_ORIGIN}/health/version`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (live && data?.build && data?.environment) setInfo(data); })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);

  if (!info) return null;
  return (
    <span
      title={`Version ${info.build} running in ${info.environment}`}
      aria-label={`Version ${info.build}, ${info.environment} environment`}
      className={`inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-manrope text-xs text-[#475569] ${className}`}
    >
      ver: {info.build} - {info.environment}
    </span>
  );
};

export default BuildBadge;
