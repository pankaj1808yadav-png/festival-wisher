import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { christmasAudio } from '../../utils/christmasAudio';
import { usePlatform } from '../../context/PlatformContext';

const SEGMENTS = [
  { labelHi: 'दोस्त को कॉम्प्लिमेंट दो', labelEn: 'Compliment a friend', color: '#DC2626' },
  { labelHi: '1 जोक सुनाओ', labelEn: 'Tell a clean joke', color: '#D97706' },
  { labelHi: 'पसंदीदा गाना गुनगुनाओ', labelEn: 'Hum your top song', color: '#15803D' },
  { labelHi: 'किसी को थैंक्यू कहो', labelEn: 'Say thank you today', color: '#0F766E' },
  { labelHi: 'पुरानी फ़ोटो शेयर करो', labelEn: 'Share a fond photo', color: '#B45309' },
  { labelHi: 'चाय/कॉफी ब्रेक लो', labelEn: 'Take a tea break', color: '#991B1B' },
  { labelHi: 'परिवार को कॉल करो', labelEn: 'Call a family member', color: '#166534' },
  { labelHi: '1 अच्छी आदत लिखो', labelEn: 'Write 1 kind goal', color: '#7C2D12' },
];

export function SpinCelebrationWheel() {
  const { lang } = usePlatform();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [resultIdx, setResultIdx] = useState<number | null>(null);

  const drawWheel = (angle: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 300;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 136;
    const slice = (Math.PI * 2) / SEGMENTS.length;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    SEGMENTS.forEach((seg, i) => {
      const start = i * slice;
      const end = start + slice;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.save();
      ctx.rotate(start + slice / 2);
      ctx.fillStyle = '#F8F5EE';
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(seg.labelEn.slice(0, 16), radius - 14, 0);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#060D09';
    ctx.fill();
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Pointer triangle at top
    ctx.beginPath();
    ctx.moveTo(cx - 10, 4);
    ctx.lineTo(cx + 10, 4);
    ctx.lineTo(cx, 24);
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.strokeStyle = '#060D09';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  useEffect(() => {
    drawWheel(angleRef.current);
  }, []);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResultIdx(null);
    christmasAudio.playClick();

    const startAngle = angleRef.current;
    const totalRotation = Math.PI * 2 * (5 + Math.random() * 2) + Math.random() * Math.PI * 2;
    const duration = 3000;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - t, 3);
      const current = startAngle + totalRotation * easeOut;
      angleRef.current = current;
      drawWheel(current);

      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        const normalized = (((-Math.PI / 2 - current) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.floor(normalized / ((Math.PI * 2) / SEGMENTS.length)) % SEGMENTS.length;
        setResultIdx(idx);
        setSpinning(false);
        christmasAudio.playCatch(true);
      }
    };

    window.requestAnimationFrame(step);
  };

  const result = resultIdx !== null ? SEGMENTS[resultIdx] : null;

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/25 bg-white dark:bg-[#0E1E15] p-6 text-center">
      <h3 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
        {lang === 'hi' ? 'स्पिन द सेलिब्रेशन व्हील' : 'Spin the Celebration Wheel'}
      </h3>
      <p className="mt-1 text-xs text-[#43574B] dark:text-[#C2D1C5]">
        {lang === 'hi'
          ? 'पूरी तरह सुरक्षित और फ़ैमिली-फ़्रेंडली — कोई पैसा या इनाम नहीं, बस ख़ुशियों भरा छोटा टास्क!'
          : '100% family-friendly fun—no cash prizes or gambling, just cheerful acts and dares.'}
      </p>

      <div className="my-5 flex justify-center">
        <canvas ref={canvasRef} width={300} height={300} className="max-w-full h-auto" />
      </div>

      <button
        type="button"
        disabled={spinning}
        onClick={spin}
        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#DC2626] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60 cursor-pointer"
      >
        <Sparkles className="h-4 w-4" />
        {spinning
          ? lang === 'hi'
            ? 'घूम रहा है...'
            : 'Spinning...'
          : lang === 'hi'
            ? 'व्हील घुमाएँ'
            : 'Spin Wheel'}
      </button>

      {result && (
        <div className="mt-5 rounded-xl border border-[#EAB308]/40 bg-[#FEF9C3]/60 dark:bg-[#142A1E] p-4">
          <p className="text-xs text-[#B45309] dark:text-[#EAB308]">
            {lang === 'hi' ? 'आपका मज़ेदार चैलेंज' : 'Your Cheerful Challenge'}
          </p>
          <p className="mt-1 font-display text-lg font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? result.labelHi : result.labelEn}
          </p>
        </div>
      )}
    </div>
  );
}
