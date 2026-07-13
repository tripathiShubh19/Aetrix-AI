import { useState, useEffect } from "react";
import { ArrowRight, Languages, MessageCircle, Brain, Star, CheckCircle2, Menu, X, Calendar, Share2, Shield, User, Rocket, Store, Briefcase, Layers, Laptop, Award, Utensils } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { Label } from "./components/ui/label";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { Toaster, toast } from "sonner";

type Lang = "English" | "Hinglish" | "Hindi" | "Bengali" | "Marathi" | "Telugu" | "Tamil" | "Gujarati" | "Urdu" | "Kannada" | "Odia" | "Malayalam" | "Punjabi";

const DEMO_CONTENT: Record<Lang, { msg1: string; msg2: string; banner: string; items: string[] }> = {
  English: { msg1: "🎉 Special offer! Flat 30% off on all items today only.", msg2: "Wow! Send me the link 🔗", banner: "365-day marketing plan, ready instantly! 🚀", items: ["🚀 Launch Campaign", "📱 Instagram Post", "💬 WhatsApp Blast", "🎨 Creative Banner"] },
  Hinglish: { msg1: "🎉 Diwali Special! Flat 30% off on all combos today only.", msg2: "Wow! Share the address 📍", banner: "365 din ka content ready ho gaya! 🚀", items: ["🪔 Diwali Campaign", "📱 Instagram Post", "💬 WhatsApp Blast", "🎨 Creative Banner"] },
  Hindi: { msg1: "🎉 दिवाली स्पेशल! आज सभी आइटम पर 30% की छूट पाएं।", msg2: "वाह! लिंक भेजें 🔗", banner: "365 दिन का कंटेंट, अभी तैयार! 🚀", items: ["🪔 दिवाली अभियान", "📱 इंस्टाग्राम पोस्ट", "💬 व्हाट्सएप ब्लास्ट", "🎨 क्रिएटिव बैनर"] },
  Bengali: { msg1: "🎉 পুজো স্পেশাল! আজ সব আইটেমে ৩০% ছাড়।", msg2: "দারুণ! লিংকটা দিন 🔗", banner: "৩৬৫ দিনের কন্টেন্ট, এখনই প্রস্তুত! 🚀", items: ["🌸 পুজো ক্যাম্পেইন", "📱 ইনস্টাগ্রাম পোস্ট", "💬 হোয়াটসঅ্যাপ ব্লাস্ট", "🎨 ক্রিয়েটিভ ব্যানার"] },
  Marathi: { msg1: "🎉 गणेशोत्सव स्पेशल! आज सर्व वस्तूंवर ३०% सूट.", msg2: "अरे वा! लिंक द्या 🔗", banner: "३६५ दिवसांचा कंटेंट, आत्ताच तयार! 🚀", items: ["🌺 गणेशोत्सव मोहीम", "📱 इन्स्टाग्राम पोस्ट", "💬 व्हाट्सअॅप ब्लास्ट", "🎨 क्रिएटिव बॅनर"] },
  Telugu: { msg1: "🎉 ఉగాది స్పెషల్! ఈరోజు అన్ని వస్తువులపై 30% తగ్గింపు.", msg2: "అద్భుతం! లింక్ పంపండి 🔗", banner: "365 రోజుల కంటెంట్, ఇప్పుడే రెడీ! 🚀", items: ["🌼 ఉగాది ప్రచారం", "📱 ఇన్‌స్టాగ్రామ్ పోస్ట్", "💬 వాట్సాప్ బ్లాస్ట్", "🎨 క్రియేటివ్ బ్యానర్"] },
  Tamil: { msg1: "🎉 பொங்கல் ஸ்பெஷல்! இன்று அனைத்திலும் 30% தள்ளுபடி.", msg2: "அருமை! லிங்க் அனுப்புங்கள் 🔗", banner: "365 நாள் கன்டென்ட், இப்போதே ரெடி! 🚀", items: ["🌷 பொங்கல் பிரசாரம்", "📱 இன்ஸ்டாகிராம் பதிவு", "💬 வாட்ஸ்அப் ப்ளாஸ்ட்", "🎨 கிரியேட்டிவ் பேனர்"] },
  Gujarati: { msg1: "🎉 નવરાત્રી સ્પેશ્યલ! આજે બધા આઇટમ પર ૩૦% છૂટ.", msg2: "વાહ! લિંક મોકલો 🔗", banner: "૩૬૫ દિવસનો કોન્ટેન્ટ, અત્યારે તૈયાર! 🚀", items: ["🌻 નવરાત્રી ઝુંબેશ", "📱 ઇન્સ્ટાગ્રામ પોસ્ટ", "💬 વ્હોટ્સએપ બ્લાસ્ટ", "🎨 ક્રિએટિવ બૅનર"] },
  Urdu: { msg1: "🎉 عید اسپیشل! آج تمام اشیاء پر 30% چھوٹ.", msg2: "واہ! لنک بھیجیں 🔗", banner: "365 دن کا کنٹینٹ، ابھی تیار! 🚀", items: ["🌙 عید مہم", "📱 انسٹاگرام پوسٹ", "💬 واٹس ایپ بلاسٹ", "🎨 کریٹیو بینر"] },
  Kannada: { msg1: "🎉 ಯುಗಾದಿ ಸ್ಪೆಷಲ್! ಇಂದು ಎಲ್ಲಾ ವಸ್ತುಗಳ ಮೇಲೆ 30% ರಿಯಾಯಿತಿ.", msg2: "ಅದ್ಭುತ! ಲಿಂಕ್ ಕಳುಹಿಸಿ 🔗", banner: "365 ದಿನಗಳ ಕಂಟೆಂಟ್, ಈಗಲೇ ರೆಡಿ! 🚀", items: ["🌿 ಯುಗಾದಿ ಪ್ರಚಾರ", "📱 ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ಪೋಸ್ಟ್", "💬 ವಾಟ್ಸ್ಯಾಪ್ ಬ್ಲಾಸ್ಟ್", "🎨 ಕ್ರಿಯೇಟಿವ್ ಬ್ಯಾನರ್"] },
  Odia: { msg1: "🎉 ଦୁର୍ଗାପୂଜା ସ୍ପେଶ୍ୟାଲ! ଆଜି ସବୁ ଜିନିଷ ଉପରେ ୩୦% ଛାଡ଼.", msg2: "ଅଦ୍ଭୁତ! ଲିଙ୍କ ପଠାନ୍ତୁ 🔗", banner: "୩୬୫ ଦିନର କଣ୍ଟେଣ୍ଟ, ଏବେ ପ୍ରସ୍ତୁତ! 🚀", items: ["🌸 ପୂଜା ପ୍ରଚାର", "📱 ଇନ୍ସ୍ଟାଗ୍ରାମ ପୋଷ୍ଟ", "💬 ହ୍ୱାଟ୍ସଆପ ବ୍ଲାସ୍ଟ", "🎨 ବ୍ୟାନର"] },
  Malayalam: { msg1: "🎉 ഓണം സ്പെഷ്യൽ! ഇന്ന് എല്ലാ ഇനങ്ങളിലും 30% കിഴിവ്.", msg2: "അടിപൊളി! ലിങ്ക് അയക്കൂ 🔗", banner: "365 ദിവസത്തെ കണ്ടൻ്റ്, ഇപ്പോൾ തയ്യാർ! 🚀", items: ["🌴 ഓണം പ്രചാരണം", "📱 ഇൻസ്റ്റഗ്രാം പോസ്റ്റ്", "💬 വാട്ട്സ്ആപ്പ് ബ്ലാസ്റ്റ്", "🎨 ക്രിയേറ്റീവ് ബാനർ"] },
  Punjabi: { msg1: "🎉 ਵਿਸਾਖੀ ਸਪੈਸ਼ਲ! ਅੱਜ ਸਾਰੀਆਂ ਚੀਜ਼ਾਂ 'ਤੇ 30% ਛੋਟ.", msg2: "ਵਾਹ! ਲਿੰਕ ਭੇਜੋ 🔗", banner: "365 ਦਿਨਾਂ ਦਾ ਕੰਟੈਂਟ, ਹੁਣੇ ਤਿਆਰ! 🚀", items: ["🎪 ਵਿਸਾਖੀ ਮੁਹਿੰਮ", "📱 ਇੰਸਟਾਗ੍ਰਾਮ ਪੋਸਟ", "💬 ਵਹਾਟਸਐਪ ਬਲਾਸਟ", "🎨 ਕ੍ਰਿਏਟਿਵ ਬੈਨਰ"] },
};

