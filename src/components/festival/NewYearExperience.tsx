import { useEffect, useState } from 'react';
import { Check, Plus, Sparkles, Trash2 } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { getCountdownParts } from '../../engine/festivalEngine';
import { festivalAudio } from '../../utils/festivalAudio';

const RES_KEY = 'cm_newyear_resolutions_v1';

interface ResolutionItem {
  id: string;
  text: string;
  done: boolean;
}

interface Burst {
  id: number;
  x: number;
  y: number;
  color: string;
}

export function NewYearExperience() {
  const { lang, todayIso } = usePlatform();
  const nextJan1Year = Number(todayIso.slice(0, 4)) + 1;
  const targetIso = `${nextJan1Year}-01-01`;

  const [now, setNow] = useState(() => new Date());
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [draft, setDraft] = useState('');
  const [items, setItems] = useState<ResolutionItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(RES_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(RES_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const countdown = getCountdownParts(targetIso, now);

  const launchFirework = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const palette = ['#FACC15', '#38BDF8', '#EC4899', '#4ADE80', '#F97316'];
    festivalAudio.playPreset('celebration');
    setBursts((prev) => [
      ...prev.slice(-10),
      { id: Date.now() + Math.random(), x, y, color: palette[Math.floor(Math.random() * palette.length)] },
    ]);
  };

  const addResolution = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    setItems((prev) => [{ id: String(Date.now()), text: t.slice(0, 120), done: false }, ...prev]);
    setDraft('');
  };

  return (
    <div className="space-y-6 rounded-2xl border border-[#EAB308]/30 festival-bg-surface p-5 sm:p-7">
      <div>
        <p className="text-xs font-semibold text-[#CA8A04] dark:text-[#FACC15]">
          {lang === 'hi' ? 'नया साल इंटरएक्टिव स्टूडियो' : 'New Year Interactive Studio'}
        </p>
        <h3 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          {lang === 'hi' ? `नए साल ${nextJan1Year} का लाइव काउंटडाउन व संकल्प` : `Live Countdown to ${nextJan1Year} & Resolution Maker`}
        </h3>
      </div>

      {/* Live Countdown */}
      <div className="grid grid-cols-4 gap-3 text-center">
        {[
          { label: lang === 'hi' ? 'दिन' : 'Days', val: countdown.days },
          { label: lang === 'hi' ? 'घंटे' : 'Hours', val: countdown.hours },
          { label: lang === 'hi' ? 'मिनट' : 'Mins', val: countdown.minutes },
          { label: lang === 'hi' ? 'सेकंड' : 'Secs', val: countdown.seconds },
        ].map((box) => (
          <div
            key={box.label}
            className="rounded-xl border border-[#EAB308]/25 bg-[#0A1322] p-3 text-white"
          >
            <p className="font-score text-2xl sm:text-3xl font-bold text-[#FACC15]">
              {String(box.val).padStart(2, '0')}
            </p>
            <p className="mt-0.5 text-[11px] text-[#CBD5E1]">{box.label}</p>
          </div>
        ))}
      </div>

      {/* Interactive Fireworks Box */}
      <div
        role="button"
        tabIndex={0}
        onClick={launchFirework}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setBursts((prev) => [
              ...prev.slice(-10),
              { id: Date.now(), x: 20 + Math.random() * 60, y: 25 + Math.random() * 45, color: '#FACC15' },
            ]);
          }
        }}
        className="relative h-36 overflow-hidden rounded-xl border border-[#38BDF8]/30 bg-gradient-to-b from-[#070B14] to-[#111E33] cursor-pointer"
      >
        {bursts.map((b) => (
          <span
            key={b.id}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: 72,
              height: 72,
              background: `radial-gradient(circle, #FFFFFF 0%, ${b.color} 35%, transparent 72%)`,
            }}
          />
        ))}
        <div className="relative z-10 flex h-full flex-col items-center justify-center text-white">
          <Sparkles className="h-5 w-5 text-[#FACC15]" />
          <p className="mt-1 text-xs font-semibold">
            {lang === 'hi' ? 'आतिशबाज़ी चलाने के लिए क्लिक या टैप करें' : 'Click or tap anywhere to launch digital fireworks'}
          </p>
        </div>
      </div>

      {/* Resolution Maker */}
      <div>
        <form onSubmit={addResolution} className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={lang === 'hi' ? 'अपना छोटा संकल्प लिखें (जैसे: रोज़ 20 मिनट टहलना)' : 'Add a small realistic goal for the year...'}
            className="flex-1 rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm text-[#14221A] dark:text-[#F8F5EE] focus:outline-none focus:border-[#EAB308]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#CA8A04] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A16207] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {lang === 'hi' ? 'जोड़ें' : 'Add'}
          </button>
        </form>
        {items.length > 0 && (
          <ul className="mt-3 space-y-2">
            {items.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#14221A]/10 dark:border-white/10 px-3 py-2 text-sm"
              >
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.map((r) => (r.id === it.id ? { ...r, done: !r.done } : r)))}
                  className="flex flex-1 items-center gap-2 text-left cursor-pointer"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded border ${
                      it.done ? 'border-[#22C55E] bg-[#22C55E] text-white' : 'border-current opacity-40'
                    }`}
                  >
                    {it.done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className={it.done ? 'line-through opacity-60' : ''}>{it.text}</span>
                </button>
                <button
                  type="button"
                  aria-label="Remove resolution"
                  onClick={() => setItems((prev) => prev.filter((r) => r.id !== it.id))}
                  className="text-[#DC2626] opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
