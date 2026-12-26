import { useState } from 'react';
import { Moon, Sparkles } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { festivalAudio } from '../../utils/festivalAudio';

const EID_BLESSINGS = {
  hi: [
    'ईद मुबारक! यह मुबारक दिन आपके घर में सुकून, सेहत और आपसी भाईचारा लेकर आए।',
    'दुआ है कि आपके हर रिश्ते में मिठास बनी रहे और हर सुबह नई उम्मीद लेकर आए।',
    'खुशियाँ बाँटने और ज़रूरतमंदों का साथ देने से ईद की चमक दोगुनी हो जाती है।',
  ],
  en: [
    'Eid Mubarak! May this season bring peace, health, gratitude, and warmth to your home.',
    'May every bond grow kinder and every table be filled with laughter and shared sweets.',
    'True joy shines brightest when we share kindness with neighbors and those in need.',
  ],
};

export function EidExperience() {
  const { lang, navigate } = usePlatform();
  const [idx, setIdx] = useState(0);
  const [recipient, setRecipient] = useState('');

  return (
    <div className="space-y-5 rounded-2xl border border-[#10B981]/30 festival-bg-surface p-5 sm:p-7">
      <div className="flex flex-col gap-4 rounded-xl bg-gradient-to-br from-[#061C14] to-[#0E3125] p-6 text-[#F8F5EE] sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDE047]">
            <Moon className="h-4 w-4" />
            {lang === 'hi' ? 'चाँद और दुआ इंटरएक्टिव कार्ड' : 'Crescent Moon Blessing Card'}
          </p>
          <h3 className="font-display text-2xl font-bold">
            {recipient.trim()
              ? lang === 'hi'
                ? `${recipient.trim()}, ईद मुबारक!`
                : `Eid Mubarak, ${recipient.trim()}!`
              : lang === 'hi'
                ? 'ईद मुबारक!'
                : 'Eid Mubarak!'}
          </h3>
          <p className="max-w-xl text-sm leading-relaxed text-[#D1FAE5]">
            {EID_BLESSINGS[lang][idx]}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="mx-auto h-20 w-20 shrink-0 rounded-full sm:mx-0"
          style={{
            boxShadow: 'inset -16px -6px 0 0 #FDE047',
            filter: 'drop-shadow(0 0 18px rgba(253,224,71,0.5))',
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder={lang === 'hi' ? 'दोस्त का नाम लिखें...' : 'Enter friend or family name...'}
          className="flex-1 min-w-[200px] rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm text-[#14221A] dark:text-[#F8F5EE]"
        />
        <button
          type="button"
          onClick={() => {
            festivalAudio.playPreset('chime');
            setIdx((i) => (i + 1) % EID_BLESSINGS.en.length);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857] cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          {lang === 'hi' ? 'नई दुआ खोलें' : 'Next Blessing'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/wishes')}
          className="inline-flex min-h-[42px] items-center rounded-xl border border-[#10B981]/40 px-4 py-2 text-sm font-medium text-[#059669] dark:text-[#6EE7B7] cursor-pointer"
        >
          {lang === 'hi' ? 'कार्ड डाउनलोड करें' : 'Download Card'}
        </button>
      </div>
    </div>
  );
}
