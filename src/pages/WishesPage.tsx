import { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, RefreshCw } from 'lucide-react';
import { GreetingCardCanvas } from '../components/GreetingCardCanvas';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';
import { WISH_CATEGORIES } from '../data/wishes';
import type { WishCategory } from '../types/platform';

export function WishesPage() {
  const { lang, wishes } = usePlatform();
  const [category, setCategory] = useState<WishCategory>('christmas');
  const [msgLang, setMsgLang] = useState<'hi' | 'en'>(lang);
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState('मेरी तरफ से Pankaj Yadav');
  const [wishOffset, setWishOffset] = useState(0);
  const [copied, setCopied] = useState(false);

  const categoryWishes = useMemo(() => {
    const list = wishes.filter((w) => w.category === category);
    return list.length > 0 ? list : wishes.slice(0, 3);
  }, [wishes, category]);

  const activeWish = categoryWishes[wishOffset % categoryWishes.length];
  const baseMessage = activeWish ? activeWish[msgLang] : '';
  const finalText = recipient.trim()
    ? `${msgLang === 'hi' ? 'प्रिय' : 'Dear'} ${recipient.trim()},\n\n${baseMessage}\n\n— ${sender.trim() || 'मेरी तरफ से Pankaj Yadav'}`
    : `${baseMessage}\n\n— ${sender.trim() || 'मेरी तरफ से Pankaj Yadav'}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${finalText}\n\n${typeof window !== 'undefined' ? window.location.origin : ''}`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(finalText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <SeoHead
        title="Wishes & Personalized Greeting Card Maker | Festival Wisher"
        description="Generate personalized Hindi and English wishes for Christmas, New Year, Diwali, Holi, Birthdays, and download free PNG greeting cards."
        path="/wishes"
      />

      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
        {lang === 'hi' ? 'बधाई संदेश और कार्ड मेकर' : 'Wishes & Greeting Card Maker'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
        {lang === 'hi'
          ? 'त्योहार चुनें, नाम लिखें, व्हाट्सएप पर शेयर करें या फ्री PNG ग्रीटिंग कार्ड डाउनलोड करें — बिना किसी पेड API के।'
          : 'Pick a category, personalize the name, share directly on WhatsApp, or download a free PNG greeting card.'}
      </p>

      {/* Category Pills */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {WISH_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCategory(c.id);
              setWishOffset(0);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
              category === c.id
                ? 'bg-[#DC2626] text-white'
                : 'border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-white dark:bg-[#0E1E15] text-[#43574B] dark:text-[#C2D1C5]'
            }`}
          >
            {c.label[lang]}
          </button>
        ))}
      </div>

      {/* Generator Card */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4 rounded-2xl border border-[#14221A]/12 dark:border-[#F8F5EE]/12 bg-white dark:bg-[#0E1E15] p-6">
          <div>
            <label htmlFor="wish-recipient" className="block text-xs font-medium text-[#14221A] dark:text-[#F8F5EE]">
              {lang === 'hi' ? 'प्राप्तकर्ता का नाम (Optional)' : 'Recipient Name (Optional)'}
            </label>
            <input
              id="wish-recipient"
              type="text"
              maxLength={32}
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder={lang === 'hi' ? 'जैसे: राहुल, प्रिया' : 'e.g. Rahul, Priya'}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#F7F4EE] dark:bg-[#060D09] px-3.5 text-sm text-[#14221A] dark:text-[#F8F5EE] focus:border-[#EAB308] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wish-sender" className="block text-xs font-medium text-[#14221A] dark:text-[#F8F5EE]">
              {lang === 'hi' ? 'भेजने वाले का नाम' : 'From / Sender'}
            </label>
            <input
              id="wish-sender"
              type="text"
              maxLength={40}
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#F7F4EE] dark:bg-[#060D09] px-3.5 text-sm text-[#14221A] dark:text-[#F8F5EE] focus:border-[#EAB308] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#14221A] dark:text-[#F8F5EE]">
              {lang === 'hi' ? 'संदेश की भाषा' : 'Message Language'}
            </span>
            <div className="mt-1.5 flex gap-2">
              <button
                type="button"
                onClick={() => setMsgLang('hi')}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                  msgLang === 'hi'
                    ? 'bg-[#EAB308] text-[#060D09]'
                    : 'border border-[#14221A]/15 dark:border-[#F8F5EE]/15 text-[#43574B] dark:text-[#C2D1C5]'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setMsgLang('en')}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                  msgLang === 'en'
                    ? 'bg-[#EAB308] text-[#060D09]'
                    : 'border border-[#14221A]/15 dark:border-[#F8F5EE]/15 text-[#43574B] dark:text-[#C2D1C5]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setWishOffset((n) => n + 1)}
            className="w-full inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#B45309]/40 dark:border-[#EAB308]/40 px-4 py-2 text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            {lang === 'hi' ? 'दूसरा संदेश दिखाएँ' : 'Shuffle Message'}
          </button>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#EAB308]/35 bg-[#FEF9C3]/40 dark:bg-[#102419] p-6">
          <div>
            <p className="text-xs font-medium text-[#B45309] dark:text-[#EAB308]">
              {activeWish?.tag[lang]} · {category}
            </p>
            <p className="mt-4 whitespace-pre-line font-display text-xl sm:text-2xl leading-relaxed text-[#14221A] dark:text-[#F8F5EE]">
              {finalText}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              <MessageCircle className="h-4 w-4" />
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#14221A]/20 dark:border-[#F8F5EE]/25 bg-white dark:bg-[#060D09] px-5 py-2 text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? (lang === 'hi' ? 'कॉपी हो गया' : 'Copied!') : lang === 'hi' ? 'कॉपी करें' : 'Copy Text'}
            </button>
          </div>
        </div>
      </div>

      {/* Live Downloadable PNG Card Maker */}
      <GreetingCardCanvas message={baseMessage} recipient={recipient} sender={sender} />
    </div>
  );
}
