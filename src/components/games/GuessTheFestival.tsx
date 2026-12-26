import { useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { christmasAudio } from '../../utils/christmasAudio';
import { usePlatform } from '../../context/PlatformContext';

interface QuizQuestion {
  qHi: string;
  qEn: string;
  options: { hi: string; en: string }[];
  correctIndex: number;
  noteHi: string;
  noteEn: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    qHi: 'किस त्योहार में मिट्टी के दीये और फूलों की रंगोली घर को जगमगा देती है?',
    qEn: 'Which festival illuminates homes with earthen clay diyas and marigold rangoli?',
    options: [
      { hi: 'होली', en: 'Holi' },
      { hi: 'दिवाली', en: 'Diwali' },
      { hi: 'हैलोवीन', en: 'Halloween' },
      { hi: 'मकर संक्रांति', en: 'Makar Sankranti' },
    ],
    correctIndex: 1,
    noteHi: 'दिवाली को रोशनी का पर्व कहा जाता है।',
    noteEn: 'Diwali is celebrated as the Festival of Lights.',
  },
  {
    qHi: 'हर साल 25 दिसंबर को कौन सा त्योहार मनाया जाता है?',
    qEn: 'Which joyful festival is celebrated every year on December 25?',
    options: [
      { hi: 'क्रिसमस', en: 'Christmas' },
      { hi: 'नया साल', en: 'New Year' },
      { hi: 'वैलेंटाइन डे', en: "Valentine's Day" },
      { hi: 'ईद', en: 'Eid' },
    ],
    correctIndex: 0,
    noteHi: 'क्रिसमस प्रेम, दान और सांता सरप्राइज़ का पर्व है।',
    noteEn: 'Christmas celebrates generosity, togetherness, and Santa surprises.',
  },
  {
    qHi: 'किस पर्व पर गुजिया, ठंडाई और हर्बल गुलाल के साथ वसंत का स्वागत होता है?',
    qEn: 'Which spring festival brings gujiya, thandai, and natural gulal?',
    options: [
      { hi: 'रक्षा बंधन', en: 'Raksha Bandhan' },
      { hi: 'होली', en: 'Holi' },
      { hi: 'पोंगल', en: 'Pongal' },
      { hi: 'क्रिसमस', en: 'Christmas' },
    ],
    correctIndex: 1,
    noteHi: 'होली रंगों और पुराने गिले-शिकवे भुलाने का त्योहार है।',
    noteEn: 'Holi welcomes spring with colors and forgiveness.',
  },
  {
    qHi: 'रमज़ान के महीने के बाद मीठी सेवइयों के साथ कौन सा पर्व मनाया जाता है?',
    qEn: 'Which celebration follows Ramadan with sweet sheer khurma and sewaiyan?',
    options: [
      { hi: 'ईद-उल-फ़ित्र', en: 'Eid al-Fitr' },
      { hi: 'स्वतंत्रता दिवस', en: 'Independence Day' },
      { hi: 'नवरात्रि', en: 'Navratri' },
      { hi: 'हैलोवीन', en: 'Halloween' },
    ],
    correctIndex: 0,
    noteHi: 'ईद भाईचारे, दुआओं और ज़रूरतमंदों की मदद का संदेश देती है।',
    noteEn: 'Eid al-Fitr honors gratitude, charity, and community feasts.',
  },
  {
    qHi: '31 अक्टूबर को कद्दू के लैंप और मज़ेदार कॉस्ट्यूम के साथ क्या मनाया जाता है?',
    qEn: 'Which autumn night features pumpkin lanterns and creative costumes on October 31?',
    options: [
      { hi: 'वैलेंटाइन डे', en: "Valentine's Day" },
      { hi: 'हैलोवीन', en: 'Halloween' },
      { hi: 'दिवाली', en: 'Diwali' },
      { hi: 'नया साल', en: 'New Year' },
    ],
    correctIndex: 1,
    noteHi: 'हैलोवीन क्रिएटिव DIY और हल्की मिस्ट्री कहानियों के लिए लोकप्रिय है।',
    noteEn: 'Halloween is beloved for DIY crafts and cozy mystery tales.',
  },
  {
    qHi: 'भाई-बहन के अटूट बंधन और राखी की डोर किस पर्व की पहचान है?',
    qEn: 'Which festival honors sibling love with a sacred thread called Rakhi?',
    options: [
      { hi: 'होली', en: 'Holi' },
      { hi: 'मकर संक्रांति', en: 'Makar Sankranti' },
      { hi: 'रक्षा बंधन', en: 'Raksha Bandhan' },
      { hi: 'क्रिसमस', en: 'Christmas' },
    ],
    correctIndex: 2,
    noteHi: 'यह श्रावण पूर्णिमा पर मनाया जाता है।',
    noteEn: 'Observed on Shravana Purnima every year.',
  },
  {
    qHi: 'जनवरी में पतंग, तिल-गुड़ और फ़सल कटाई की ख़ुशी किस पर्व से जुड़ी है?',
    qEn: 'Which January harvest celebration features kites and sesame laddoos?',
    options: [
      { hi: 'मकर संक्रांति', en: 'Makar Sankranti' },
      { hi: 'वैलेंटाइन डे', en: "Valentine's Day" },
      { hi: 'हैलोवीन', en: 'Halloween' },
      { hi: 'रक्षा बंधन', en: 'Raksha Bandhan' },
    ],
    correctIndex: 0,
    noteHi: 'तिल-गुड़ बाँटना मिठास और दोस्ती बढ़ाने का प्रतीक है।',
    noteEn: 'Sharing sesame sweets symbolizes sweet words and harmony.',
  },
  {
    qHi: 'भारत में 15 अगस्त को किस रूप में मनाया जाता है?',
    qEn: 'What national day is observed across India on August 15?',
    options: [
      { hi: 'गणतंत्र दिवस', en: 'Republic Day' },
      { hi: 'स्वतंत्रता दिवस', en: 'Independence Day' },
      { hi: 'बाल दिवस', en: "Children's Day" },
      { hi: 'शिक्षक दिवस', en: "Teachers' Day" },
    ],
    correctIndex: 1,
    noteHi: '15 अगस्त 1947 को भारत स्वतंत्र हुआ था।',
    noteEn: 'India gained independence on August 15, 1947.',
  },
];

