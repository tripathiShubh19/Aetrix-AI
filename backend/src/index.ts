import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import Waitlist from './models/Waitlist.js';
import Campaign from './models/Campaign.js';
import adminRouter from './routes/admin.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ── Logger middleware ──────────────────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── Admin routes ───────────────────────────────────────────────────────────────
app.use('/api/admin', adminRouter);

// ── 1. Waitlist Registration ───────────────────────────────────────────────────
app.post('/api/waitlist', async (req, res) => {
  const { name, email, phone, companyName, lookingFor, businessType, language } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required fields.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    // Check for existing email (case-insensitive via lowercase field)
    const existing = await Waitlist.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(200).json({ success: true, data: existing, alreadyRegistered: true });
    }

    const entry = await Waitlist.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone ? phone.trim() : '',
      companyName: companyName ? companyName.trim() : '',
      lookingFor: lookingFor || [],
      businessType: businessType || 'Not Specified',
      language: language || 'English',
    });

    return res.status(201).json({ success: true, data: entry });
  } catch (error: any) {
    // Handle Mongoose duplicate key error
    if (error.code === 11000) {
      return res.status(200).json({ success: true, alreadyRegistered: true });
    }
    console.error('Waitlist signup error:', error);
    return res.status(500).json({ error: 'Internal server error while saving waitlist signup.' });
  }
});

// ── 2. Waitlist Count ──────────────────────────────────────────────────────────
app.get('/api/waitlist/count', async (_req, res) => {
  try {
    const dbCount = await Waitlist.countDocuments();
    const baseline = parseInt(process.env.WAITLIST_BASELINE_COUNT || '12400', 10);
    const totalCount = baseline + dbCount;
    return res.json({ count: totalCount });
  } catch (error) {
    console.error('Waitlist count error:', error);
    return res.status(500).json({ error: 'Internal server error fetching waitlist count.' });
  }
});

