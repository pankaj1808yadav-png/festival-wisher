import { useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import {
  buildPersonalizedUrl,
  buildWhatsAppShareText,
  buildWhatsAppShareUrl,
  sanitizeRecipientName,
} from '../utils/shareUtils';
import { SENDER_SIGNATURE } from '../data/christmasContent';

interface ShareSectionProps {
  friendNameInput: string;
  onFriendNameChange: (name: string) => void;
}

export function ShareSection({ friendNameInput, onFriendNameChange }: ShareSectionProps) {
  const [copied, setCopied] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  const baseUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
  const cleanName = sanitizeRecipientName(friendNameInput);
  const shareUrl = buildPersonalizedUrl(baseUrl, cleanName);
  const whatsappUrl = buildWhatsAppShareUrl(shareUrl, cleanName);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setShareStatus('Link copy हो गया! अब WhatsApp पर paste कर दे।');
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setShareStatus('Copy manually: ' + shareUrl);
    }
  };

  const handleNativeShare = async () => {
    const shareText = buildWhatsAppShareText(shareUrl, cleanName);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Festival Wisher',
          text: shareText,
          url: shareUrl,
        });
        setShareStatus('Surprise share हो गया!');
        return;
      } catch {
        // User cancelled or unsupported — fall back smoothly
      }
    }
    await handleCopy();
  };

  return (
    <section
      id="share-section"
      className="mx-auto w-full max-w-4xl px-5 py-16 sm:py-20 border-t border-[#F8F5EE]/10"
    >
      <div className="rounded-2xl border border-[#EAB308]/25 bg-[#102419] p-6 sm:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#EAB308]">WhatsApp Share · Free Personalization</p>
          <h2 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#F8F5EE] [text-wrap:balance]">
            अब दोस्तों को भी Santa से surprise दिलवाओ
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#C2D1C5]">
            दोस्त का नाम लिखो (optional), नीचे वाला link WhatsApp ग्रुप में भेजो — जब वो खोलेंगे तो Santa उन्हीं के नाम से greeting देंगे!
          </p>
        </div>

        <div className="mt-6 max-w-md">
          <label htmlFor="friend-name-input" className="block text-sm font-medium text-[#F8F5EE]">
            दोस्त का नाम (Optional)
          </label>
          <input
            id="friend-name-input"
            type="text"
            maxLength={32}
            value={friendNameInput}
            onChange={(e) => onFriendNameChange(e.target.value)}
            placeholder="जैसे: राहुल, अमन, प्रिया"
            className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#F8F5EE]/15 bg-[#060D09] px-4 py-2.5 text-sm text-[#F8F5EE] placeholder:text-[#C2D1C5]/50 focus:border-[#EAB308] focus:outline-none focus:ring-1 focus:ring-[#EAB308]"
          />
          {cleanName && (
            <p className="mt-1.5 text-xs text-[#EAB308]">
              Personalized link ready for: {cleanName}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="whatsapp-share-link"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-[#F8F5EE] transition-colors hover:bg-[#15803D] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
          >
            <MessageCircle className="h-4 w-4" />
            Share on WhatsApp
          </a>

          <button
            type="button"
            onClick={handleCopy}
            data-testid="copy-link-button"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#EAB308]/35 bg-[#0B1A12] px-5 py-2.5 text-sm font-medium text-[#F8F5EE] transition-colors hover:bg-[#163022] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
          >
            {copied ? <Check className="h-4 w-4 text-[#4ADE80]" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#F8F5EE]/20 px-5 py-2.5 text-sm font-medium text-[#F8F5EE] transition-colors hover:bg-[#F8F5EE]/10 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
          >
            <Share2 className="h-4 w-4" />
            Share Website
          </button>
        </div>

        {shareStatus && (
          <p role="status" className="mt-3 text-xs text-[#FEF08A]">
            {shareStatus}
          </p>
        )}

        <p className="mt-6 text-xs text-[#C2D1C5]/80">
          भेजा गया: <span className="text-[#EAB308]">{SENDER_SIGNATURE}</span> · 100% free &amp; ready for Netlify / Vercel
        </p>
      </div>
    </section>
  );
}
