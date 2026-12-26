import { useEffect, useState } from 'react';
import { Cookie } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

const CONSENT_KEY = 'cm_cookie_consent_v1';

export function CookieConsent() {
  const { lang, navigate } = usePlatform();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }

    const onOpen = () => setVisible(true);
    window.addEventListener('cm:open-cookie-consent', onOpen);
    return () => window.removeEventListener('cm:open-cookie-consent', onOpen);
  }, []);

  const choose = (level: 'accepted' | 'essential') => {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ level, updatedAt: new Date().toISOString() }));
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label={lang === 'hi' ? 'कुकी सहमति' : 'Cookie preferences'}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#14221A]/15 dark:border-[#EAB308]/25 bg-white dark:bg-[#0B1A12] px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.28)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex items-start gap-2 text-[11px] leading-snug sm:text-xs text-[#43574B] dark:text-[#C2D1C5]">
          <Cookie className="mt-0.5 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#B45309] dark:text-[#EAB308]" />
          <p>
            {lang === 'hi'
              ? 'भाषा, थीम और स्कोर सहेजने के लिए लोकल स्टोरेज उपयोग होता है। देखें '
              : 'We use local storage for theme, language, and game scores. See '}
            <button
              type="button"
              onClick={() => navigate('/cookie-policy')}
              className="underline text-[#14221A] dark:text-[#F8F5EE] hover:text-[#B45309] dark:hover:text-[#EAB308] cursor-pointer"
            >
              {lang === 'hi' ? 'कुकी नीति' : 'Cookie Policy'}
            </button>
            .
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => choose('essential')}
            className="min-h-[32px] sm:min-h-[34px] rounded-lg border border-[#14221A]/20 dark:border-[#F8F5EE]/20 px-2.5 py-1 text-[11px] sm:text-xs font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap cursor-pointer"
          >
            {lang === 'hi' ? 'केवल आवश्यक' : 'Essential Only'}
          </button>
          <button
            type="button"
            onClick={() => choose('accepted')}
            className="min-h-[32px] sm:min-h-[34px] rounded-lg bg-[#DC2626] px-3.5 py-1 text-[11px] sm:text-xs font-semibold text-white hover:bg-[#B91C1C] whitespace-nowrap cursor-pointer"
          >
            {lang === 'hi' ? 'स्वीकार करें' : 'Accept'}
          </button>
        </div>
      </div>
    </div>
  );
}
