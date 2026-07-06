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
  const { name, email, businessType, language } = req.body;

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

  const lang = (language as 'English' | 'Hinglish' | 'Hindi') || 'English';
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
    whatsappBlast = `*विशेष संदेश: ${businessName}* 🪔\n\nनमस्कार! ${businessName} के साथ अपने व्यवसाय को नई ऊँचाइयों पर ले जाएँ। \n\nकेवल आज के लिए: *पाएँ २०% की विशेष छूट*! 🎁\n\n👉 *अभी ऑर्डर करें:* https://wa.me/919999999999?text=Namaste-${businessName}\n\nकूपन कोड *UTSAV20* का उपयोग करें। समय सीमित है! ⏳`;
    bannerCopy = `स्थानीय भाषा में सशक्त विज्ञापन, अब ${businessName} के साथ! 🎨`;
  } else {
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
