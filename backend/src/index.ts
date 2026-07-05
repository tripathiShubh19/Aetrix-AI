import express from 'express';
import cors from 'cors';
import { addWaitlistEntry, getWaitlistCount } from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// 1. Waitlist Registration API
app.post('/api/waitlist', (req, res) => {
  const { name, email, businessType, language } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required fields.' });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    const entry = addWaitlistEntry({
      name,
      email,
      businessType: businessType || 'Not Specified',
      language: language || 'English'
    });
    return res.status(201).json({ success: true, data: entry });
  } catch (error) {
    console.error('Waitlist signup error:', error);
    return res.status(500).json({ error: 'Internal server error while saving waitlist signup.' });
  }
});

// 2. Waitlist Count API
app.get('/api/waitlist/count', (req, res) => {
  try {
    const dbCount = getWaitlistCount();
    // Baseline waitlist count is 12,400 as displayed on the landing page
    const totalCount = 12400 + dbCount;
    return res.json({ count: totalCount });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error fetching waitlist count.' });
  }
});

// 3. Campaign Generation API
app.post('/api/campaign/generate', (req, res) => {
  const { businessName, businessType, description, language } = req.body;

  if (!businessName) {
    return res.status(400).json({ error: 'Business name is required to generate campaigns.' });
  }

  const lang = language || 'English';
  const type = businessType || 'Small Business';
  const desc = description || 'General services';

  console.log(`Generating campaign for "${businessName}" (${type}) in ${lang}`);

  // Formulate dynamic campaign content based on the selected language and user input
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
    whatsappBlast = `*विशेष संदेश: ${businessName}* 🪔\n\nनमस्कार! ${businessName} के साथ अपने व्यवसाय को नई ऊँचाइयों पर ले जाएँ। \n\nकेवल आज के लिए: *पाएँ २०% की विशेष छूट*! 🎁\n\n👉 *अभी ऑर्डर करें:* https://wa.me/919999999999?text=Namaste-${businessName}\n\nकूपन कोड *UTSAV20* का उपयोग करें। समय सीमित है! ⏳`;
    bannerCopy = `स्थानीय भाषा में सशक्त विज्ञापन, अब ${businessName} के साथ! 🎨`;
  } else {
    // English
    campaignTitle = `🚀 The ${businessName} Launch Catalyst`;
    instagramPost = `Transforming the way you experience ${type}! 🌟\n\nAt ${businessName}, we're committed to delivering premium quality tailored to your needs. ${desc ? `"${desc}"` : 'Experience top-tier business solutions built for speed and reliability.'}\n\n✨ Why choose us?\n✅ Tailored specifically for ${type}s\n✅ Localized support & fast turnaround\n✅ Trusted by 12,000+ businesses\n\nClick the link in our bio to book your free consultation today! 🔗\n\n#${businessName.replace(/\s+/g, '')} #BusinessGrowth #MarketingSuccess #AetrixAI #ScaleUp`;
    whatsappBlast = `*Exclusive from ${businessName}* 🚀\n\nHi there! Ready to scale your ${type} marketing to the next level?\n\nGet *flat 20% off* on our campaign bundles today using code *GROW20*. \n\n👉 *Get Started:* https://${businessName.toLowerCase().replace(/\s+/g, '')}.in/offer\n\nReply to this message for any queries!`;
    bannerCopy = `Full 365-day marketing plan for ${businessName} generated instantly. 🎨`;
  }

  // Simulate a minor API delay for authentic "generating" feel on the frontend
  setTimeout(() => {
    return res.json({
      success: true,
      campaignTitle,
      instagramPost,
      whatsappBlast,
      bannerCopy,
      businessName,
      language: lang,
      businessType: type,
      description: desc
    });
  }, 1200);
});

// Start Server
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