const TESTIMONIALS = [
  {
    name: "Rohan Sharma",
    handle: "@rohan_india",
    text: "I am unable to open a platform where everything is so simple to use. I was able to create a whole month of WhatsApp campaigns for my restaurant in just 2 minutes.",
  },
  {
    name: "Priya Kapoor",
    handle: "@priyak_founder",
    text: "Your platform makes creating Hinglish content so natural. Our customers actually engage with posts — something no other tool could achieve for Tier 2 cities.",
  },
  {
    name: "Aditya Mehta",
    handle: "@aditya_ceo",
    text: "AIBharat has replaced our entire 3-person content team. The smart memory knows our brand voice so well, it feels like a real team member who never forgets.",
  },
  {
    name: "Karan Malhotra",
    handle: "@karan_founder",
    text: "Creating regional festival campaigns used to take us a week. Now we just select our language and generate custom-branded assets for our retail store instantly.",
  },
];

const AUDIENCE_CARDS = [
  { title: "Solopreneurs", desc: "One-person armies automating daily marketing campaigns.", icon: User, color: "#3B82F6" },
  { title: "Startup Founders", desc: "Deploying high-converting, omnichannel growth plans.", icon: Rocket, color: "#60A5FA" },
  { title: "Small Business Owners", desc: "Scaling local store acquisition without high agency costs.", icon: Store, color: "#4ADE80" },
  { title: "Serviced Businesses", desc: "Generating client pipelines with automated outreach.", icon: Briefcase, color: "#22C55E" },
  { title: "Marketing Agencies", desc: "Drafting multiline content copy for accounts in seconds.", icon: Layers, color: "#A78BFA" },
  { title: "Freelancers", desc: "Maintaining consistent social presences while handling execution.", icon: Laptop, color: "#818CF8" },
  { title: "Coaches & Creators", desc: "Building personal brands and distributing programs.", icon: Award, color: "#F472B6" },
  { title: "Restaurants", desc: "Running seasonal menus and discount blasts automatically.", icon: Utensils, color: "#FB923C" },
];

