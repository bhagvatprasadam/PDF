"use client";

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function AdBanner({ adSlot, adFormat = 'auto', responsive = 'true' }) {
  const pathname = usePathname();
  const loaded = useRef(false);
  const [isLocal, setIsLocal] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hostname = window.location.hostname;
    const isLocalNetwork =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.endsWith('.local');

    setIsLocal(isLocalNetwork);

    if (isLocalNetwork) {
      return;
    }

    // Avoid running multiple pushes on the same mount
    if (loaded.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      loaded.current = true;
    } catch (err) {
      console.error('AdSense initialization error:', err);
    }
  }, [pathname]);

  if (isLocal) {
    return (
      <div className="w-full my-6 flex flex-col items-center justify-center min-h-[80px] bg-zinc-950/40 rounded-xl border border-dashed border-zinc-800/60 p-4 select-none">
        <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
          Advertisement
        </span>
        <span className="text-[10px] text-zinc-600 mt-0.5">
          (Ad Slot #{adSlot} &bull; Active on public domain)
        </span>
      </div>
    );
  }

  return (
    <div className="w-full my-6 flex justify-center overflow-hidden min-h-[90px] bg-black/10 rounded-lg border border-zinc-800/40">
      <ins
        className="adsbygoogle"
        style={{ display: 'block', width: '100%' }}
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-1563528509501419'}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={responsive}
      />
    </div>
  );
}
