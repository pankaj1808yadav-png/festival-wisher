import { useEffect } from 'react';
import { usePlatform } from '../context/PlatformContext';
import type { AdPlacementConfig } from '../types/platform';

interface AdUnitProps {
  placement: keyof AdPlacementConfig;
  className?: string;
}

const VALID_PUB_RE = /^ca-pub-\d{10,20}$/;

export function AdUnit({ placement, className = '' }: AdUnitProps) {
  const { adsense } = usePlatform();

  const isValid =
    adsense.enabled &&
    adsense.placements[placement] &&
    VALID_PUB_RE.test(adsense.publisherId.trim()) &&
    adsense.slots[placement].trim().length > 0;

  useEffect(() => {
    if (!isValid) return;
    const scriptId = 'google-adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        adsense.publisherId.trim()
      )}`;
      document.head.appendChild(script);
    }
    try {
      const win = window as unknown as { adsbygoogle?: unknown[] };
      win.adsbygoogle = win.adsbygoogle || [];
      win.adsbygoogle.push({});
    } catch {
      // AdSense script blocked or not yet initialized
    }
  }, [isValid, adsense.publisherId]);

  // Never display fake ads or empty boxes when AdSense is disabled or unconfigured
  if (!isValid) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto my-6 w-full max-w-4xl overflow-hidden text-center ${className}`}
    >
      <p className="mb-1 text-[10px] uppercase tracking-wider text-[#43574B] dark:text-[#C2D1C5]/70">
        Advertisement
      </p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={adsense.publisherId.trim()}
        data-ad-slot={adsense.slots[placement].trim()}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