export default function App() {
  const [lang, setLang] = useState<Lang>("English");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Waitlist form states
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistName, setWaitlistName] = useState("");
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistPhone, setWaitlistPhone] = useState("");
  const [waitlistCompany, setWaitlistCompany] = useState("");
  const [waitlistLookingFor, setWaitlistLookingFor] = useState<string[]>([]);
  const [waitlistBizType, setWaitlistBizType] = useState("Restaurant");
  const [waitlistLang, setWaitlistLang] = useState("Hinglish");
  const [submittingWaitlist, setSubmittingWaitlist] = useState(false);
  const [totalWaitlistCount, setTotalWaitlistCount] = useState(12400);

  // Campaign builder states
  const [campaignBizName, setCampaignBizName] = useState("");
  const [campaignBizType, setCampaignBizType] = useState("Restaurant");
  const [campaignDesc, setCampaignDesc] = useState("");
  const [campaignLang, setCampaignLang] = useState<Lang>("Hinglish");
  const [generatingCampaign, setGeneratingCampaign] = useState(false);
  const [generatedCampaign, setGeneratedCampaign] = useState<{
    campaignTitle: string;
    instagramPost: string;
    whatsappBlast: string;
    bannerCopy: string;
    businessName: string;
    language: string;
  } | null>(null);

  // Fetch count on mount
  useEffect(() => {
    fetch("/api/waitlist/count")
      .then((res) => res.json())
      .then((data) => {
        if (data.count) {
          setTotalWaitlistCount(data.count);
        }
      })
      .catch((err) => console.error("Error fetching waitlist count:", err));
  }, []);

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle Waitlist Submit
  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingWaitlist(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: waitlistName,
          email: waitlistEmail,
          phone: waitlistPhone,
          companyName: waitlistCompany,
          lookingFor: waitlistLookingFor,
          businessType: waitlistBizType,
          language: waitlistLang
        })
      });
      
      let data: any = {};
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        try {
          data = await res.json();
        } catch (e) {
          console.error("Error parsing JSON:", e);
        }
      }

      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}. Please make sure the backend server is running.`);
      }

      toast.success(`Welcome aboard, ${waitlistName}! Check your email soon.`);
      
      // Refresh count
      try {
        const countRes = await fetch("/api/waitlist/count");
        if (countRes.ok) {
          const countContentType = countRes.headers.get("content-type");
          if (countContentType && countContentType.includes("application/json")) {
            const countData = await countRes.json();
            if (countData.count) {
              setTotalWaitlistCount(countData.count);
            }
          }
        }
      } catch (countErr) {
        console.error("Error updating waitlist count:", countErr);
      }

      // Reset form & close
      setWaitlistName("");
      setWaitlistEmail("");
      setWaitlistPhone("");
      setWaitlistCompany("");
      setWaitlistLookingFor([]);
      setWaitlistOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to submit. Please check if the server is running.");
    } finally {
      setSubmittingWaitlist(false);
    }
  };

  // Handle Campaign Generate
  const handleGenerateCampaign = async () => {
    if (!campaignBizName.trim()) {
      toast.error("Please enter a business name.");
      return;
    }
    setGeneratingCampaign(true);
    try {
      const res = await fetch("/api/campaign/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: campaignBizName,
          businessType: campaignBizType,
          description: campaignDesc,
          language: campaignLang
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Generation failed.");
      }
      setGeneratedCampaign(data);
      toast.success("Marketing Campaign Blueprint generated!");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate campaign.");
    } finally {
      setGeneratingCampaign(false);
    }
  };

  const openWaitlist = () => {
    setMobileMenuOpen(false);
    setWaitlistOpen(true);
  };

  return (
    <div className="aetrix-page">
      {/* ── ambient glows ── */}
      <div className="ambient-wrap">
        <div className="ambient-glow-1" />
        <div className="ambient-glow-2" />
      </div>

      {/* ════════════════════════
           NAVBAR
      ════════════════════════ */}
      <nav className="navbar">
        <div className="navbar__inner">
          {/* Logo */}
          <div className="navbar__logo">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <polygon
                points="15,2 26,8.5 26,21.5 15,28 4,21.5 4,8.5"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="1.5"
              />
              <polygon
                points="15,7 21,10.5 21,17.5 15,21 9,17.5 9,10.5"
                fill="rgba(59,130,246,0.15)"
                stroke="#3B82F6"
                strokeWidth="1"
                strokeOpacity="0.5"
              />
              <circle cx="15" cy="14" r="2.5" fill="#3B82F6" />
            </svg>
            <span className="navbar__logo-text">Aetrix</span>
          </div>

          {/* In your own language pill */}
          <div className="navbar__lang-pill">
            <span className="navbar__lang-pill-icon">🌐</span>
            <span className="navbar__lang-pill-text">In your own language</span>
          </div>

          {/* Desktop CTA */}
          <div className="navbar__cta-desktop">
            <button className="btn-primary btn-primary--md" onClick={openWaitlist}>
              Join the waitlist <ArrowRight size={14} />
            </button>
          </div>

          {/* Hamburger */}
          <button
            className={`navbar__hamburger ${mobileMenuOpen ? "navbar__hamburger--open" : ""}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className="navbar__hamburger-bar" />
            <span className="navbar__hamburger-bar" />
            <span className="navbar__hamburger-bar" />
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`navbar__mobile-menu ${mobileMenuOpen ? "navbar__mobile-menu--open" : ""}`}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 999, padding: "10px 20px", alignSelf: "flex-start" }}>
            <span style={{ fontSize: 16 }}>🌐</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#94A3B8" }}>In your own language</span>
          </div>
        </div>
      </nav>

      {/* ════════════════════════
           HERO
      ════════════════════════ */}
      <section className="hero container">
        <div className="hero__grid">
          {/* LEFT */}
          <div className="hero__left">
            <span className="hero__badge">AIBharat Business Engine</span>

            <h1 className="hero__title">
              Never Worry About What to Post. Generate a{" "}
              <span className="hero__title-gradient">Full Year</span>{" "}
              of Local Content in Seconds.
            </h1>

            <p className="hero__subtitle">
              Answer 3 simple questions about your business, upload your menu, and see your entire multi-channel marketing blueprint stream live on your screen within seconds.
            </p>

            <div className="hero__actions">
              <button className="btn-primary btn-primary--lg" onClick={openWaitlist}>
                Join the waitlist <ArrowRight size={15} />
              </button>
            </div>

            {/* Interactive Campaign Generator Wizard */}
            <div className="glass-card hero__generator">
              <div className="hero__generator-header">
                <Brain size={14} color="#60A5FA" />
                <span>TRY AIBHARAT CAMPAIGN ENGINE LIVE</span>
              </div>

              <div className="hero__generator-grid">
                <div className="hero__generator-field">
                  <label className="hero__generator-label">Business Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Cafe Delhi"
                    value={campaignBizName}
                    onChange={(e) => setCampaignBizName(e.target.value)}
                    className="hero__generator-input"
                  />
                </div>
                <div className="hero__generator-field">
                  <label className="hero__generator-label">Category</label>
                  <select
                    value={campaignBizType}
                    onChange={(e) => setCampaignBizType(e.target.value)}
                    className="hero__generator-select"
                  >
                    <option value="Restaurant">Restaurant</option>
                    <option value="Solopreneur">Solopreneur</option>
                    <option value="Startup">Startup</option>
                    <option value="Marketing Agency">Marketing Agency</option>
                    <option value="Small Business">Small Business</option>
                  </select>
                </div>
              </div>

              <div className="hero__generator-grid">
                <div className="hero__generator-field">
                  <label className="hero__generator-label">Short Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Best butter chicken in town"
                    value={campaignDesc}
                    onChange={(e) => setCampaignDesc(e.target.value)}
                    className="hero__generator-input"
                  />
                </div>
                <div className="hero__generator-field">
                  <label className="hero__generator-label">Language</label>
                  <select
                    value={campaignLang}
                    onChange={(e) => setCampaignLang(e.target.value as Lang)}
                    className="hero__generator-select"
                  >
                    <option value="Hinglish">Hinglish</option>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Bengali">Bengali</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Gujarati">Gujarati</option>
                    <option value="Urdu">Urdu</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Odia">Odia</option>
                    <option value="Malayalam">Malayalam</option>
                    <option value="Punjabi">Punjabi</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerateCampaign}
                disabled={generatingCampaign || !campaignBizName}
                className="hero__generator-btn"
              >
                {generatingCampaign ? "Generating Campaign..." : "Generate My Campaign 🚀"}
              </button>
            </div>
          </div>

          {/* RIGHT: phone mockup */}
          <div className="hero__right">
            <div className="hero__phone-wrap">
              <div className="hero__phone-glow" />

              {/* Phone */}
              <div className="phone">
                {/* notch */}
                <div className="phone__notch">
                  <div className="phone__notch-bar" />
                </div>

                {/* header */}
                <div className="phone__header">
                  <div className="phone__header-avatar">AX</div>
                  <div>
                    <p className="phone__header-name">Aetrix</p>
                    <p className="phone__header-status">● Online</p>
                  </div>
                </div>

                {/* messages */}
                <div className="phone__messages">
                  {generatingCampaign ? (
                    <div className="phone__loading">
                      <p className="phone__loading-text">Aetrix AI Engine generating...</p>
                      <div className="phone__loading-dots">
                        {[0, 1, 2].map((i) => (
                          <div
                            key={i}
                            className="phone__loading-dot"
                            style={{ animation: `dotBounce 1.2s ease-in-out ${i * 0.2}s infinite` }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : generatedCampaign ? (
                    <>
                      <div>
                        <div className="chat-bubble chat-bubble--left chat-bubble--sm">
                          {generatedCampaign.campaignTitle}
                        </div>
                        <p className="chat-label chat-label--blue">Live Campaign</p>
                      </div>

                      <div>
                        <div className="chat-bubble chat-bubble--right chat-bubble--sm whitespace-pre-line">
                          {generatedCampaign.instagramPost}
                        </div>
                        <p className="chat-label chat-label--green" style={{ textAlign: "right", paddingRight: 4, paddingLeft: 0 }}>Instagram Post</p>
                      </div>

                      <div className="campaign-checklist campaign-checklist--sm">
                        <div className="campaign-checklist__header">
                          <div className="campaign-checklist__dot" />
                          <span className="campaign-checklist__title">Campaign Checklist</span>
                        </div>
                        {[
                          `Campaign: ${generatedCampaign.campaignTitle.substring(2)}`,
                          "Instagram Post Ready",
                          "WhatsApp Template Loaded",
                          "Banner Copy Ready"
                        ].map((item) => (
                          <div key={item} className="campaign-checklist__item">
                            <CheckCircle2 size={8} color="#22C55E" />
                            <span className="campaign-checklist__item-text campaign-checklist__item-text--light">{item}</span>
                          </div>
                        ))}
                      </div>

                      <div>
                        <div className="chat-bubble chat-bubble--left chat-bubble--sm whitespace-pre-line">
                          {generatedCampaign.whatsappBlast}
                        </div>
                        <p className="chat-label chat-label--blue">WhatsApp Template</p>
                      </div>

                      <div>
                        <div className="chat-bubble chat-bubble--left chat-bubble--sm">
                          {generatedCampaign.bannerCopy}
                        </div>
                        <p className="chat-label chat-label--blue">Creative Banner</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <div className="chat-bubble chat-bubble--left">
                          {DEMO_CONTENT[lang].msg1}
                        </div>
                        <p className="chat-time">9:41 AM</p>
                      </div>

                      <div className="flex-col flex-end">
                        <div className="chat-bubble chat-bubble--right" style={{ maxWidth: "72%" }}>
                          {DEMO_CONTENT[lang].msg2}
                        </div>
                        <p className="chat-time chat-time--right">9:42 AM ✓✓</p>
                      </div>

                      {/* content card */}
                      <div className="campaign-checklist">
                        <div className="campaign-checklist__header">
                          <div className="campaign-checklist__dot" />
                          <span className="campaign-checklist__title">Aetrix Generated</span>
                        </div>
                        {DEMO_CONTENT[lang].items.map((item) => (
                          <div key={item} className="campaign-checklist__item">
                            <CheckCircle2 size={8} color="#22C55E" />
                            <span className="campaign-checklist__item-text">{item}</span>
                          </div>
                        ))}
                      </div>

                      <div>
                        <div className="chat-bubble chat-bubble--left" style={{ maxWidth: "80%" }}>
                          {DEMO_CONTENT[lang].banner}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* input bar */}
                <div className="phone__input-bar">
                  <div className="phone__input-placeholder">Type a message...</div>
                  <div className="phone__input-send">
                    <ArrowRight size={12} color="#fff" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* WHO IT IS FOR */}
        <div className="hero__who">
          <div className="hero__who-divider">
            <div className="hero__who-line" />
            <span className="hero__who-label">WHO IT IS FOR</span>
            <div className="hero__who-line" />
          </div>

          <p className="hero__who-text">
            Generate 365 Days of Highly AIBharat<br />Marketing Content Today.
          </p>

          <div className="hero__who-cards">
            {/* 1. Local Language First */}
            <div className="hero__feature-card hero__feature-card--blue">
              <div className="hero__feature-card-icon hero__feature-card-icon--blue">
                <Languages size={20} color="#60A5FA" />
              </div>
              <h4 className="hero__feature-card-title">Local Language First</h4>
              <p className="hero__feature-card-desc">
                Create marketing content in Hindi, Hinglish, Tamil, Bengali, Marathi, and 8+ regional languages. Speak to your customers in the exact language they use every day.
              </p>
            </div>

            {/* 2. WhatsApp Blast Automation */}
            <div className="hero__feature-card hero__feature-card--green">
              <div className="hero__feature-card-icon hero__feature-card-icon--green">
                <MessageCircle size={20} color="#4ADE80" />
              </div>
              <h4 className="hero__feature-card-title">WhatsApp Blast Automation</h4>
              <p className="hero__feature-card-desc">
                Generate and schedule bulk WhatsApp campaigns instantly. Send personalized offers, text messages, and dynamic images directly to your customers' phones.
              </p>
            </div>

            {/* 3. Instant Streaming Generation */}
            <div className="hero__feature-card hero__feature-card--purple">
              <div className="hero__feature-card-icon hero__feature-card-icon--purple">
                <Brain size={20} color="#A78BFA" />
              </div>
              <h4 className="hero__feature-card-title">Instant Live Streaming</h4>
              <p className="hero__feature-card-desc">
                Watch your marketing blueprint generate live on your screen within seconds. Experience lightning-fast speed with zero loading or waiting time.
              </p>
            </div>

            {/* 4. Zero-Hallucination Memory */}
            <div className="hero__feature-card hero__feature-card--blue">
              <div className="hero__feature-card-icon hero__feature-card-icon--blue">
                <Shield size={20} color="#60A5FA" />
              </div>
              <h4 className="hero__feature-card-title">100% Safe Brand Memory</h4>
              <p className="hero__feature-card-desc">
                Aetrix locks your exact product list, details, and pricing from day one. The system never makes mistakes or generates wrong prices.
              </p>
            </div>

            {/* 5. 365-Day Content Calendar */}
            <div className="hero__feature-card hero__feature-card--green">
              <div className="hero__feature-card-icon hero__feature-card-icon--green">
                <Calendar size={20} color="#4ADE80" />
              </div>
              <h4 className="hero__feature-card-title">Full 365-Day Calendar</h4>
              <p className="hero__feature-card-desc">
                Get a complete year of marketing campaigns mapped out for you. All regional festivals, seasons, and product launches are automatically scheduled.
              </p>
            </div>

            {/* 6. Multi-Channel Publishing */}
            <div className="hero__feature-card hero__feature-card--purple">
              <div className="hero__feature-card-icon hero__feature-card-icon--purple">
                <Share2 size={20} color="#A78BFA" />
              </div>
              <h4 className="hero__feature-card-title">One-Click Multi-Channel Publish</h4>
              <p className="hero__feature-card-desc">
                Stop switching between different apps. Share your campaigns across WhatsApp, professional emails, and all your social media channels with just one click.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider"><div className="section-divider__line" /></div>

      {/* ════════════════════════
           HOW IT WORKS
      ════════════════════════ */}
      <section className="how-it-works">
        <div className="how-it-works__inner container">
          {/* Header */}
          <span className="how-it-works__label">HOW IT WORKS</span>
          <h2 className="how-it-works__title">How Aetrix Works</h2>
          <p className="how-it-works__subtitle">
            Just upload your business and Aetrix automates your growth.
          </p>
          <div className="how-it-works__accent-line" />

          {/* Steps */}
          <div className="how-it-works__steps">
            {[
              {
                n: "01",
                label: "Input Your Business",
                desc: "Answer a simple guided questionnaire. Define your business, audience, goals, and platforms.",
              },
              {
                n: "02",
                label: "Aetrix Takes the Wheels",
                desc: "Aetrix generates your full marketing engine: content, strategies, campaigns, and follow ups.",
              },
              {
                n: "03",
                label: "Review, Approve & Launch",
                desc: "Preview your outputs. Approve and start executing immediately.",
              },
            ].map((step, index, arr) => (
              <div key={step.n} className="how-it-works__step">
                <div className="how-it-works__circle-row">
                  <div className="how-it-works__circle">
                    <span className="how-it-works__circle-num">{step.n}</span>
                  </div>
                  {index < arr.length - 1 && (
                    <div className="how-it-works__connector" />
                  )}
                </div>
                <h3 className="how-it-works__step-title">{step.label}</h3>
                <p className="how-it-works__step-desc">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button className="how-it-works__cta" onClick={openWaitlist}>
            Join our waitlist <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider"><div className="section-divider__line" /></div>

      {/* ════════════════════════
           TARGET AUDIENCE
      ════════════════════════ */}
      <section className="audience container">
        <h2 className="audience__title">Who We Serve</h2>
        <p className="audience__subtitle">
          Designed specifically for builders, owners, and operators driving India's next digital wave.
        </p>
        <div className="audience__grid">
          {AUDIENCE_CARDS.map((card) => {
            const IconComponent = card.icon;
            return (
              <div key={card.title} className="audience__card">
                <div className="audience__card-header">
                  <div className="audience__card-icon-wrap" style={{ background: `rgba(255, 255, 255, 0.03)`, border: `1px solid rgba(255, 255, 255, 0.08)` }}>
                    <IconComponent size={20} color={card.color} />
                  </div>
                  <h3 className="audience__card-title">{card.title}</h3>
                </div>
                <p className="audience__card-desc">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider"><div className="section-divider__line" /></div>

      {/* ════════════════════════
           TESTIMONIALS
      ════════════════════════ */}
      <section className="testimonials container">
        <h2 className="testimonials__title">Loved by Growth-Focused Founders</h2>
        <p className="testimonials__subtitle">
          See how Indian entrepreneurs are automating their campaigns and reclaiming hours of time.
        </p>
        <div className="testimonials__grid">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass-card testimonial-card">
              <div className="testimonial-card__stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill="#F59E0B" stroke="none" />
                ))}
              </div>
              <p className="testimonial-card__text">&ldquo;{t.text}&rdquo;</p>
              <div className="testimonial-card__footer">
                <div className="testimonial-card__avatar">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="testimonial-card__name">{t.name}</h4>
                  <p className="testimonial-card__handle">{t.handle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════
           CTA
      ════════════════════════ */}
      <section className="cta container">
        <div className="cta__box">
          <span className="cta__label">GET STARTED</span>
          <h2 className="cta__title">From idea to execution in minutes.</h2>
          <p className="cta__subtitle">
            Join {totalWaitlistCount.toLocaleString()}+ Indian founders using AIBharat to automate their marketing across every channel.
          </p>
          <button className="btn-primary btn-primary--lg" onClick={openWaitlist}>
            Join the waitlist <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* ════════════════════════
           FOOTER
      ════════════════════════ */}
      <footer className="footer">
        <div className="footer__inner container">
          {/* Brand row */}
          <div className="footer__brand-row">
            <div className="footer__brand-logo">
              <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
                <polygon
                  points="15,2 26,8.5 26,21.5 15,28 4,21.5 4,8.5"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="1.5"
                />
                <polygon
                  points="15,7 21,10.5 21,17.5 15,21 9,17.5 9,10.5"
                  fill="rgba(59,130,246,0.15)"
                  stroke="#3B82F6"
                  strokeWidth="1"
                  strokeOpacity="0.5"
                />
                <circle cx="15" cy="14" r="2.5" fill="#3B82F6" />
              </svg>
              <span className="footer__brand-name">Aetrix</span>
            </div>
            <p className="footer__brand-desc">
              AI-powered marketing automation for India&apos;s next 100 million entrepreneurs.
            </p>
          </div>

          {/* Combined Single Line Footer Bar */}
          <div className="footer__single-line">
            {/* Left Column: Copyright */}
            <span className="footer__copyright">© 2025 AIBharat. All rights reserved.</span>

            {/* Center Column: Links */}
            <div className="footer__single-line-links">
              <a href="#" className="footer__link">Contact</a>
              <span className="footer__link-separator">•</span>
              <a href="#" className="footer__link">Privacy Policy</a>
              <span className="footer__link-separator">•</span>
              <a href="#" className="footer__link">Terms of Service</a>
            </div>

            {/* Right Column: Badges */}
            <div className="footer__badges-row">
              {["SOC 2 Compliant", "ISO 27001", "Made in India 🇮🇳"].map((badge) => (
                <div key={badge} className="footer__badge-inline">
                  <CheckCircle2 size={10} color="#16A34A" style={{ display: "inline-block", marginRight: "4px", verticalAlign: "middle" }} />
                  <span style={{ verticalAlign: "middle" }}>{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Waitlist Modal */}
      <Dialog open={waitlistOpen} onOpenChange={setWaitlistOpen}>
        <DialogContent className="waitlist-dialog">
          <DialogHeader>
            <DialogTitle style={{ color: "#F8FAFC", fontSize: 20, fontWeight: 800 }}>Join Aetrix Waitlist</DialogTitle>
            <DialogDescription style={{ color: "#64748B" }}>
              Be the first to access AIBharat Business Engine. Fill out the form below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleWaitlistSubmit} className="waitlist-form">
            <div className="waitlist-form__field">
              <Label htmlFor="name" style={{ color: "#94A3B8" }}>Your Name</Label>
              <Input
                id="name"
                required
                value={waitlistName}
                onChange={(e) => setWaitlistName(e.target.value)}
                placeholder="Enter your name"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#F8FAFC" }}
              />
            </div>
            <div className="waitlist-form__field">
              <Label htmlFor="email" style={{ color: "#94A3B8" }}>Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                placeholder="you@example.com"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#F8FAFC" }}
              />
            </div>
            <div className="waitlist-form__row">
              <div className="waitlist-form__field">
                <Label htmlFor="phone" style={{ color: "#94A3B8" }}>Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  required
                  value={waitlistPhone}
                  onChange={(e) => setWaitlistPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#F8FAFC" }}
                />
              </div>
              <div className="waitlist-form__field">
                <Label htmlFor="company" style={{ color: "#94A3B8" }}>Company Name</Label>
                <Input
                  id="company"
                  required
                  value={waitlistCompany}
                  onChange={(e) => setWaitlistCompany(e.target.value)}
                  placeholder="Your company name"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#F8FAFC" }}
                />
              </div>
            </div>
            <div className="waitlist-form__row">
              <div className="waitlist-form__field">
                <Label htmlFor="bizType" style={{ color: "#94A3B8" }}>Business Type</Label>
                <select
                  id="bizType"
                  value={waitlistBizType}
                  onChange={(e) => setWaitlistBizType(e.target.value)}
                  className="waitlist-form__select"
                >
                  <option value="Restaurant">Restaurant</option>
                  <option value="Solopreneur">Solopreneur</option>
                  <option value="Startup">Startup</option>
                  <option value="Marketing Agency">Marketing Agency</option>
                  <option value="Small Business">Small Business</option>
                </select>
              </div>
              <div className="waitlist-form__field">
                <Label htmlFor="lang" style={{ color: "#94A3B8" }}>Language</Label>
                <select
                  id="lang"
                  value={waitlistLang}
                  onChange={(e) => setWaitlistLang(e.target.value)}
                  className="waitlist-form__select"
                >
                  <option value="Hinglish">Hinglish</option>
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Urdu">Urdu</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Odia">Odia</option>
                  <option value="Malayalam">Malayalam</option>
                  <option value="Punjabi">Punjabi</option>
                </select>
              </div>
            </div>
            {/* Looking for? */}
            <div className="waitlist-form__field">
              <Label style={{ color: "#94A3B8", marginBottom: 8, display: "block" }}>Looking for?</Label>
              <div className="waitlist-form__looking-for">
                {[
                  "Social Media Content",
                  "WhatsApp Campaigns",
                  "Full Marketing Plan",
                  "Ad Creatives",
                  "SEO & Blog Content",
                  "Email Campaigns",
                  "Other",
                ].map((option) => (
                  <label
                    key={option}
                    className={`waitlist-form__looking-chip ${waitlistLookingFor.includes(option) ? "waitlist-form__looking-chip--active" : ""
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={waitlistLookingFor.includes(option)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setWaitlistLookingFor([...waitlistLookingFor, option]);
                        } else {
                          setWaitlistLookingFor(waitlistLookingFor.filter((o) => o !== option));
                        }
                      }}
                      style={{ display: "none" }}
                    />
                    {option}
                  </label>
                ))}
              </div>
            </div>
             <DialogFooter style={{ marginTop: 16, width: "100%" }}>
              <button
                type="submit"
                disabled={submittingWaitlist}
                className="btn-primary btn-primary--lg"
                style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}
              >
                {submittingWaitlist ? "Submitting..." : "Submit Details"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Sonner Toaster */}
      <Toaster position="top-right" theme="dark" closeButton richColors />
    </div>
  );
}

/* ── Feature card used in timeline section ── */
function FeatureCard({
  icon,
  iconBg,
  title,
  subtitle,
  subtitleColor,
  desc,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  subtitleColor: string;
  desc: string;
}) {
  return (
    <div className="feature-card">
      <div className="feature-card__header">
        <div className="feature-card__icon" style={{ background: iconBg }}>
          {icon}
        </div>
        <div>
          <p className="feature-card__title">{title}</p>
          {subtitle && <p className="feature-card__subtitle" style={{ color: subtitleColor }}>{subtitle}</p>}
        </div>
      </div>
      <p className="feature-card__desc">{desc}</p>
    </div>
  );
}