export function GuessTheFestival() {
  const { lang } = usePlatform();
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[index];

  const handleSelect = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
      christmasAudio.playCatch(true);
    } else {
      christmasAudio.playCoalHit();
    }
  };

  const handleNext = () => {
    if (index + 1 >= QUESTIONS.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
    christmasAudio.playClick();
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EAB308]/30 bg-white dark:bg-[#0E1E15] p-8 text-center">
        <Trophy className="mx-auto mb-3 h-10 w-10 text-[#EAB308]" />
        <h3 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          {lang === 'hi' ? 'क्विज़ पूरा हुआ!' : 'Quiz Complete!'}
        </h3>
        <p className="mt-2 font-score text-3xl font-bold text-[#B45309] dark:text-[#EAB308]">
          {score} / {QUESTIONS.length}
        </p>
        <p className="mt-2 text-sm text-[#43574B] dark:text-[#C2D1C5]">
          {score >= 7
            ? lang === 'hi'
              ? 'वाह! आप तो त्योहारों के असली जानकार हैं!'
              : 'Outstanding! You know festivals inside and out!'
            : lang === 'hi'
              ? 'बढ़िया कोशिश! एक बार फिर खेलकर पूरा स्कोर पाएँ।'
              : 'Nice try! Play again to aim for a perfect score.'}
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#DC2626] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          {lang === 'hi' ? 'फिर खेलें' : 'Play Again'}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/25 bg-white dark:bg-[#0E1E15] p-6">
      <div className="mb-3 flex items-center justify-between text-xs text-[#43574B] dark:text-[#C2D1C5]">
        <span>
          {lang === 'hi' ? `सवाल ${index + 1}/${QUESTIONS.length}` : `Question ${index + 1}/${QUESTIONS.length}`}
        </span>
        <span className="font-score font-bold text-[#B45309] dark:text-[#EAB308]">
          Score: {score}
        </span>
      </div>

      <h3 className="font-display text-xl font-bold leading-snug text-[#14221A] dark:text-[#F8F5EE]">
        {lang === 'hi' ? current.qHi : current.qEn}
      </h3>

      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {current.options.map((opt, optIdx) => {
          const isCorrect = optIdx === current.correctIndex;
          const isPicked = picked === optIdx;
          let style =
            'border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#F7F4EE] dark:bg-[#09150F] text-[#14221A] dark:text-[#F8F5EE] hover:border-[#EAB308]';
          if (picked !== null) {
            if (isCorrect) style = 'border-[#16A34A] bg-[#16A34A]/15 text-[#14221A] dark:text-[#F8F5EE]';
            else if (isPicked) style = 'border-[#DC2626] bg-[#DC2626]/15 text-[#14221A] dark:text-[#F8F5EE]';
            else style = 'border-[#14221A]/10 dark:border-[#F8F5EE]/10 opacity-50 text-[#43574B] dark:text-[#C2D1C5]';
          }
          return (
            <button
              key={optIdx}
              type="button"
              disabled={picked !== null}
              onClick={() => handleSelect(optIdx)}
              className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${style}`}
            >
              <span>{lang === 'hi' ? opt.hi : opt.en}</span>
              {picked !== null && isCorrect && <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />}
              {picked !== null && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-[#DC2626]" />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#14221A]/10 dark:border-[#F8F5EE]/10 bg-[#EFEAE0] dark:bg-[#142A1E] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs sm:text-sm text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? current.noteHi : current.noteEn}
          </p>
          <button
            type="button"
            onClick={handleNext}
            className="shrink-0 rounded-lg bg-[#EAB308] px-4 py-2 text-xs font-semibold text-[#060D09] hover:bg-[#FACC15] cursor-pointer"
          >
            {index + 1 >= QUESTIONS.length
              ? lang === 'hi'
                ? 'नतीजा देखें'
                : 'See Score'
              : lang === 'hi'
                ? 'अगला सवाल'
                : 'Next Question'}
          </button>
        </div>
      )}
    </div>
  );
}
