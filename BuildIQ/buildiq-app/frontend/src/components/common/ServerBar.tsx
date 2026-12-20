import React from 'react';
import { API_ORIGIN } from '../../utils/apiOrigin';

type ServerInfo = { hostname: string; privateIp: string | null; publicIp: string | null };


/** Thin strip above the header: which machine served this site (private IP, and public IP when the server has one). */
const ServerBar: React.FC = () => {
  const [info, setInfo] = React.useState<ServerInfo | null>(null);

  React.useEffect(() => {
    let live = true;
    fetch(`${API_ORIGIN}/health/server-info`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (live && data) setInfo(data); })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);

  if (!info) return null;
  return (
    <div
      role="status"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-1.5 font-manrope text-xs text-[#475569]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-5 gap-y-1 sm:px-4">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2 w-2 rounded-full bg-[#15C872]" />
          Served by <b className="font-semibold text-[#111827]">{info.hostname}</b>
        </span>
        {info.privateIp && <span>Private IP: <b className="font-semibold text-[#111827]">{info.privateIp}</b></span>}
        {info.publicIp && <span>Public IP: <b className="font-semibold text-[#111827]">{info.publicIp}</b></span>}
      </div>
    </div>
  );
};

export default ServerBar;