// ── 3. Campaign Generation ─────────────────────────────────────────────────────
app.post('/api/campaign/generate', async (req, res) => {
  const { businessName, businessType, description, language } = req.body;

  if (!businessName) {
    return res.status(400).json({ error: 'Business name is required to generate campaigns.' });
  }

  const lang = (language as 'English' | 'Hinglish' | 'Hindi' | 'Bengali' | 'Marathi' | 'Telugu' | 'Tamil' | 'Gujarati' | 'Urdu' | 'Kannada' | 'Odia' | 'Malayalam' | 'Punjabi') || 'English';
  const type = businessType || 'Small Business';
  const desc = description || 'General services';

  console.log(`Generating campaign for "${businessName}" (${type}) in ${lang}`);

  let campaignTitle = '';
  let instagramPost = '';
  let whatsappBlast = '';
  let bannerCopy = '';

  if (lang === 'Hinglish') {
    campaignTitle = `🔥 ${businessName} Dhamaka Campaign`;
    instagramPost = `Ready for something big? 🚀\n\n${businessName} is bringing you the best experience in town! Whether you're a solopreneur or a food lover, humare paas sab ke liye kuch special hai. \n\n✨ Why us?\n👉 Specially curated for your style\n👉 High quality and zero hassle\n\nAbhi order karo aur get flat 20% OFF! Link in bio. 🔗\n\n#${businessName.replace(/\s+/g, '')} #HinglishAIPower #LocalBusiness #DesiVibe #MarketingDhamaka`;
    whatsappBlast = `*Aetrix AI Special: ${businessName}* 🚀\n\nNamaste! Kya aap ready hain apni productivity double karne ke liye? \n\n${businessName} lekar aaya hai exclusive offer just for our WhatsApp family: *Get flat 20% off* on your first order! 🎁\n\n👉 *Order here:* https://wa.me/919999999999?text=Hi-${businessName}\n\nDon't miss out, coupon code *DESI20* expires tonight! ⏳`;
    bannerCopy = `365 din ka content, ab ${businessName} ke liye sorted hai! 🎨`;
  } else if (lang === 'Hindi') {
    campaignTitle = `🪔 ${businessName} उत्सव अभियान`;
    instagramPost = `शुभकामनाएँ! 🎉\n\n${businessName} लाया है आपके लिए एक शानदार और अनोखा अनुभव। आपके रोज़मर्रा के काम को और भी आसान बनाने के लिए हम हमेशा तत्पर हैं।\n\n✨ हमारी विशेषताएँ:\n👉 पूरी तरह से स्थानीय और विश्वसनीय\n👉 उच्च गुणवत्ता और उत्तम सेवा\n\nआज ही संपर्क करें और पाएँ विशेष छूट! बायो में दिए गए लिंक पर क्लिक करें। 🔗\n\n#${businessName.replace(/\s+/g, '')} #स्वदेशीविपणन #स्थानीयव्यवसाय #भारतमार्केटिंग`;
    whatsappBlast = `*বিশেষ বার্তা: ${businessName}* 🪔\n\nনমস্কার! ${businessName} এর সাথে আপনার ব্যবসাকে নতুন উচ্চতায় নিয়ে যান।\n\nকেবল আজকের জন্য: *২০% বিশেষ ছাড় পান*! 🎁\n\n👉 *এখনই অর্ডার করুন:* https://wa.me/919999999999?text=Namaste-${businessName}\n\nকুপন কোড *UTSAV20* ব্যবহার করুন। সময় সীমিত! ⏳`;
    bannerCopy = `স্থানীয় ভাষায় শক্তিশালী বিজ্ঞাপন, এখন ${businessName} এর সাথে! 🎨`;
  } else if (lang === 'Bengali') {
    campaignTitle = `🌸 ${businessName} উৎসব প্রচারণা`;
    instagramPost = `শুভেচ্ছা! 🎉\n\n${businessName} নিয়ে এসেছে আপনার জন্য এক অসাধারণ অভিজ্ঞতা। আপনার দৈনন্দিন জীবনকে আরও সহজ করে তুলতে আমরা সর্বদা প্রস্তুত।\n\n✨ আমাদের বিশেষত্ব:\n👉 সম্পূর্ণ স্থানীয় ও বিশ্বস্ত\n👉 উচ্চমানের পরিষেবা\n\nআজই যোগাযোগ করুন এবং বিশেষ ছাড় পান! বায়োতে লিঙ্ক দেখুন। 🔗\n\n#${businessName.replace(/\s+/g, '')} #বাংলাব্যবসা #স্থানীয়বিপণন #ভারতমার্কেটিং`;
    whatsappBlast = `*${businessName} থেকে বিশেষ বার্তা* 🌸\n\nনমস্কার! ${businessName}-এর সাথে আপনার ব্যবসাকে এগিয়ে নিয়ে যান।\n\nআজকের জন্য বিশেষ: *২০% ছাড়* পান! 🎁\n\n👉 *এখনই অর্ডার:* https://wa.me/919999999999?text=Hello-${businessName}\n\nকোড *BANGLA20* ব্যবহার করুন। আজই শেষ! ⏳`;
    bannerCopy = `${businessName} — বাংলায় আপনার ব্যবসার সেরা সঙ্গী! 🎨`;
  } else if (lang === 'Marathi') {
    campaignTitle = `🌺 ${businessName} उत्सव मोहीम`;
    instagramPost = `शुभेच्छा! 🎉\n\n${businessName} आपल्यासाठी घेऊन आले आहे एक अद्भुत अनुभव। आपल्या दैनंदिन जीवनाला अधिक सोपे करण्यासाठी आम्ही नेहमी तत्पर आहोत।\n\n✨ आमची वैशिष्ट्ये:\n👉 पूर्णपणे स्थानिक आणि विश्वासार्ह\n👉 उच्च गुणवत्ता आणि उत्कृष्ट सेवा\n\nआजच संपर्क करा आणि विशेष सूट मिळवा! बायोमध्ये लिंक पाहा. 🔗\n\n#${businessName.replace(/\s+/g, '')} #मराठीव्यवसाय #स्थानिकविपणन #महाराष्ट्रमार्केटिंग`;
    whatsappBlast = `*${businessName} कडून खास संदेश* 🌺\n\nनमस्कार! ${businessName}-सोबत आपला व्यवसाय नव्या उंचीवर न्या.\n\nआजच: *२०% विशेष सूट* मिळवा! 🎁\n\n👉 *आत्ताच ऑर्डर करा:* https://wa.me/919999999999?text=Namaskar-${businessName}\n\nकोड *MARATHI20* वापरा. मर्यादित वेळ! ⏳`;
    bannerCopy = `${businessName} — मराठीत तुमच्या व्यवसायाचा सर्वोत्तम साथीदार! 🎨`;
  } else if (lang === 'Telugu') {
    campaignTitle = `🌼 ${businessName} ఉత్సవ ప్రచారం`;
    instagramPost = `శుభాకాంక్షలు! 🎉\n\n${businessName} మీకోసం తీసుకొచ్చింది ఒక అద్భుతమైన అనుభవం. మీ రోజువారీ జీవితాన్ని మరింత సులభంగా చేయడానికి మేము సదా సిద్ధంగా ఉన్నాము.\n\n✨ మా ప్రత్యేకతలు:\n👉 పూర్తిగా స్థానిక మరియు నమ్మకమైన\n👉 అత్యుత్తమ నాణ్యత మరియు సేవ\n\nఈరోజే సంప్రదించండి మరియు ప్రత్యేక తగ్గింపు పొందండి! బయో లో లింక్ చూడండి. 🔗\n\n#${businessName.replace(/\s+/g, '')} #తెలుగువ్యాపారం #స్థానికమార్కెటింగ్`;
    whatsappBlast = `*${businessName} నుండి ప్రత్యేక సందేశం* 🌼\n\nనమస్కారం! ${businessName}తో మీ వ్యాపారాన్ని కొత్త శిఖరాలకు తీసుకెళ్ళండి.\n\nఈరోజు: *20% ప్రత్యేక తగ్గింపు* పొందండి! 🎁\n\n👉 *ఇప్పుడే ఆర్డర్:* https://wa.me/919999999999?text=Namaskaram-${businessName}\n\nకోడ్ *TELUGU20* వాడండి. సమయం పరిమితం! ⏳`;
    bannerCopy = `${businessName} — తెలుగులో మీ వ్యాపారానికి అత్యుత్తమ సహాయకుడు! 🎨`;
  } else if (lang === 'Tamil') {
    campaignTitle = `🌷 ${businessName} திருவிழா பிரசாரம்`;
    instagramPost = `வணக்கம்! 🎉\n\n${businessName} உங்களுக்காக கொண்டு வந்துள்ளது ஒரு அற்புதமான அனுபவம். உங்கள் அன்றாட வாழ்க்கையை மேலும் எளிதாக்க நாங்கள் எப்போதும் தயாராக இருக்கிறோம்.\n\n✨ எங்கள் சிறப்பம்சங்கள்:\n👉 முழுமையாக உள்ளூர் மற்றும் நம்பகமான\n👉 உயர்தர சேவை\n\nஇன்றே தொடர்பு கொள்ளுங்கள் மற்றும் சிறப்பு தள்ளுபடி பெறுங்கள்! பயோவில் இணைப்பை பாருங்கள். 🔗\n\n#${businessName.replace(/\s+/g, '')} #தமிழ்வணிகம் #உள்ளூர்சந்தைப்படுத்தல்`;
    whatsappBlast = `*${businessName} இலிருந்து சிறப்பு செய்தி* 🌷\n\nவணக்கம்! ${businessName}உடன் உங்கள் வணிகத்தை புதிய உயரங்களுக்கு கொண்டு செல்லுங்கள்.\n\nஇன்று மட்டும்: *20% சிறப்பு தள்ளுபடி*! 🎁\n\n👉 *இப்போதே ஆர்டர்:* https://wa.me/919999999999?text=Vanakkam-${businessName}\n\nகோட் *TAMIL20* பயன்படுத்துங்கள். நேரம் குறைவு! ⏳`;
    bannerCopy = `${businessName} — தமிழில் உங்கள் வணிகத்தின் சிறந்த தோழன்! 🎨`;
  } else if (lang === 'Gujarati') {
    campaignTitle = `🌻 ${businessName} ઉત્સવ ઝુંબેશ`;
    instagramPost = `શુભેચ્છા! 🎉\n\n${businessName} આપ માટે લઈ આવ્યું છે એક અદ્ભુત અનુભવ. આપના રોજિંદા જીવનને વધુ સહેલું બનાવવા માટે અમે સદૈવ તૈયાર છીએ.\n\n✨ અમારી વિશેષતા:\n👉 સંપૂર્ણ સ્થાનિક અને વિશ્વાસપાત્ર\n👉 ઉચ્ચ ગુણવત્તા અને ઉત્તમ સેવા\n\nઆજે જ સંપર્ક કરો અને ખાસ છૂટ મેળવો! બાયોમાં લિંક જુઓ. 🔗\n\n#${businessName.replace(/\s+/g, '')} #ગુજરાતીવ્યવસાય #સ્થાનિકકળ`;
    whatsappBlast = `*${businessName} તરફથી ખાસ સંદેશ* 🌻\n\nનમસ્કાર! ${businessName} સાથે આપના વ્યવસાયને નવી ઊંચાઈ પર લઈ જાઓ.\n\nઆજ માટે: *૨૦% ખાસ છૂટ* મેળવો! 🎁\n\n👉 *અત્યારે ઓર્ડર:* https://wa.me/919999999999?text=Namaskar-${businessName}\n\nકોડ *GUJJU20* વાપરો. સમય મર્યાદિત! ⏳`;
    bannerCopy = `${businessName} — ગુજરાતીમાં આપના વ્યવસાયનો સૌથી સારો સાથી! 🎨`;
  } else if (lang === 'Urdu') {
    campaignTitle = `🌙 ${businessName} تہوار مہم`;
    instagramPost = `السلام علیکم! 🎉\n\n${businessName} آپ کے لیے لایا ہے ایک شاندار تجربہ۔ آپ کی روزمرہ زندگی کو آسان بنانے کے لیے ہم ہمیشہ تیار ہیں۔\n\n✨ ہماری خصوصیات:\n👉 مکمل مقامی اور قابل اعتماد\n👉 اعلی معیار اور بہترین خدمت\n\nآج ہی رابطہ کریں اور خصوصی چھوٹ حاصل کریں! بائیو میں لنک دیکھیں۔ 🔗\n\n#${businessName.replace(/\s+/g, '')} #اردوکاروبار #مقامیمارکیٹنگ`;
    whatsappBlast = `*${businessName} کی جانب سے خصوصی پیغام* 🌙\n\nآداب! ${businessName} کے ساتھ اپنے کاروبار کو نئی بلندیوں پر لے جائیں۔\n\nصرف آج: *20% خصوصی چھوٹ* حاصل کریں! 🎁\n\n👉 *ابھی آرڈر:* https://wa.me/919999999999?text=Adaab-${businessName}\n\nکوڈ *URDU20* استعمال کریں۔ وقت محدود ہے! ⏳`;
    bannerCopy = `${businessName} — اردو میں آپ کے کاروبار کا بہترین ساتھی! 🎨`;
  } else if (lang === 'Kannada') {
    campaignTitle = `🌿 ${businessName} ಉತ್ಸವ ಪ್ರಚಾರ`;
    instagramPost = `ನಮಸ್ಕಾರ! 🎉\n\n${businessName} ನಿಮಗಾಗಿ ತಂದಿದೆ ಒಂದು ಅದ್ಭುತ ಅನುಭವ. ನಿಮ್ಮ ದೈನಂದಿನ ಜೀವನವನ್ನು ಇನ್ನಷ್ಟು ಸುಲಭವಾಗಿಸಲು ನಾವು ಸದಾ ಸಿದ್ಧ.\n\n✨ ನಮ್ಮ ವಿಶೇಷತೆಗಳು:\n👉 ಸಂಪೂರ್ಣ ಸ್ಥಳೀಯ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ\n👉 ಉತ್ತಮ ಗುಣಮಟ್ಟ ಮತ್ತು ಸೇವೆ\n\nಇಂದೇ ಸಂಪರ್ಕಿಸಿ ಮತ್ತು ವಿಶೇಷ ರಿಯಾಯಿತಿ ಪಡೆಯಿರಿ! ಬಯೋದಲ್ಲಿ ಲಿಂಕ್ ನೋಡಿ. 🔗\n\n#${businessName.replace(/\s+/g, '')} #ಕನ್ನಡವ್ಯಾಪಾರ #ಸ್ಥಳೀಯಮಾರ್ಕೆಟಿಂಗ್`;
    whatsappBlast = `*${businessName} ನಿಂದ ವಿಶೇಷ ಸಂದೇಶ* 🌿\n\nನಮಸ್ಕಾರ! ${businessName}ನೊಂದಿಗೆ ನಿಮ್ಮ ವ್ಯಾಪಾರವನ್ನು ಹೊಸ ಎತ್ತರಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಿ.\n\nಇಂದು: *20% ವಿಶೇಷ ರಿಯಾಯಿತಿ* ಪಡೆಯಿರಿ! 🎁\n\n👉 *ಈಗಲೇ ಆರ್ಡರ್:* https://wa.me/919999999999?text=Namaskara-${businessName}\n\nಕೋಡ್ *KANNADA20* ಬಳಸಿ. ಸಮಯ ಸೀಮಿತ! ⏳`;
    bannerCopy = `${businessName} — ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಅತ್ಯುತ್ತಮ ಸಂಗಾತಿ! 🎨`;
  } else if (lang === 'Odia') {
    campaignTitle = `🌸 ${businessName} ଉତ୍ସବ ପ୍ରଚାର`;
    instagramPost = `ନମସ୍କାର! 🎉\n\n${businessName} ଆପଣଙ୍କ ପାଇଁ ନେଇ ଆସିଛି ଏକ ଅଦ୍ଭୁତ ଅଭିଜ୍ଞତା। ଆପଣଙ୍କ ଦୈନନ୍ଦିନ ଜୀବନକୁ ଆହୁରି ସହଜ କରିବା ପାଇଁ ଆମେ ସର୍ବଦା ପ୍ରସ୍ତୁତ।\n\n✨ ଆମର ବିଶେଷତ୍ୱ:\n👉 ସମ୍ପୂର୍ଣ ସ୍ଥାନୀୟ ଏବଂ ବିଶ୍ୱସ୍ତ\n👉 ଉଚ୍ଚ ଗୁଣ ଏବଂ ଉତ୍ତମ ସେବା\n\nଆଜି ଯୋଗାଯୋଗ କରନ୍ତୁ! 🔗\n\n#${businessName.replace(/\s+/g, '')} #ଓଡ଼ିଆବ୍ୟବସାୟ #ସ୍ଥାନୀୟମାର୍କେଟିଂ`;
    whatsappBlast = `*${businessName} ଠାରୁ ବିଶେଷ ବାର୍ତ୍ତା* 🌸\n\nନମସ୍କାର! ${businessName} ସହ ଆପଣଙ୍କ ବ୍ୟବସାୟ ନୂଆ ଉଚ୍ଚତାରେ ନ୍ୟା।\n\nଆଜି: *20% ବିଶେଷ ଛାଡ଼* ପାଆନ୍ତୁ! 🎁\n\nକୋଡ: *ODIA20* ⏳`;
    bannerCopy = `${businessName} — ଓଡ଼ିଆରେ ଆପଣଙ୍କ ବ୍ୟବସାୟର ସର୍ବୋତ୍ତମ ସାଥୀ! 🎨`;
  } else if (lang === 'Malayalam') {
    campaignTitle = `🌴 ${businessName} ഉത്സവ പ്രചാരണം`;
    instagramPost = `നമസ്കാരം! 🎉\n\n${businessName} നിങ്ങൾക്കായി കൊണ്ടുവന്നിരിക്കുന്നു ഒരു അദ്ഭുതകരമായ അനുഭവം. നിങ്ങളുടെ ദൈനംദിന ജീവിതം കൂടുതൽ എളുപ്പമാക്കാൻ ഞങ്ങൾ എപ്പോഴും തയ്യാർ.\n\n✨ ഞങ്ങളുടെ പ്രത്യേകതകൾ:\n👉 പൂർണ്ണ ഭൗദ്ദേശിക, വിശ്വസ്ത\n👉 ഉയർന്ന ഗുണനിലവാരം\n\nഇന്നുതന്നെ ബന്ധപ്പെടൂ! 🔗\n\n#${businessName.replace(/\s+/g, '')} #മലയാളംബിസിനസ്സ് #പ്രാദേശികമാർക്കറ്റിംഗ്`;
    whatsappBlast = `*${businessName} ൽ നിന്ന് പ്രത്യേക സന്ദേശം* 🌴\n\nനമസ്കാരം! ${businessName}-ൽ നിന്ന് പ്രത്യേക ഓഫർ.\n\nഇന്ന്: *20% ഡിസ്കൗണ്ട്*! 🎁\n\nകോഡ്: *KERALA20* ⏳`;
    bannerCopy = `${businessName} — മലയാളത്തിൽ നിങ്ങളുടെ ബിസിനസ്സിന്റെ ഏറ്റവും നല്ല കൂട്ടാളി! 🎨`;
  } else if (lang === 'Punjabi') {
    campaignTitle = `🎪 ${businessName} ਉਤਸਵ ਮੁਹਿੰਮ`;
    instagramPost = `ਸਤ ਸ੍ਰੀ ਅਕਾਲ! 🎉\n\n${businessName} ਤੁਹਾਡੇ ਲਈ ਲੈ ਕੇ ਆਇਆ ਹੈ ਇੱਕ ਕਮਾਲ ਦਾ ਤਜ਼ਰਬਾ। ਤੁਹਾਡੀ ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ ਨੂੰ ਹੋਰ ਸੌਖਾ ਬਣਾਉਣ ਲਈ ਅਸੀਂ ਹਮੇਸ਼ਾ ਤਿਆਰ ਹਾਂ।\n\n✨ ਸਾਡੀਆਂ ਖਾਸੀਅਤਾਂ:\n👉 ਪੂਰੀ ਤਰ੍ਹਾਂ ਸਥਾਨਕ ਅਤੇ ਭਰੋਸੇਮੰਦ\n👉 ਉੱਚ ਗੁਣਵੱਤਾ ਅਤੇ ਸ਼ਾਨਦਾਰ ਸੇਵਾ\n\nਅੱਜ ਹੀ ਸੰਪਰਕ ਕਰੋ! 🔗\n\n#${businessName.replace(/\s+/g, '')} #ਪੰਜਾਬੀਕਾਰੋਬਾਰ #ਸਥਾਨਕਮਾਰਕੀਟਿੰਗ`;
    whatsappBlast = `*${businessName} ਵੱਲੋਂ ਖਾਸ ਸੁਨੇਹਾ* 🎪\n\nਸਤ ਸ੍ਰੀ ਅਕਾਲ! ${businessName} ਨਾਲ ਆਪਣੇ ਕਾਰੋਬਾਰ ਨੂੰ ਨਵੀਆਂ ਉਚਾਈਆਂ ਤੇ ਲੈ ਜਾਓ।\n\nਅੱਜ: *20% ਖਾਸ ਛੋਟ*! 🎁\n\nਕੋਡ: *PUNJAB20* ⏳`;
    bannerCopy = `${businessName} — ਪੰਜਾਬੀ ਵਿੱਚ ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਾਥੀ! 🎨`;
  } else {
    // Default: English
    campaignTitle = `🚀 The ${businessName} Launch Catalyst`;
    instagramPost = `Transforming the way you experience ${type}! 🌟\n\nAt ${businessName}, we're committed to delivering premium quality tailored to your needs. ${desc ? `"${desc}"` : 'Experience top-tier business solutions built for speed and reliability.'}\n\n✨ Why choose us?\n✅ Tailored specifically for ${type}s\n✅ Localized support & fast turnaround\n✅ Trusted by 12,000+ businesses\n\nClick the link in our bio to book your free consultation today! 🔗\n\n#${businessName.replace(/\s+/g, '')} #BusinessGrowth #MarketingSuccess #AetrixAI #ScaleUp`;
    whatsappBlast = `*Exclusive from ${businessName}* 🚀\n\nHi there! Ready to scale your ${type} marketing to the next level?\n\nGet *flat 20% off* on our campaign bundles today using code *GROW20*. \n\n👉 *Get Started:* https://${businessName.toLowerCase().replace(/\s+/g, '')}.in/offer\n\nReply to this message for any queries!`;
    bannerCopy = `Full 365-day marketing plan for ${businessName} generated instantly. 🎨`;
  }


  // Simulate generation delay for authentic UX
  await new Promise((resolve) => setTimeout(resolve, 1200));

  try {
    // Persist the generated campaign to MongoDB for analytics
    const campaign = await Campaign.create({
      businessName,
      businessType: type,
      description: desc,
      language: lang,
      campaignTitle,
      instagramPost,
      whatsappBlast,
      bannerCopy,
    });

    return res.json({
      success: true,
      campaignId: campaign._id,
      campaignTitle,
      instagramPost,
      whatsappBlast,
      bannerCopy,
      businessName,
      language: lang,
      businessType: type,
      description: desc,
    });
  } catch (error) {
    console.error('Campaign save error:', error);
    // Still return the generated campaign even if save fails
    return res.json({
      success: true,
      campaignTitle,
      instagramPost,
      whatsappBlast,
      bannerCopy,
      businessName,
      language: lang,
      businessType: type,
      description: desc,
    });
  }
});

// ── Start Server ───────────────────────────────────────────────────────────────
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Backend server is running on http://localhost:${PORT}`);
  });
}

startServer();
