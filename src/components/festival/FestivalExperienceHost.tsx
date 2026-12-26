import { useState } from 'react';
import { Flame, Gift, Heart, Shield, Sparkles } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import type { FestivalInfo } from '../../types/platform';
import { festivalAudio } from '../../utils/festivalAudio';
import { DiwaliExperience } from './DiwaliExperience';
import { EidExperience } from './EidExperience';
import { HoliExperience } from './HoliExperience';
import { NewYearExperience } from './NewYearExperience';

/**
 * Renders a festival-specific interactive studio matched to the festival.
 * Never displays Christmas-specific Santa content on unrelated festivals.
 */
export function FestivalExperienceHost({ festival }: { festival: FestivalInfo }) {
  const { lang, navigate } = usePlatform();
  const [noteName, setNoteName] = useState('');
  const [noteText, setNoteText] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  if (!festival.enabledFeatures.interactiveExperience) return null;

  if (festival.interactiveType === 'santa-surprise') {
    return (
      <div className="flex flex-col gap-5 rounded-2xl border border-[#DC2626]/30 festival-bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-semibold text-[#DC2626] dark:text-[#FACC15]">
            {lang === 'hi' ? 'स्पेशल सांता सरप्राइज़' : 'Signature Santa Surprise'}
          </p>
          <h3 className="font-display mt-1 text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi'
              ? '“Ho Ho Ho! 🎅 लौंडे, तुझे गिफ्ट में क्या चाहिए?”'
              : 'Animated Santa Entry, Snowfall & Gift Reveal'}
          </h3>
          <p className="mt-1.5 text-sm text-[#43574B] dark:text-[#C2D1C5]">
            {lang === 'hi'
              ? 'लगातार स्नोफॉल, ग्लोइंग क्रिसमस ट्री, गिफ्ट-ओपनिंग एनिमेशन और व्हाट्सएप पर्सनलाइज़्ड लिंक।'
              : 'Includes snowfall, glowing Christmas tree, gift unboxing animation, music, and WhatsApp friend links.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/surprises')}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
        >
          <Gift className="h-4 w-4" />
          {lang === 'hi' ? 'सरप्राइज़ खोलें' : 'Open Santa Surprise'}
        </button>
      </div>
    );
  }

  if (festival.interactiveType === 'diwali-studio') return <DiwaliExperience />;
  if (festival.interactiveType === 'holi-studio') return <HoliExperience />;
  if (festival.interactiveType === 'new-year-studio') return <NewYearExperience />;
  if (festival.interactiveType === 'eid-studio') return <EidExperience />;

  // Tailored studio for Gratitude / Rakhi / Patriotic / Halloween / Heritage & custom admin festivals
  const copyMap: Record<
    string,
    { labelHi: string; labelEn: string; headingHi: string; headingEn: string; placeholderHi: string; placeholderEn: string }
  > = {
    'rakhi-studio': {
      labelHi: 'राखी वचन कार्ड',
      labelEn: 'Sibling Promise Card',
      headingHi: 'अपने भाई या बहन के नाम एक प्यार भरा वादा लिखें',
      headingEn: 'Write a Thoughtful Promise for Your Sibling',
      placeholderHi: 'जैसे: तेरा हमेशा साथ निभाऊँगा (चाहे चॉकलेट छीन भी लूँ!)',
      placeholderEn: 'e.g., Always in your corner—even when I steal the snacks!',
    },
    'patriotic-studio': {
      labelHi: 'नागरिक संकल्प कार्ड',
      labelEn: 'Civic Pledge Card',
      headingHi: `${festival.name.hi} पर अपना एक सकारात्मक संकल्प लिखें`,
      headingEn: `Share a Positive Pledge for ${festival.name.en}`,
      placeholderHi: 'जैसे: अपने मोहल्ले को साफ़ रखूँगा और एक पौधा लगाऊँगा।',
      placeholderEn: 'e.g., I will keep my neighborhood clean and plant one tree.',
    },
    'halloween-studio': {
      labelHi: 'कद्दू लैंप और मिस्ट्री नोट',
      labelEn: 'Lantern Note & Spooky Fun',
      headingHi: 'एक मज़ेदार फ़ैमिली-फ़्रेंडली हैलोवीन संदेश बनाएँ',
      headingEn: 'Create a Playful Family-Friendly Spooky Greeting',
      placeholderHi: 'जैसे: कोई भूत नहीं, बस मज़ेदार कॉस्ट्यूम और पॉपकॉर्न!',
      placeholderEn: 'e.g., Zero real scares—just cozy mystery movies and popcorn!',
    },
    'gratitude-studio': {
      labelHi: 'आभार संदेश कार्ड',
      labelEn: 'Gratitude Note Builder',
      headingHi: `${festival.name.hi} के लिए दिल से शुक्रिया लिखें`,
      headingEn: `Write a Heartfelt Note for ${festival.name.en}`,
      placeholderHi: 'अपनी सबसे अच्छी याद या शुक्रिया यहाँ लिखें...',
      placeholderEn: 'Write what you appreciate most about them...',
    },
    'heritage-studio': {
      labelHi: `${festival.name.hi} शुभकामना कार्ड`,
      labelEn: `${festival.name.en} Greeting Card`,
      headingHi: `${festival.name.hi} का अपना पर्सनलाइज़्ड संदेश बनाएँ`,
      headingEn: `Create a Personal Greeting for ${festival.name.en}`,
      placeholderHi: 'परिवार और दोस्तों के लिए शुभकामना लिखें...',
      placeholderEn: 'Write warm festive wishes for friends and family...',
    },
  };

  const c = copyMap[festival.interactiveType] || copyMap['heritage-studio'];

  const handleCopy = async () => {
    festivalAudio.playPreset(festival.theme.soundPreset || 'chime');
    const msg = `${noteName.trim() ? `${noteName.trim()} — ` : ''}${noteText.trim() || c.placeholderEn} (${festival.name[lang]})`;
    try {
      await navigator.clipboard.writeText(msg);
      setSavedNotice(lang === 'hi' ? 'संदेश कॉपी हो गया! अब शेयर करें।' : 'Greeting copied to clipboard!');
      window.setTimeout(() => setSavedNotice(''), 2500);
    } catch {
      setSavedNotice(lang === 'hi' ? 'टेक्स्ट तैयार है — ऊपर से कॉपी करें।' : 'Note ready above.');
    }
  };

  const Icon =
    festival.interactiveType === 'patriotic-studio'
      ? Shield
      : festival.interactiveType === 'halloween-studio'
        ? Flame
        : festival.interactiveType === 'rakhi-studio' || festival.interactiveType === 'gratitude-studio'
          ? Heart
          : Sparkles;

  return (
    <div
      className="space-y-4 rounded-2xl border festival-bg-surface p-5 sm:p-7"
      style={{ borderColor: `${festival.accentColor}45` }}
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
          style={{ backgroundColor: festival.accentColor }}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-semibold" style={{ color: festival.accentColor }}>
            {lang === 'hi' ? c.labelHi : c.labelEn}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? c.headingHi : c.headingEn}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          type="text"
          value={noteName}
          onChange={(e) => setNoteName(e.target.value)}
          placeholder={lang === 'hi' ? 'किसके लिए (नाम)...' : 'Recipient name...'}
          className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm text-[#14221A] dark:text-[#F8F5EE]"
        />
        <input
          type="text"
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder={lang === 'hi' ? c.placeholderHi : c.placeholderEn}
          className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm text-[#14221A] dark:text-[#F8F5EE] sm:col-span-2"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[40px] rounded-xl px-5 py-2 text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: festival.accentColor }}
        >
          {lang === 'hi' ? 'संदेश कॉपी करें' : 'Copy Message'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/wishes')}
          className="min-h-[40px] rounded-xl border border-[#14221A]/15 dark:border-white/20 px-4 py-2 text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] cursor-pointer"
        >
          {lang === 'hi' ? 'PNG कार्ड बनाएँ' : 'Open Card Maker'}
        </button>
        {savedNotice && <span className="text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">{savedNotice}</span>}
      </div>
    </div>
  );
}
