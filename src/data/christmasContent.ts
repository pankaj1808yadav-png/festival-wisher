export const SANTA_OPENING_DIALOGUE = 'Ho Ho Ho! 🎅 लौंडे, तुझे गिफ्ट में क्या चाहिए?';
export const SANTA_GIFT_OPEN_DIALOGUE = 'हो हो हो! ये रहा तुम्हारा Christmas Gift! खोलकर देखो।';
export const OPEN_GIFT_BUTTON_LABEL = '🎁 हाँ Santa, मेरा गिफ्ट खोलो!';
export const SENDER_SIGNATURE = 'मेरी तरफ से';

export interface GiftRevealItem {
  id: string;
  title: string;
  punchline: string;
  heartfelt: string;
  voucherCode: string;
}

export const GIFT_REVEALS: GiftRevealItem[] = [
  {
    id: 'chai-treat',
    title: 'अनलिमिटेड हँसी + एक फ्री चाय पैकेज',
    punchline: 'iPhone माँगने का सोचा था क्या? बजट देख के Santa भी हँस पड़ा — पर दोस्ती में कोई GST नहीं लगता!',
    heartfelt:
      'सच बोलूँ तो दुनिया की सबसे बड़ी खुशी तेरे जैसे यार का होना है। नया साल तेरे लिए ढेर सारा सुख, पैसा और झक्कास यादें लेकर आए!',
    voucherCode: 'FREE-CHAI-2026',
  },
  {
    id: 'zero-tension',
    title: 'टेंशन-फ्री ज़िंदगी का गोल्डन पास',
    punchline: 'Santa ने बोला: "तू इतना सोया कर कि अलार्म भी हार मान जाए, और सैलरी इतनी आए कि UPI कभी खाली न रहे!"',
    heartfelt:
      'हर मुश्किल में तेरा चेहरा मुस्कुराता रहे, तेरे सारे सपने पूरे हों, और तू ऐसे ही ज़िंदगी को मज़े से जीता रहे। Merry Christmas, मेरे दोस्त!',
    voucherCode: 'NO-STRESS-PRO',
  },
  {
    id: 'party-pass',
    title: 'क्रिसमस स्पेशल समोसा और पार्टी कूपन',
    punchline: 'बधाई हो! तेरे नाम पर 2 समोसे, हरी चटनी और "कल से पक्का gym जाऊँगा" का नया मोटिवेशन पास जारी हुआ है!',
    heartfelt:
      'खुशियाँ तेरे घर बिना बुलाए मेहमान की तरह आती रहें, और हमारी दोस्ती हर साल और भी गहरी होती जाए। Happy Holidays!',
    voucherCode: 'SAMOSA-VIP-XMAS',
  },
  {
    id: 'crush-luck',
    title: 'सच्ची दोस्ती + गुड लक चार्म',
    punchline: 'Santa कह रहे थे: "गिफ्ट तो तेरा दिल पहले से जीत चुका है, बाकी तेरे pending plans भी 2026 में पूरे करवा देंगे!"',
    heartfelt:
      'तू हमेशा खुश रहे, सेहतमंद रहे, और जो कुछ तू दिल से चाहे वो सब तुझे मिले। शुक्रिया हर पल साथ देने के लिए!',
    voucherCode: 'BEST-FRIEND-MAX',
  },
];

export const FUNNY_SANTA_DIALOGUES: string[] = [
  'अरे ओ हीरो! तेरी wishlist इतनी लंबी थी कि Reindeer भी Uber बुला के भाग गए!',
  'Ho Ho Ho! मैंने check किया — तू थोड़ा naughty है, पर यारों के लिए पूरा gold है!',
  'सुन भाई, Christmas cake खाना ज़रूर… पर diet वाला excuse कल के लिए बचा रखना!',
  'North Pole में भी तेरे jokes के चर्चे हैं, Elf लोग काम छोड़कर हँस रहे हैं!',
  'iPhone 17 Pro? पहले पिछले साल के उधार की चाय तो वापस कर दे दोस्त!',
  'ठंड बहुत है, पर तेरी दोस्ती में गरमी पूरी 100% है! Merry Christmas!',
  'Ho Ho Ho! Santa को भी Wi-Fi password चाहिए, तभी तेरा गिफ्ट download होगा!',
  'एक बात पक्की है — 2026 में तेरा time आने वाला है, बस सुबह जल्दी उठ जाना!',
];

export const RANDOM_CHRISTMAS_WISHES: {
  id: string;
  hindi: string;
  english: string;
  tag: string;
}[] = [
  {
    id: 'w1',
    hindi: 'तेरी ज़िंदगी Christmas lights जैसी हमेशा चमकती रहे, और दुःख कभी Wi-Fi की तरह connect न हों।',
    english: 'May your life shine bright like fairy lights and every worry lose signal forever.',
    tag: 'दोस्ती स्पेशल',
  },
  {
    id: 'w2',
    hindi: 'इस Christmas पर दुआ है कि तेरा बैंक बैलेंस बर्फ की तरह गिरने की बजाय बढ़ता रहे!',
    english: 'Wishing you a wallet heavier than Santa’s sleigh and a heart full of pure joy.',
    tag: 'फ़नी + रियल',
  },
  {
    id: 'w3',
    hindi: 'सर्द हवाओं के साथ खुशियाँ तेरे दरवाज़े पर दस्तक दें, और हर दिन एक पार्टी जैसा लगे।',
    english: 'Warm laughs, cozy nights, and unforgettable memories with the people you love.',
    tag: 'दिल से',
  },
  {
    id: 'w4',
    hindi: 'मेरी तरफ से तुझे अनगिनत मुस्कुराहटें, zero Mondays और ढेर सारी मस्ती वाला Christmas!',
    english: 'Sending endless smiles, zero stress, and maximum festive energy your way.',
    tag: 'बेस्ट फ्रेंड',
  },
  {
    id: 'w5',
    hindi: 'Santa तो एक रात आते हैं, पर मेरी दुआ है कि तेरे पास खुशियाँ पूरे 365 दिन रहें।',
    english: 'May the magic of Christmas stay with you every single day of the coming year.',
    tag: 'हार्टवॉर्मिंग',
  },
  {
    id: 'w6',
    hindi: 'कम से कम आज के दिन अपने phone से दूर मत भागना — पहले इस surprise को दोस्तों को forward कर!',
    english: 'Good vibes, great cake, and legendary friendships. Merry Christmas buddy!',
    tag: 'व्हाट्सएप गैंग',
  },
  {
    id: 'w7',
    hindi: 'नए साल से पहले एक promise — टेंशन को delete और खुशियों को save करके रखना।',
    english: 'Delete the worries, bookmark the good times, and step into the new year smiling.',
    tag: 'नया साल वाइब',
  },
  {
    id: 'w8',
    hindi: 'तू जहाँ जाए वहाँ रौनक हो, तेरी मेहनत रंग लाए और हँसी कभी कम न हो।',
    english: 'May every goal you chase turn into a celebration this season.',
    tag: 'शुभकामनाएँ',
  },
];
