import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Share2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';

type TemplateStyle = 'classic' | 'royal' | 'minimal' | 'stars';

const TEMPLATES: { id: TemplateStyle; hi: string; en: string }[] = [
  { id: 'classic', hi: 'क्लासिक बॉर्डर', en: 'Classic Border' },
  { id: 'royal', hi: 'रॉयल रिबन', en: 'Royal Ribbon' },
  { id: 'minimal', hi: 'मिनिमल ग्लो', en: 'Minimal Glow' },
  { id: 'stars', hi: 'फेस्टिव स्टार्स', en: 'Festive Stars' },
];

export function CardsPage() {
  const { lang, festivals, effectiveFestival } = usePlatform();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [festivalSlug, setFestivalSlug] = useState(effectiveFestival?.slug || 'christmas');
  const [template, setTemplate] = useState<TemplateStyle>('classic');
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState('मेरी तरफ से Pankaj Yadav');
  const [message, setMessage] = useState('');
  const [bgColor, setBgColor] = useState('#07160F');
  const [accentColor, setAccentColor] = useState('#EAB308');
  const [status, setStatus] = useState('');

  const selectedFestival = festivals.find((f) => f.slug === festivalSlug) || festivals[0];

  useEffect(() => {
    if (selectedFestival?.theme) {
      setBgColor(selectedFestival.theme.darkBgPage);
      setAccentColor(selectedFestival.accentColor);
      if (!message) {
        setMessage(selectedFestival.shortDesc[lang]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [festivalSlug]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1000;
    const h = 560;
    canvas.width = w;
    canvas.height = h;

    // Gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bgColor);
    grad.addColorStop(1, '#090D12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Glow accent
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.25, 420);
    rad.addColorStop(0, `${accentColor}44`);
    rad.addColorStop(1, 'transparent');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Template decorations
    if (template === 'classic') {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(44, 44, w - 88, h - 88);
    } else if (template === 'royal') {
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 0, w, 18);
      ctx.fillRect(0, h - 18, w, 18);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 56, w - 112, h - 112);
    } else if (template === 'stars') {
      ctx.fillStyle = accentColor;
      for (let i = 0; i < 24; i++) {
        const x = 40 + ((i * 97) % (w - 80));
        const y = 36 + ((i * 71) % (h - 72));
        ctx.globalAlpha = 0.22 + (i % 3) * 0.14;
        ctx.beginPath();
        ctx.arc(x, y, 2 + (i % 3) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = `${accentColor}AA`;
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, w - 64, h - 64);
    }

    // Header brand line
    ctx.textAlign = 'center';
    ctx.fillStyle = accentColor;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FESTIVAL WISHER · FESTIVAL GREETING', w / 2, 108);

    // Main title
    ctx.fillStyle = '#F8F5EE';
    ctx.font = 'bold 52px "Fraunces", "Noto Sans Devanagari", Georgia, serif';
    const baseHeading = selectedFestival?.name[lang] || 'Festive Wishes';
    ctx.fillText(recipient.trim() ? `${baseHeading}` : baseHeading, w / 2, 178);

    if (recipient.trim()) {
      ctx.fillStyle = accentColor;
      ctx.font = '600 28px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        lang === 'hi' ? `प्रिय ${recipient.trim()} के लिए` : `Especially for ${recipient.trim()}`,
        w / 2,
        228
      );
    }

    // Wrapped message
    ctx.fillStyle = '#F1F5F9';
    ctx.font = '500 26px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    const bodyText = message.trim() || selectedFestival?.shortDesc[lang] || '';
    const words = bodyText.split(/\s+/);
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 180) {
        if (line) lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    const startY = recipient.trim() ? 292 : 268;
    lines.slice(0, 4).forEach((ln, idx) => {
      ctx.fillText(ln, w / 2, startY + idx * 42);
    });

    // Footer sender
    ctx.fillStyle = accentColor;
    ctx.font = '600 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`— ${sender.trim() || 'मेरी तरफ से Pankaj Yadav'}`, w / 2, h - 78);
  }, [selectedFestival, template, recipient, sender, message, bgColor, accentColor, lang]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `christmas-magic-${festivalSlug}-card.png`;
    link.click();
    setStatus(lang === 'hi' ? 'PNG कार्ड डाउनलोड हो गया!' : 'Greeting card PNG downloaded!');
  };

  const shareText = async () => {
    const text = `${selectedFestival.name[lang]}${recipient.trim() ? ` — ${recipient.trim()}` : ''}\n\n${
      message.trim() || selectedFestival.shortDesc[lang]
    }\n\n— ${sender.trim() || 'मेरी तरफ से Pankaj Yadav'}\n${window.location.origin}/cards`;
    if (navigator.share) {
      try {
        await navigator.share({ title: selectedFestival.name[lang], text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus(lang === 'hi' ? 'संदेश कॉपी हो गया!' : 'Greeting text copied to share!');
    } catch {
      setStatus(lang === 'hi' ? 'व्हाट्सएप से सीधे शेयर करें।' : 'Share using WhatsApp button below.');
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${selectedFestival.name[lang]}${recipient.trim() ? ` — ${recipient.trim()}` : ''}\n${
      message.trim() || selectedFestival.shortDesc[lang]
    }\n— ${sender.trim() || 'मेरी तरफ से Pankaj Yadav'}\n${typeof window !== 'undefined' ? window.location.origin : ''}/cards`
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <SeoHead
        title="Free Greeting Card Maker – All Festivals | Festival Wisher"
        description="Design, preview, download PNG, and share personalized Hindi & English greeting cards for Christmas, Diwali, Holi, New Year, Eid, and 25+ festivals."
        path="/cards"
      />

      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
        {lang === 'hi' ? 'फ़ेस्टिवल ग्रीटिंग कार्ड मेकर' : 'Personalized Greeting Card Maker'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
        {lang === 'hi'
          ? 'किसी भी त्योहार के लिए रंग, टेम्पलेट और संदेश चुनें — तुरंत PNG में डाउनलोड और शेयर करें।'
          : 'Pick any festival, customize colors, template, and message, then download as a crisp PNG or share on WhatsApp.'}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5 lg:col-span-5">
          <label className="block text-xs font-semibold">
            {lang === 'hi' ? 'त्योहार चुनें' : 'Select Festival'}
            <select
              value={festivalSlug}
              onChange={(e) => setFestivalSlug(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm"
            >
              {festivals.map((f) => (
                <option key={f.id} value={f.slug} className="text-black">
                  {f.name[lang]}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="text-xs font-semibold">{lang === 'hi' ? 'टेम्पलेट' : 'Template Style'}</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplate(t.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer ${
                    template === t.id
                      ? 'border-transparent festival-accent-bg text-white'
                      : 'border-[#14221A]/15 dark:border-white/15'
                  }`}
                >
                  {lang === 'hi' ? t.hi : t.en}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder={lang === 'hi' ? 'दोस्त / परिवार का नाम' : 'Recipient name'}
            className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={lang === 'hi' ? 'अपना शुभकामना संदेश लिखें...' : 'Write your greeting message...'}
            className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            placeholder={lang === 'hi' ? 'भेजने वाले का नाम' : 'Your name'}
            className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm"
          />

          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium">
              {lang === 'hi' ? 'बैकग्राउंड रंग' : 'Background'}
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-white/20 bg-transparent" />
            </label>
            <label className="text-xs font-medium">
              {lang === 'hi' ? 'बॉर्डर / एक्सेंट' : 'Accent Color'}
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-white/20 bg-transparent" />
            </label>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#14221A]/12 dark:border-white/15 bg-black shadow-lg">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl festival-accent-bg px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              <Download className="h-4 w-4" />
              {lang === 'hi' ? 'PNG डाउनलोड करें' : 'Download PNG'}
            </button>
            <button
              type="button"
              onClick={shareText}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#14221A]/20 dark:border-white/20 px-4 py-2.5 text-sm font-medium cursor-pointer"
            >
              <Copy className="h-4 w-4" />
              {lang === 'hi' ? 'शेयर / कॉपी' : 'Share / Copy'}
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              <Share2 className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
          {status && <p role="status" className="text-xs font-medium text-[#16A34A]">{status}</p>}
        </div>
      </div>
    </div>
  );
}
