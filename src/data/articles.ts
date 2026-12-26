import type { ArticleItem } from '../types/platform';

function makeArticle(
  num: number,
  slug: string,
  festivalSlug: string,
  category: ArticleItem['category'],
  titleHi: string,
  titleEn: string,
  excerptHi: string,
  excerptEn: string,
  sections: { hHi: string; hEn: string; bHi: string; bEn: string }[],
  takeaways: { hi: string; en: string }[],
  featured = false
): ArticleItem {
  return {
    id: `article-${num}`,
    slug,
    festivalSlug,
    category,
    title: { hi: titleHi, en: titleEn },
    excerpt: { hi: excerptHi, en: excerptEn },
    sections: sections.map((s) => ({
      heading: { hi: s.hHi, en: s.hEn },
      body: { hi: s.bHi, en: s.bEn },
    })),
    takeaways,
    readTimeMin: Math.max(3, sections.length + 1),
    publishedDate: `2026-${String(((num - 1) % 12) + 1).padStart(2, '0')}-${String(Math.min(25, 2 + num)).padStart(2, '0')}`,
    featured,
    published: true,
    seoTitle: `${titleEn} | Festival Wisher Guide`,
    seoDescription: excerptEn.slice(0, 155),
  };
}

export const INITIAL_ARTICLES: ArticleItem[] = [
  makeArticle(
    1,
    'budget-christmas-decoration-ideas',
    'christmas',
    'decorations',
    'कम बजट में घर को क्रिसमस जैसा कैसे सजाएँ',
    'Budget-Friendly Christmas Home Decoration Ideas',
    'बिना महँगे शॉपिंग बिल के वॉर्म फेयरी लाइट्स, पेपर स्नोफ्लेक्स और प्लांट्स से शानदार क्रिसमस लुक पाएँ।',
    'Create a warm, magical Christmas corner using reusable fairy lights, handmade paper snowflakes, and cozy textures.',
    [
      {
        hHi: 'सही लाइटिंग चुनें',
        hEn: 'Start with Warm Lighting',
        bHi: 'चटक नीली या बहुत तेज़ लाइट्स की बजाय गर्म पीली (Warm White) फेयरी लाइट्स चुनें। इन्हें काँच के खाली जार या बुकशेल्फ़ पर लपेटने से तुरंत शांत और प्रीमियम माहौल बनता है।',
        bEn: 'Swap harsh flashing strips for steady warm-white fairy lights. Draping them around bookshelves or tucking them inside clear glass jars creates an inviting glow for very little money.',
      },
      {
        hHi: 'पेपर स्नोफ्लेक्स और रिबन',
        hEn: 'Fold Simple Paper Snowflakes',
        bHi: 'सफ़ेद काग़ज़ और कैंची से 10 मिनट में खूबसूरत स्नोफ्लेक्स कटआउट बनाकर खिड़की पर धागे से लटकाएँ।',
        bEn: 'Plain white paper and scissors are all you need to cut crisp geometric snowflakes and suspend them along windows with clear thread.',
      },
      {
        hHi: 'लाल और सुनहरे एक्सेंट',
        hEn: 'Layer Red and Gold Accents',
        bHi: 'पूरा कमरा बदलने की ज़रूरत नहीं — सिर्फ़ दो कुशन कवर या मेज़ पर एक सुनहरा रिबन रखने से ही फ़ेस्टिव फ़ील आ जाता है।',
        bEn: 'You never need new furniture. Adding one deep-red throw blanket or tying gold ribbon around candlesticks ties the entire theme together.',
      },
    ],
    [
      { hi: 'रीयूज़ेबल LED लाइट्स खरीदें जो दिवाली और क्रिसमस दोनों में काम आएँ।', en: 'Pick reusable warm LED strings that double for Diwali and Christmas.' },
      { hi: 'सिर्फ़ एक फ़ोकल कॉर्नर सजाएँ ताकि कमरा भरा-भरा न लगे।', en: 'Style one focal corner instead of cluttering every wall.' },
    ],
    true
  ),
  makeArticle(
    2,
    'secret-santa-gift-ideas-india',
    'christmas',
    'gifts',
    '₹300 के अंदर 10 मज़ेदार और काम के सीक्रेट सांता गिफ्ट',
    'Thoughtful Secret Santa Gift Ideas Under Any Budget',
    'दोस्तों, कलीग्स और फ़ैमिली के लिए ऐसे तोहफ़े जो सच में इस्तेमाल हों और चेहरे पर मुस्कान लाएँ।',
    'Skip forgettable trinkets with practical, funny, and genuinely useful Secret Santa gifts friends actually keep.',
    [
      {
        hHi: 'ऑफिस और कॉलेज के लिए उपयोगी चीज़ें',
        hEn: 'Practical Desk Upgrades',
        bHi: 'क्लासिक कॉफी मग, कोज़ी मोज़े, मैग्नेटिक बुकमार्क, या प्यारी हार्डकवर नोटबुक हर किसी के रोज़ काम आती हैं।',
        bEn: 'Sturdy ceramic mugs, thick winter socks, dotted notebooks, and magnetic bookmarks earn daily appreciation without stretching your budget.',
      },
      {
        hHi: 'पर्सनल टच जोड़ें',
        hEn: 'Add a Personal Note',
        bHi: 'एक छोटा मज़ेदार टैग या हाथ से लिखा धन्यवाद कार्ड किसी भी साधारण गिफ्ट को ख़ास बना देता है।',
        bEn: 'A witty custom label or honest three-line card instantly turns an everyday item into a keepsake.',
      },
    ],
    [
      { hi: 'पहले ही ग्रुप में प्राइस कैप तय करें।', en: 'Agree on a clear spending limit before drawing names.' },
      { hi: 'खाने-पीने की चीज़ें जैसे कुकीज़, चाय या चॉकलेट हमेशा सुरक्षित विकल्प हैं।', en: 'Edible treats like spiced tea blends or homemade cookies are always crowd-pleasers.' },
    ],
    true
  ),
  makeArticle(
    3,
    'eco-friendly-diwali-celebration-guide',
    'diwali',
    'safety',
    'पर्यावरण-अनुकूल और सुरक्षित दिवाली मनाने की पूरी गाइड',
    'How to Celebrate a Safe, Eco-Friendly Diwali',
    'मिट्टी के दीयों, फूलों की रंगोली और शोर-रहित जश्न से परिवार और प्रकृति दोनों का ख्याल रखें।',
    'Protect air quality, pets, and local artisans while keeping Diwali brighter and warmer than ever.',
    [
      {
        hHi: 'प्राकृतिक सजावट अपनाएँ',
        hEn: 'Choose Natural Decor',
        bHi: 'प्लास्टिक की लड़ियों के बजाय गेंदे के फूल, आम के पत्तों का तोरण और स्थानीय कुम्हारों के बने मिट्टी के दीये उपयोग करें।',
        bEn: 'Swap synthetic streamers for fresh marigold torans, flower-petal rangoli, and terracotta diyas made by local potters.',
      },
      {
        hHi: 'बच्चों और पालतू जानवरों की सुरक्षा',
        hEn: 'Keep Kids and Pets Safe',
        bHi: 'दीये हमेशा बच्चों और पर्दों से दूर सुरक्षित जगह पर रखें और पास में प्राथमिक उपचार किट व पानी की बाल्टी तैयार रखें।',
        bEn: 'Place open flames safely away from curtains and walkways, and create a calm, quiet indoor room for anxious pets.',
      },
    ],
    [
      { hi: 'कम धुएँ और साफ़ प्रकाश को प्राथमिकता दें।', en: 'Prioritize smoke-free light and community meals.' },
      { hi: 'उपयोग के बाद फूलों को खाद (compost) के रूप में इस्तेमाल करें।', en: 'Compost marigold petals instead of tossing them in plastic bags.' },
    ],
    true
  ),
  makeArticle(
    4,
    'skin-safe-holi-tips',
    'holi',
    'safety',
    'होली पर स्किन और बालों को सुरक्षित रखने के 6 आसान उपाय',
    'Six Easy Tips to Keep Skin and Hair Safe on Holi',
    'हर्बल गुलाल के चुनाव से लेकर प्री-होली केयर और सुरक्षित रंग छुड़ाने के असरदार घरेलू तरीके।',
    'Practical pre- and post-Holi care steps so everyone enjoys vibrant colors without dry skin or irritation.',
    [
      {
        hHi: 'रंग खेलने से पहले सुरक्षा परत',
        hEn: 'Prep Before You Step Out',
        bHi: 'चेहरे और हाथों पर नारियल तेल या मॉइस्चराइज़र लगाएँ। बालों में हल्का तेल लगाने से रंग आसानी से निकल जाता है।',
        bEn: 'Apply a light layer of coconut oil or sunscreen on exposed skin and coat hair gently so dry pigments wash out easily later.',
      },
      {
        hHi: 'रंग कैसे साफ़ करें',
        hEn: 'Gentle Clean-Up',
        bHi: 'तेज़ साबुन से रगड़ने के बजाय बेसन, दही और हल्दी के हल्के पेस्ट या सौम्य क्लींजर और गुनगुने पानी का उपयोग करें।',
        bEn: 'Avoid harsh scrubbing. Rinse first with lukewarm water, then use a gentle cleanser or yogurt-besan paste to lift stubborn pigments comfortably.',
      },
    ],
    [
      { hi: 'सिर्फ़ प्रमाणित हर्बल गुलाल चुनें।', en: 'Stick to certified natural, skin-safe gulal.' },
      { hi: 'पूरी आँखों की सुरक्षा के लिए साधारण धूप का चश्मा पहनें।', en: 'Sunglasses help shield eyes during energetic outdoor play.' },
    ],
    false
  ),
  makeArticle(
    5,
    'history-of-christmas-traditions',
    'christmas',
    'history',
    'क्रिसमस ट्री और सांता क्लॉज़ की परंपरा कैसे शुरू हुई',
    'The Fascinating History Behind Christmas Traditions',
    'जानिए सदाबहार पेड़ सजाने, मोज़े टाँगने और उपहार बाँटने की परंपराएँ सदियों से कैसे चली आ रही हैं।',
    'Discover how evergreen trees, gift-giving, and the legend of St. Nicholas evolved into today’s holiday traditions.',
    [
      {
        hHi: 'सेंट निकोलस की कहानी',
        hEn: 'Origins of St. Nicholas',
        bHi: 'सांता क्लॉज़ का विचार चौथी सदी के दयालु संत निकोलस से जुड़ा है, जो चुपचाप ज़रूरतमंदों के घरों में तोहफ़े और अनाज रख जाया करते थे।',
        bEn: 'The modern image of Santa traces back to St. Nicholas, a generous fourth-century bishop remembered for quietly helping families in need.',
      },
      {
        hHi: 'सदाबहार क्रिसमस ट्री',
        hEn: 'Why Evergreen Trees?',
        bHi: 'भीषण सर्दी में भी हरे रहने वाले देवदार और पाइन के पेड़ों को आशा और जीवन की निरंतरता का प्रतीक माना गया है।',
        bEn: 'Because evergreens stay vibrant through harsh winters, cultures across Europe hung branches and later decorated trees as emblems of hope.',
      },
    ],
    [
      { hi: 'हर परंपरा का केंद्र दूसरों के प्रति करुणा और उम्मीद है।', en: 'Compassion and hope sit at the heart of every holiday custom.' },
    ],
    false
  ),
  makeArticle(
    6,
    'realistic-new-year-resolutions',
    'new-year',
    'guides',
    'नए साल के ऐसे संकल्प जो सच में पूरे साल टिकते हैं',
    'How to Set New Year Habits That Actually Stick',
    'बड़े अवास्तविक टारगेट्स की बजाय छोटे, रोज़मर्रा के कदम अपनाकर साल को सच में बेहतर बनाएँ।',
    'Skip burnout by replacing dramatic January promises with small, joyful daily systems.',
    [
      {
        hHi: 'सिर्फ़ दो लक्ष्य चुनें',
        hEn: 'Pick Just Two Priorities',
        bHi: 'दस संकल्प लिखने से ध्यान बंटता है। एक सेहत का और एक सीखने या स्किल का छोटा लक्ष्य चुनें।',
        bEn: 'Trying to overhaul ten habits at once invites fatigue. Focus on one wellness habit and one personal growth skill instead.',
      },
      {
        hHi: 'माहौल को आसान बनाएँ',
        hEn: 'Design Your Environment',
        bHi: 'यदि सुबह टहलना है तो रात में ही जूते दरवाज़े के पास रखें। किताब पढ़नी हो तो तकिये के पास रखें।',
        bEn: 'Make the desired habit effortless: lay out walking shoes at night or keep your favorite book right beside your pillow.',
      },
    ],
    [
      { hi: 'एक दिन छूटे तो खुद को कोसने की बजाय अगले दिन फिर जुड़ जाएँ।', en: 'Never miss twice—gentle restarts beat rigid perfection.' },
    ],
    false
  ),
  makeArticle(
    7,
    'diy-paper-lanterns-diwali',
    'diwali',
    'diy',
    'काग़ज़ से घर पर सुंदर दिवाली लैंप (कंदील) कैसे बनाएँ',
    'DIY Paper Lanterns for Festive Balconies',
    'बच्चों और परिवार के साथ सिर्फ़ 15 मिनट में रंग-बिरंगे पेपर कंदील बनाने का आसान तरीका।',
    'A simple 15-minute craft project using colored cardstock, glue, and warm battery tea lights.',
    [
      {
        hHi: 'ज़रूरी सामग्री',
        hEn: 'What You Need',
        bHi: 'मोटा रंगीन काग़ज़ (A4), कैंची, स्केल, गोंद और एक सुरक्षित बैटरी वाली LED लाइट।',
        bEn: 'Heavy colored paper, scissors, a ruler, craft glue, and a flameless LED tea light.',
      },
      {
        hHi: 'बनाने की विधि',
        hEn: 'Step-by-Step Folding',
        bHi: 'काग़ज़ को लंबाई में आधा मोड़ें, बंद किनारे से 1 इंच छोड़कर बराबर पट्टियाँ काटें, फिर उसे गोल सिलेंडर में जोड़ दें।',
        bEn: 'Fold the sheet lengthwise, snip even slits stopping an inch from the open edge, roll into a cylinder, glue the seam, and add a thin strip handle.',
      },
    ],
    [
      { hi: 'असली मोमबत्ती कभी काग़ज़ के लैंप के अंदर न रखें — केवल LED लाइट इस्तेमाल करें।', en: 'Always illuminate paper crafts with battery LED lights, never open flames.' },
    ],
    false
  ),
  makeArticle(
    8,
    'family-game-night-ideas',
    'christmas',
    'family',
    'बिना स्क्रीन वाली फ़ैमिली गेम नाइट के 8 मज़ेदार आइडियाज़',
    'Screen-Free Family Game Night Ideas for Any Festival',
    'बच्चों से लेकर दादा-दादी तक सबको एक साथ हँसाने वाले आसान इंडोर खेल।',
    'Low-prep parlor games that bring grandparents, teens, and kids together around one cozy table.',
    [
      {
        hHi: 'अंताक्षरी और डंब शराड्स',
        hEn: 'Charades and Song Relay',
        bHi: 'फ़िल्मों के नाम बिना बोले समझाना या गानों की अगली लाइन गाना हर उम्र के लोगों को बराबर मज़ा देता है।',
        bEn: 'Acting out movie titles or trading song verses requires zero equipment and guarantees lively laughter.',
      },
      {
        hHi: 'फ़ैमिली ट्रिविया क्विज़',
        hEn: 'Custom Family Trivia',
        bHi: 'परिवार की पुरानी यादों पर 10 मज़ेदार सवाल लिखें — जैसे "सबसे ज़्यादा चाय कौन पीता है?"',
        bEn: 'Write ten lighthearted questions about family memories, favorite recipes, and funny travel detours.',
      },
    ],
    [
      { hi: 'खेल की अवधि 20–30 मिनट रखें ताकि हर कोई उत्साहित रहे।', en: 'Keep each round brisk so everyone stays engaged.' },
    ],
    false
  ),
  makeArticle(
    9,
    'raksha-bandhan-history-traditions',
    'raksha-bandhan',
    'traditions',
    'रक्षा बंधन का सांस्कृतिक महत्व और आधुनिक रूप',
    'Cultural Meaning and Modern Spirit of Raksha Bandhan',
    'राखी केवल एक धागा नहीं, आपसी सम्मान, भरोसे और एक-दूसरे का हाथ थामने की पुरानी भारतीय परंपरा है।',
    'Exploring how Raksha Bandhan blends timeless affection with modern promises of mutual support.',
    [
      {
        hHi: 'धागे का गहरा अर्थ',
        hEn: 'More Than a Thread',
        bHi: 'यह पर्व भाई-बहन के अलावा उन सभी रिश्तों को समर्पित है जहाँ लोग हर मुश्किल में एक-दूसरे के साथ खड़े रहते हैं।',
        bEn: 'Today, many families celebrate Rakhi between sisters, cousins, and close friends as a mutual vow of respect and care.',
      },
    ],
    [
      { hi: 'बड़े तोहफ़ों से ज़्यादा साथ बैठकर बिताया गया समय कीमती है।', en: 'Shared conversation always outlasts wrapped boxes.' },
    ],
    false
  ),
  makeArticle(
    10,
    'eid-party-menu-guide',
    'eid',
    'party',
    'घर पर मेहमानों के लिए सादा और लाजवाब ईद मेन्यू प्लानर',
    'Simple Hosting Menu Guide for Eid Gatherings',
    'बिना ज़्यादा थकान के शीर खुरमा, खजूर और स्वादिष्ट मुख्य व्यंजनों की स्मार्ट तैयारी कैसे करें।',
    'Balance make-ahead sweets with comforting mains so the host can actually enjoy the gathering.',
    [
      {
        hHi: 'एक दिन पहले की तैयारी',
        hEn: 'Prep Ahead Smoothly',
        bHi: 'ड्राई फ्रूट्स काटना, सेवइयाँ भूनना और चटनी बनाना एक शाम पहले ही कर लें ताकि अगले दिन आराम रहे।',
        bEn: 'Roast dry fruits, chop garnishes, and set up serving trays the evening prior for a relaxed celebration.',
      },
    ],
    [
      { hi: 'मेन्यू छोटा रखें पर स्वाद और मेहमाननवाज़ी भरपूर रखें।', en: 'A focused, lovingly cooked menu beats an exhausting spread.' },
    ],
    false
  ),
  makeArticle(
    11,
    'thoughtful-valentines-ideas-zero-spend',
    'valentines-day',
    'gifts',
    'बिना पैसे खर्च किए अपने ख़ास इंसान को कैसे स्पेशल फील कराएँ',
    'Zero-Cost Meaningful Ways to Celebrate Valentine’s Day',
    'हाथ से लिखे पत्र, पुरानी फ़ोटो और समय का उपहार — सबसे सच्चे और यादगार तरीके।',
    'Heartfelt gestures that carry far more weight than last-minute bouquets or crowded reservations.',
    [
      {
        hHi: 'सच्ची बातों की चिट्ठी',
        hEn: 'Write a Honest Letter',
        bHi: 'काग़ज़ पर लिखें कि सामने वाले के होने से आपका जीवन किस तरह बेहतर हुआ है।',
        bEn: 'Take ten quiet minutes to write specific memories and small traits you deeply appreciate.',
      },
    ],
    [
      { hi: 'सच्चा ध्यान और सुनना सबसे बड़ा उपहार है।', en: 'Undivided attention is the rarest gift of all.' },
    ],
    false
  ),
  makeArticle(
    12,
    'halloween-diy-decor-india',
    'halloween',
    'diy',
    'घरेलू सामान से आसान हैलोवीन सजावट और थीम्ड स्नैक्स',
    'Easy Household Halloween Crafts and Snacks',
    'सफ़ेद नैपकिन, पेपर कप और केलों से मिनटों में मज़ेदार फ़ैमिली-फ़्रेंडली हैलोवीन पार्टी सजाएँ।',
    'Playful, non-scary craft ideas suitable for kids, roommates, and casual evening hangouts.',
    [
      {
        hHi: 'ऑरेंज और ब्लैक कलर थीम',
        hEn: 'Warm Autumn Palette',
        bHi: 'पीले-नारंगी लैंप, गत्ते के कटआउट और पॉपकॉर्न बाउल से मिनटों में थीम तैयार करें।',
        bEn: 'Pair warm amber lighting with simple black paper silhouettes and bowls of spiced popcorn.',
      },
    ],
    [
      { hi: 'सजावट को मज़ेदार और सभी उम्र के अनुकूल रखें।', en: 'Keep decor playful and welcoming for every age group.' },
    ],
    false
  ),
  makeArticle(
    13,
    'independence-day-meaningful-activities',
    'independence-day',
    'guides',
    '15 अगस्त को बच्चों और समाज के लिए अर्थपूर्ण कैसे बनाएँ',
    'Meaningful Ways to Celebrate Independence Day',
    'पौधारोपण, सफ़ाई अभियान और स्थानीय पुस्तकालय में किताबें दान करके आज़ादी का सच्चा सम्मान करें।',
    'Practical community activities that turn August 15 into lasting pride and responsibility.',
    [
      {
        hHi: 'सफ़ाई और हरियाली',
        hEn: 'Plant and Preserve',
        bHi: 'अपने मोहल्ले में एक छोटा पौधा लगाएँ और साल भर उसकी देखभाल की ज़िम्मेदारी लें।',
        bEn: 'Planting a native sapling and tending it together creates a living tribute to the nation.',
      },
    ],
    [
      { hi: 'प्लास्टिक झंडों का इस्तेमाल न करें; काग़ज़ या कपड़े के झंडे चुनें।', en: 'Always choose cloth or biodegradable paper flags.' },
    ],
    false
  ),
  makeArticle(
    14,
    'host-memorable-house-party',
    'new-year',
    'party',
    'कम जगह में बढ़िया हाउस पार्टी प्लान करने की चेकलिस्ट',
    'Small-Space House Party Planning Checklist',
    'सिटिंग अरेंजमेंट, प्लेलिस्ट, हल्का खाना और सफ़ाई की आसान रणनीति।',
    'Smart layout, music pacing, and snack tips that make even a tiny living room feel spacious and welcoming.',
    [
      {
        hHi: 'फ़र्नीचर को किनारों पर रखें',
        hEn: 'Open Up the Floor',
        bHi: 'सेंटर टेबल हटाकर किनारों पर कुशन लगा दें ताकि मेहमान आसानी से मिल-जुल सकें।',
        bEn: 'Tuck bulky coffee tables against a wall so guests can mingle comfortably without bottlenecks.',
      },
      {
        hHi: 'सेल्फ़-सर्व ड्रिंक कॉर्नर',
        hEn: 'Set a Self-Serve Station',
        bHi: 'पानी, जूस और गिलास एक अलग ट्रे में रखें ताकि होस्ट को बार-बार किचन न भागना पड़े।',
        bEn: 'Place glasses, infused water, and snacks on one sideboard so everyone helps themselves effortlessly.',
      },
    ],
    [
      { hi: 'शुरू में हल्का म्यूज़िक और रात में जोश वाला प्लेलिस्ट रखें।', en: 'Start with mellow acoustic tracks before raising the tempo.' },
    ],
    false
  ),
  makeArticle(
    15,
    'festive-photography-smartphone-tips',
    'diwali',
    'guides',
    'मोबाइल फ़ोन से त्योहारों की साफ़ और सुंदर फ़ोटो कैसे लें',
    'Take Crisp Festival Photos Using Just Your Phone',
    'कम रोशनी में दीयों, लाइट्स और परिवार के पलों को धुँधला होने से बचाने की 5 आसान ट्रिक्स।',
    'Five practical phone camera tips for capturing glowing diyas, portraits, and night lights cleanly.',
    [
      {
        hHi: 'लेंस साफ़ करें और एक्सपोज़र कम करें',
        hEn: 'Wipe the Lens & Lower Exposure',
        bHi: 'फ़ोटो लेने से पहले कैमरे का लेंस पोंछें और स्क्रीन पर रोशनी वाली जगह टैप करके ब्राइटनेस थोड़ी घटाएँ।',
        bEn: 'A quick wipe removes glare streaks immediately. Tap the brightest diya and drag the exposure slider down slightly for richer colors.',
      },
    ],
    [
      { hi: 'फ़्लैश बंद रखें ताकि प्राकृतिक गर्म रोशनी बनी रहे।', en: 'Turn off the harsh flash to preserve warm ambient light.' },
    ],
    false
  ),
  makeArticle(
    16,
    'makar-sankranti-and-pongal-guide',
    'other-festivals',
    'traditions',
    'मकर संक्रांति, लोहड़ी और पोंगल: भारत के फ़सल पर्वों का महत्व',
    'Understanding India’s Vibrant Winter Harvest Festivals',
    'जनवरी में देश भर में अलग-अलग नामों और व्यंजनों के साथ सूर्य व प्रकृति का धन्यवाद कैसे किया जाता है।',
    'How Makar Sankranti, Lohri, Bihu, and Pongal celebrate sunshine, harvest gratitude, and community warmth.',
    [
      {
        hHi: 'एक ही भावना, अनेक रूप',
        hEn: 'One Spirit Across Regions',
        bHi: 'उत्तर भारत में तिल-गुड़ और पतंगें, पंजाब में लोहड़ी की आग, असम में बिहू और दक्षिण में पोंगल की मिठास — सभी का संदेश एक है: प्रकृति का आभार।',
        bEn: 'From kites in Gujarat and bonfires in Punjab to sweet Pongal pots in Tamil Nadu and Bihu feasts in Assam, each honors nature’s abundance.',
      },
    ],
    [
      { hi: 'पतंग उड़ाते समय हमेशा सुरक्षित कॉटन धागे का ही प्रयोग करें।', en: 'Protect birds by choosing plain cotton string over glass-coated thread.' },
    ],
    false
  ),
  makeArticle(
    17,
    'creative-gift-wrapping-ideas',
    'christmas',
    'diy',
    'अख़बार और ब्राउन पेपर से सुंदर गिफ्ट रैपिंग के तरीके',
    'Creative, Zero-Waste Gift Wrapping Ideas',
    'चमकदार प्लास्टिक रैपर छोड़कर ब्राउन पेपर, सुतली और ताज़े पत्तों से क्लासी पैकिंग सीखें।',
    'Wrap gifts stylishly with kraft paper, twine, handwritten tags, and tiny natural sprigs.',
    [
      {
        hHi: 'इको-फ़्रेंडली पैकिंग',
        hEn: 'Minimalist Kraft Style',
        bHi: 'ब्राउन क्राफ़्ट पेपर पर जूट की रस्सी बाँधकर नाम की छोटी पर्ची फँसा दें — देखने में बिल्कुल बुटीक जैसा लगेगा।',
        bEn: 'Plain kraft paper tied with jute twine and topped with a sprig of greenery looks effortlessly timeless and recycles cleanly.',
      },
    ],
    [
      { hi: 'दुपट्टा या सूती रूमाल (Furoshiki style) से भी दोबारा इस्तेमाल होने वाली रैपिंग की जा सकती है।', en: 'Reusable fabric scarves make a gift inside the wrapping.' },
    ],
    false
  ),
  makeArticle(
    18,
    'writing-heartfelt-festival-messages',
    'friendship',
    'guides',
    'फ़ॉरवर्डेड मैसेज से बेहतर व्यक्तिगत बधाई संदेश कैसे लिखें',
    'How to Write Genuine Festival Messages Friends Remember',
    'कॉपी-पेस्ट किए पुराने चुटकुलों की बजाय बस तीन सच्ची लाइनें लिखने का आसान फ़ॉर्मूला।',
    'A simple three-line formula that transforms generic forwarded texts into memorable greetings.',
    [
      {
        hHi: 'तीन-लाइन फ़ॉर्मूला',
        hEn: 'The Three-Line Formula',
        bHi: 'पहली लाइन: नाम के साथ प्यार भरी शुरुआत। दूसरी लाइन: एक साझा याद या धन्यवाद। तीसरी लाइन: एक सच्ची दुआ।',
        bEn: 'Line 1: Greet them warmly by name. Line 2: Mention one shared laugh or thank-you. Line 3: Wish them something personal for the season ahead.',
      },
    ],
    [
      { hi: 'दोस्त का नाम जुड़ते ही संदेश का असर दोगुना हो जाता है।', en: 'Always personalize with their real name before hitting send.' },
    ],
    false
  ),
  makeArticle(
    19,
    'navratri-durga-puja-cultural-guide',
    'other-festivals',
    'traditions',
    'नवरात्रि और दुर्गा पूजा: कला, संगीत और शक्ति का उत्सव',
    'Navratri and Durga Puja: Art, Rhythm, and Heritage',
    'शरद ऋतु में नौ दिनों तक गरबा, डांडिया, पंडाल कला और सामुदायिक एकता का अद्भुत संगम।',
    'A cultural overview celebrating dance, craftsmanship, and the spirit of resilience every autumn.',
    [
      {
        hHi: 'कला और समुदाय',
        hEn: 'Celebrating Craft and Community',
        bHi: 'बंगाल की पंडाल कला और गुजरात का गरबा भारत की विविध सांस्कृतिक प्रतिभा का शानदार उदाहरण हैं।',
        bEn: 'From sculpted clay artistry in Kolkata to energetic Garba circles in Gujarat, these autumn days showcase living heritage.',
      },
    ],
    [
      { hi: 'देर रात कार्यक्रमों में पानी साथ रखें और आरामदायक जूते पहनें।', en: 'Stay hydrated and wear comfortable shoes during dance nights.' },
    ],
    false
  ),
  makeArticle(
    20,
    'year-round-celebration-calendar-planning',
    'new-year',
    'guides',
    'पूरे साल के त्योहारों की स्मार्ट प्लानिंग और बजट टिप्स',
    'Year-Round Festival Planning and Budget Guide',
    'अचानक होने वाले ख़र्च और तनाव से बचने के लिए हर महीने थोड़ी-सी तैयारी कैसे करें।',
    'Plan decorations, travel tickets, and thoughtful gifts ahead of time so every festival stays stress-free.',
    [
      {
        hHi: 'मासिक सेविंग जार',
        hEn: 'Create a Small Festival Fund',
        bHi: 'हर महीने थोड़ी राशि अलग रखने से दिवाली और क्रिसमस जैसे बड़े त्योहारों पर बजट बिगड़ता नहीं है।',
        bEn: 'Setting aside even a modest amount monthly smooths out seasonal gift, sweet, and travel expenses effortlessly.',
      },
      {
        hHi: 'रीयूज़ लिस्ट बनाएँ',
        hEn: 'Keep a Storage Checklist',
        bHi: 'सजावट का सामान पैक करते समय बॉक्स पर लेबल लगा दें ताकि अगले साल तुरंत मिल जाए।',
        bEn: 'Label stored lights and ornaments clearly so decorating next season takes half the time.',
      },
    ],
    [
      { hi: 'पहले से प्लानिंग करने से त्योहार तनाव नहीं, पूरा आनंद बन जाते हैं।', en: 'Early preparation frees up your energy for real celebration.' },
    ],
    true
  ),
];
