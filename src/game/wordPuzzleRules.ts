export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export interface WordPuzzleEntry {
  word: string;
  difficulty: PuzzleDifficulty;
  hintHi: string;
  hintEn: string;
  festival: string;
}

export const PUZZLE_WORDS: WordPuzzleEntry[] = [
  { word: 'DIYA', difficulty: 'easy', hintHi: 'दिवाली की रात जलने वाला मिट्टी का दीपक', hintEn: 'Small clay lamp lit on Diwali night', festival: 'Diwali' },
  { word: 'HOLI', difficulty: 'easy', hintHi: 'रंगों और गुलाल का वसंत त्योहार', hintEn: 'Spring festival of bright colors', festival: 'Holi' },
  { word: 'GIFT', difficulty: 'easy', hintHi: 'क्रिसमस पर सांता जो उपहार देते हैं', hintEn: 'Wrapped present exchanged at Christmas', festival: 'Christmas' },
  { word: 'KITE', difficulty: 'easy', hintHi: 'मकर संक्रांति पर आसमान में क्या उड़ती है?', hintEn: 'Flies high in the sky on Makar Sankranti', festival: 'Makar Sankranti' },
  { word: 'SANTA', difficulty: 'medium', hintHi: 'लाल कोट पहनकर आने वाला मज़ेदार दोस्त', hintEn: 'Jolly gift-giver in a red coat', festival: 'Christmas' },
  { word: 'GULAL', difficulty: 'medium', hintHi: 'होली का सुरक्षित हर्बल रंग पाउडर', hintEn: 'Soft dry color powder used on Holi', festival: 'Holi' },
  { word: 'RAKHI', difficulty: 'medium', hintHi: 'भाई-बहन के प्यार की पवित्र डोर', hintEn: 'Protective thread tied on Raksha Bandhan', festival: 'Raksha Bandhan' },
  { word: 'MODAK', difficulty: 'medium', hintHi: 'गणेश चतुर्थी का सबसे पसंदीदा मीठा पकवान', hintEn: 'Favorite sweet dumpling of Ganesh Chaturthi', festival: 'Ganesh Chaturthi' },
  { word: 'RANGOLI', difficulty: 'hard', hintHi: 'दरवाज़े पर फूलों और रंगों से बनी सुंदर आकृति', hintEn: 'Colorful symmetrical floor art for festivals', festival: 'Diwali' },
  { word: 'LANTERN', difficulty: 'hard', hintHi: 'ईद, दिवाली या हैलोवीन में चमकती लालटेन', hintEn: 'Hanging glowing lamp used across celebrations', festival: 'Eid / Diwali' },
  { word: 'FIREWORK', difficulty: 'hard', hintHi: 'नए साल की आधी रात आसमान में रंगीन चमक', hintEn: 'Midnight sky bursts welcoming New Year', festival: 'New Year' },
  { word: 'PONGAL', difficulty: 'hard', hintHi: 'तमिलनाडु का चार दिन का फ़सल आभार पर्व', hintEn: 'Four-day harvest thanksgiving festival', festival: 'Pongal' },
];

export function scrambleWord(word: string, seedOffset = 1): string {
  const chars = word.toUpperCase().split('');
  if (chars.length <= 1) return word.toUpperCase();
  const shifted = [...chars];
  for (let i = shifted.length - 1; i > 0; i--) {
    const j = (i + seedOffset + 1) % (i + 1);
    [shifted[i], shifted[j]] = [shifted[j], shifted[i]];
  }
  const result = shifted.join('');
  return result === word.toUpperCase() ? chars.reverse().join('') : result;
}

export function checkPuzzleAnswer(guess: string, target: string): boolean {
  return guess.trim().toUpperCase() === target.trim().toUpperCase();
}

export function pointsForDifficulty(difficulty: PuzzleDifficulty): number {
  if (difficulty === 'hard') return 30;
  if (difficulty === 'medium') return 20;
  return 10;
}

export function getWordsForDifficulty(difficulty: PuzzleDifficulty): WordPuzzleEntry[] {
  return PUZZLE_WORDS.filter((w) => w.difficulty === difficulty);
}
