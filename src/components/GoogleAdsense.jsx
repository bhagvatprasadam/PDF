"use client";

import { useEffect, useState } from 'react';
import Script from 'next/script';

export default function GoogleAdsense() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hostname = window.location.hostname;
    // Google AdSense rejects localhost and private local network IPs with 400 Bad Request.
    // Only load live script on public production domains.
    const isLocal =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.endsWith('.local');

    if (!isLocal) {
      setShouldLoad(true);
    }
  }, []);

  if (!shouldLoad) return null;

  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-1563528509501419'}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
