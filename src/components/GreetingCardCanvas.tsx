import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

type CardTheme = 'christmas' | 'diwali' | 'new-year' | 'holi';

const CARD_THEMES: Record<
  CardTheme,
  { label: string; bg1: string; bg2: string; accent: string; text: string; title: string }
> = {
  christmas: {
    label: 'Christmas Pine',
    bg1: '#07160F',
    bg2: '#1A0D0E',
    accent: '#EAB308',
    text: '#F8F5EE',
    title: 'Merry Christmas',
  },
  diwali: {
    label: 'Diwali Gold',
    bg1: '#1A0F06',
    bg2: '#2B180A',
    accent: '#F59E0B',
    text: '#FEF9C3',
    title: 'Happy Diwali',
  },
  'new-year': {
    label: 'New Year Midnight',
    bg1: '#060B18',
    bg2: '#152238',
    accent: '#FACC15',
    text: '#F8FAFC',
    title: 'Happy New Year',
  },
  holi: {
    label: 'Holi Colors',
    bg1: '#1E0D1D',
    bg2: '#0F241D',
    accent: '#F472B6',
    text: '#FDF2F8',
    title: 'Happy Holi',
  },
};

interface GreetingCardCanvasProps {
  message: string;
  recipient: string;
  sender: string;
}

export function GreetingCardCanvas({ message, recipient, sender }: GreetingCardCanvasProps) {
  const { lang } = usePlatform();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [theme, setTheme] = useState<CardTheme>('christmas');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 960;
    const h = 540;
    canvas.width = w;
    canvas.height = h;

    const t = CARD_THEMES[theme];
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, t.bg1);
    grad.addColorStop(1, t.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative border
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    // Subtle corner dots
    const corners = [
      [28, 28],
      [w - 28, 28],
      [28, h - 28],
      [w - 28, h - 28],
    ];
    for (const [x, y] of corners) {
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = t.accent;
      ctx.fill();
    }

    // Header
    ctx.fillStyle = t.accent;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FESTIVAL WISHER', w / 2, 102);

    ctx.fillStyle = t.text;
    ctx.font = 'bold 52px "Fraunces", Georgia, serif';
    ctx.fillText(recipient.trim() ? `${t.title}, ${recipient.trim()}!` : t.title, w / 2, 168);

    // Word-wrap message cleanly
    ctx.fillStyle = t.text;
    ctx.font = '500 26px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    const words = message.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > w - 180) {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    lines.slice(0, 5).forEach((line, idx) => {
      ctx.fillText(line, w / 2, 248 + idx * 40);
    });

    // Footer signature
    ctx.fillStyle = t.accent;
    ctx.font = '600 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`— ${sender.trim() || 'मेरी तरफ से Pankaj Yadav'}`, w / 2, h - 78);
  }, [message, recipient, sender, theme]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `christmas-magic-${theme}-card.png`;
    a.click();
  };

  return (
    <div className="mt-6 rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/25 bg-white dark:bg-[#0E1E15] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#14221A] dark:text-[#F8F5EE]">
          {lang === 'hi' ? 'डाउनलोड करने लायक ग्रीटिंग कार्ड' : 'Downloadable Greeting Card'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(CARD_THEMES) as CardTheme[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTheme(key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                theme === key
                  ? 'bg-[#EAB308] text-[#060D09]'
                  : 'border border-[#14221A]/15 dark:border-[#F8F5EE]/15 text-[#43574B] dark:text-[#C2D1C5]'
              }`}
            >
              {CARD_THEMES[key].label}
            </button>
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-auto rounded-xl border border-[#14221A]/10 dark:border-[#F8F5EE]/10"
      />

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {lang === 'hi' ? 'कार्ड PNG डाउनलोड करें' : 'Download Card PNG'}
        </button>
      </div>
    </div>
  );
}
