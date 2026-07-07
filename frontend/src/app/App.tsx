import { useState, useEffect } from "react";
import { ArrowRight, Languages, MessageCircle, Brain, Star, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { Label } from "./components/ui/label";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { Toaster, toast } from "sonner";

type Lang = "English" | "Hinglish" | "Hindi" | "Bengali" | "Marathi" | "Telugu" | "Tamil" | "Gujarati" | "Urdu" | "Kannada" | "Odia" | "Malayalam" | "Punjabi";

const DEMO_CONTENT: Record<Lang, { msg1: string; msg2: string; banner: string; items: string[] }> = {
  English:  { msg1: "🎉 Special offer! Flat 30% off on all items today only.", msg2: "Wow! Send me the link 🔗", banner: "365-day marketing plan, ready instantly! 🚀", items: ["🚀 Launch Campaign", "📱 Instagram Post", "💬 WhatsApp Blast", "🎨 Creative Banner"] },
  Hinglish: { msg1: "🎉 Diwali Special! Flat 30% off on all combos today only.", msg2: "Wow! Share the address 📍", banner: "365 din ka content ready ho gaya! 🚀", items: ["🪔 Diwali Campaign", "📱 Instagram Post", "💬 WhatsApp Blast", "🎨 Creative Banner"] },
  Hindi:    { msg1: "🎉 दिवाली स्पेशल! आज सभी आइटम पर 30% की छूट पाएं।", msg2: "वाह! लिंक भेजें 🔗", banner: "365 दिन का कंटेंट, अभी तैयार! 🚀", items: ["🪔 दिवाली अभियान", "📱 इंस्टाग्राम पोस्ट", "💬 व्हाट्सएप ब्लास्ट", "🎨 क्रिएटिव बैनर"] },
  Bengali:  { msg1: "🎉 পুজো স্পেশাল! আজ সব আইটেমে ৩০% ছাড়।", msg2: "দারুণ! লিংকটা দিন 🔗", banner: "৩৬৫ দিনের কন্টেন্ট, এখনই প্রস্তুত! 🚀", items: ["🌸 পুজো ক্যাম্পেইন", "📱 ইনস্টাগ্রাম পোস্ট", "💬 হোয়াটসঅ্যাপ ব্লাস্ট", "🎨 ক্রিয়েটিভ ব্যানার"] },
  Marathi:  { msg1: "🎉 गणेशोत्सव स्पेशल! आज सर्व वस्तूंवर ३०% सूट.", msg2: "अरे वा! लिंक द्या 🔗", banner: "३६५ दिवसांचा कंटेंट, आत्ताच तयार! 🚀", items: ["🌺 गणेशोत्सव मोहीम", "📱 इन्स्टाग्राम पोस्ट", "💬 व्हाट्सअॅप ब्लास्ट", "🎨 क्रिएटिव बॅनर"] },
  Telugu:   { msg1: "🎉 ఉగాది స్పెషల్! ఈరోజు అన్ని వస్తువులపై 30% తగ్గింపు.", msg2: "అద్భుతం! లింక్ పంపండి 🔗", banner: "365 రోజుల కంటెంట్, ఇప్పుడే రెడీ! 🚀", items: ["🌼 ఉగాది ప్రచారం", "📱 ఇన్‌స్టాగ్రామ్ పోస్ట్", "💬 వాట్సాప్ బ్లాస్ట్", "🎨 క్రియేటివ్ బ్యానర్"] },
  Tamil:    { msg1: "🎉 பொங்கல் ஸ்பெஷல்! இன்று அனைத்திலும் 30% தள்ளுபடி.", msg2: "அருமை! லிங்க் அனுப்புங்கள் 🔗", banner: "365 நாள் கன்டென்ட், இப்போதே ரெடி! 🚀", items: ["🌷 பொங்கல் பிரசாரம்", "📱 இன்ஸ்டாகிராம் பதிவு", "💬 வாட்ஸ்அப் ப்ளாஸ்ட்", "🎨 கிரியேட்டிவ் பேனர்"] },
  Gujarati: { msg1: "🎉 નવરાત્રી સ્પેશ્યલ! આજે બધા આઇટમ પર ૩૦% છૂટ.", msg2: "વાહ! લિંક મોકલો 🔗", banner: "૩૬૫ દિવસનો કોન્ટેન્ટ, અત્યારે તૈયાર! 🚀", items: ["🌻 નવરાત્રી ઝુંબેશ", "📱 ઇન્સ્ટાગ્રામ પોસ્ટ", "💬 વ્હોટ્સએપ બ્લાસ્ટ", "🎨 ક્રિએટિવ બૅનર"] },
  Urdu:     { msg1: "🎉 عید اسپیشل! آج تمام اشیاء پر 30% چھوٹ.", msg2: "واہ! لنک بھیجیں 🔗", banner: "365 دن کا کنٹینٹ، ابھی تیار! 🚀", items: ["🌙 عید مہم", "📱 انسٹاگرام پوسٹ", "💬 واٹس ایپ بلاسٹ", "🎨 کریٹیو بینر"] },
  Kannada:  { msg1: "🎉 ಯುಗಾದಿ ಸ್ಪೆಷಲ್! ಇಂದು ಎಲ್ಲಾ ವಸ್ತುಗಳ ಮೇಲೆ 30% ರಿಯಾಯಿತಿ.", msg2: "ಅದ್ಭುತ! ಲಿಂಕ್ ಕಳುಹಿಸಿ 🔗", banner: "365 ದಿನಗಳ ಕಂಟೆಂಟ್, ಈಗಲೇ ರೆಡಿ! 🚀", items: ["🌿 ಯುಗಾದಿ ಪ್ರಚಾರ", "📱 ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ಪೋಸ್ಟ್", "💬 ವಾಟ್ಸ್ಯಾಪ್ ಬ್ಲಾಸ್ಟ್", "🎨 ಕ್ರಿಯೇಟಿವ್ ಬ್ಯಾನರ್"] },
  Odia:     { msg1: "🎉 ଦୁର୍ଗାପୂଜା ସ୍ପେଶ୍ୟାଲ! ଆଜି ସବୁ ଜିନିଷ ଉପରେ ୩୦% ଛାଡ଼.", msg2: "ଅଦ୍ଭୁତ! ଲିଙ୍କ ପଠାନ୍ତୁ 🔗", banner: "୩୬୫ ଦିନର କଣ୍ଟେଣ୍ଟ, ଏବେ ପ୍ରସ୍ତୁତ! 🚀", items: ["🌸 ପୂଜା ପ୍ରଚାର", "📱 ଇନ୍ସ୍ଟାଗ୍ରାମ ପୋଷ୍ଟ", "💬 ହ୍ୱାଟ୍ସଆପ ବ୍ଲାସ୍ଟ", "🎨 ବ୍ୟାନର"] },
  Malayalam:{ msg1: "🎉 ഓണം സ്പെഷ്യൽ! ഇന്ന് എല്ലാ ഇനങ്ങളിലും 30% കിഴിവ്.", msg2: "അടിപൊളി! ലിങ്ക് അയക്കൂ 🔗", banner: "365 ദിവസത്തെ കണ്ടൻ്റ്, ഇപ്പോൾ തയ്യാർ! 🚀", items: ["🌴 ഓണം പ്രചാരണം", "📱 ഇൻസ്റ്റഗ്രാം പോസ്റ്റ്", "💬 വാട്ട്സ്ആപ്പ് ബ്ലാസ്റ്റ്", "🎨 ക്രിയേറ്റീവ് ബാനർ"] },
  Punjabi:  { msg1: "🎉 ਵਿਸਾਖੀ ਸਪੈਸ਼ਲ! ਅੱਜ ਸਾਰੀਆਂ ਚੀਜ਼ਾਂ 'ਤੇ 30% ਛੋਟ.", msg2: "ਵਾਹ! ਲਿੰਕ ਭੇਜੋ 🔗", banner: "365 ਦਿਨਾਂ ਦਾ ਕੰਟੈਂਟ, ਹੁਣੇ ਤਿਆਰ! 🚀", items: ["🎪 ਵਿਸਾਖੀ ਮੁਹਿੰਮ", "📱 ਇੰਸਟਾਗ੍ਰਾਮ ਪੋਸਟ", "💬 ਵਹਾਟਸਐਪ ਬਲਾਸਟ", "🎨 ਕ੍ਰਿਏਟਿਵ ਬੈਨਰ"] },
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
];

const AUDIENCE_TAGS = [
  "Solopreneurs",
  "Startup Founders",
  "Small Business Owners",
  "Serviced Businesses",
  "Marketing Agencies",
  "Freelancers",
  "Coaches & Creators",
  "Restaurants",
];


/* ── Reusable glass card ── */
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border ${className}`}
      style={{
        background: "rgba(255,255,255,0.03)",
        borderColor: "rgba(255,255,255,0.07)",
        backdropFilter: "blur(12px)",
      }}
    >
      {children}
    </div>
  );
}

/* ── Primary pill button ── */
function PrimaryBtn({ 
  children, 
  size = "md", 
  onClick, 
  disabled, 
  type = "button" 
}: { 
  children: React.ReactNode; 
  size?: "sm" | "md" | "lg"; 
  onClick?: () => void; 
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}) {
  const pad = size === "lg" ? "px-7 py-3.5 text-[15px]" : size === "sm" ? "px-4 py-2 text-xs" : "px-5 py-2.5 text-sm";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-full font-semibold text-white transition-opacity duration-150 hover:opacity-85 cursor-pointer disabled:opacity-50 ${pad}`}
      style={{
        background: "linear-gradient(135deg, #1D4ED8, #3B82F6)",
        boxShadow: "0 0 24px rgba(59,130,246,0.35)",
      }}
    >
      {children}
    </button>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>("English");

  // Waitlist form states
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistName, setWaitlistName] = useState("");
  const [waitlistEmail, setWaitlistEmail] = useState("");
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
          businessType: waitlistBizType,
          language: waitlistLang
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to join waitlist.");
      }
      toast.success(`Welcome aboard, ${waitlistName}! Check your email soon.`);
      // Refresh count
      const countRes = await fetch("/api/waitlist/count");
      const countData = await countRes.json();
      if (countData.count) {
        setTotalWaitlistCount(countData.count);
      }
      // Reset form & close
      setWaitlistName("");
      setWaitlistEmail("");
      setWaitlistOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong.");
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

  return (
    <div
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        background: "#080D1A",
        color: "#E2E8F0",
        minHeight: "100vh",
        overflowX: "hidden",
      }}
    >
      {/* ── ambient glows ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: "absolute", top: "-100px", left: "30%", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(37,99,235,0.06) 0%, transparent 65%)", filter: "blur(60px)" }} />
        <div style={{ position: "absolute", top: "50%", right: "-100px", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 65%)", filter: "blur(60px)" }} />
      </div>

      {/* ════════════════════════
           NAVBAR
      ════════════════════════ */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          backdropFilter: "blur(24px)",
          background: "rgba(8,13,26,0.88)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 40px",
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Geometric hexagon mark */}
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
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: "#F1F5F9",
                letterSpacing: "-0.03em",
              }}
            >
              Aetrix
            </span>
          </div>

          {/* In your own language label */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 999, padding: "7px 18px" }}>
            <span style={{ fontSize: 16 }}>🌐</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.01em" }}>
              In your own language
            </span>
          </div>

          {/* CTA */}
          <PrimaryBtn onClick={() => setWaitlistOpen(true)}>
            Join Our Waitlist Free <ArrowRight size={14} />
          </PrimaryBtn>
        </div>
      </nav>

      {/* ════════════════════════
           HERO
      ════════════════════════ */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "72px 40px 64px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>

        {/* LEFT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span
            style={{
              alignSelf: "flex-start",
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              background: "rgba(37,99,235,0.12)",
              color: "#93C5FD",
              border: "1px solid rgba(59,130,246,0.2)",
            }}
          >
            AIBharat Business Engine
          </span>

          <h1
            style={{
              fontSize: "clamp(2rem, 3.5vw, 3rem)",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#F8FAFC",
              margin: 0,
            }}
          >
            Generate{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #60A5FA 0%, #818CF8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              365 Days
            </span>{" "}
            of Highly Localized Marketing Content Instantly.
          </h1>

          <p style={{ fontSize: 15, lineHeight: 1.75, color: "#475569", margin: 0, maxWidth: 480 }}>
            Answer 3 simple questions about your business, upload your menu, and see your entire multi-channel marketing blueprint stream live on your screen within seconds.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <PrimaryBtn size="lg" onClick={() => setWaitlistOpen(true)}>
              Join Our Waitlist Free <ArrowRight size={15} />
            </PrimaryBtn>
          </div>

          {/* Interactive Campaign Generator Wizard */}
          <Card className="p-5 mt-2" style={{ display: "flex", flexDirection: "column", gap: 12, background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.05)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#93C5FD", letterSpacing: "0.02em", display: "flex", alignItems: "center", gap: 6 }}>
              <Brain size={14} color="#60A5FA" />
              <span>TRY AIBHARAT CAMPAIGN ENGINE LIVE</span>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 10, fontWeight: 600, color: "#64748B" }}>Business Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Cafe Delhi" 
                  value={campaignBizName} 
                  onChange={(e) => setCampaignBizName(e.target.value)} 
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "6px 10px", color: "#F1F5F9", fontSize: 12, outline: "none" }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 10, fontWeight: 600, color: "#64748B" }}>Category</label>
                <select 
                  value={campaignBizType} 
                  onChange={(e) => setCampaignBizType(e.target.value)}
                  style={{ background: "#080D1A", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "6px 8px", color: "#F1F5F9", fontSize: 12, outline: "none" }}
                >
                  <option value="Restaurant">Restaurant</option>
                  <option value="Solopreneur">Solopreneur</option>
                  <option value="Startup">Startup</option>
                  <option value="Marketing Agency">Marketing Agency</option>
                  <option value="Small Business">Small Business</option>
                </select>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 10, fontWeight: 600, color: "#64748B" }}>Short Description</label>
                <input 
                  type="text"
                  placeholder="e.g. Best butter chicken in town" 
                  value={campaignDesc} 
                  onChange={(e) => setCampaignDesc(e.target.value)} 
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "6px 10px", color: "#F1F5F9", fontSize: 12, outline: "none" }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 10, fontWeight: 600, color: "#64748B" }}>Language</label>
                <select 
                  value={campaignLang} 
                  onChange={(e) => setCampaignLang(e.target.value as Lang)}
                  style={{ background: "#080D1A", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "6px 8px", color: "#F1F5F9", fontSize: 12, outline: "none" }}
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
              className="inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-white transition-opacity duration-150 hover:opacity-85 cursor-pointer disabled:opacity-50 py-2 text-xs"
              style={{
                background: "linear-gradient(135deg, #1D4ED8, #3B82F6)",
                boxShadow: "0 0 14px rgba(59,130,246,0.2)",
                border: "none",
                marginTop: 4,
              }}
            >
              {generatingCampaign ? "Generating Campaign..." : "Generate My Campaign 🚀"}
            </button>
          </Card>

          {/* WHO IT IS FOR */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ height: 1, flex: 1, background: "rgba(255,255,255,0.05)" }} />
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#1E3A5F" }}>
                WHO IT IS FOR
              </span>
              <div style={{ height: 1, flex: 1, background: "rgba(255,255,255,0.05)" }} />
            </div>

            <p style={{ fontSize: 14, fontWeight: 700, color: "#CBD5E1", margin: 0, lineHeight: 1.5 }}>
              Baciate 365 Days of Highly AIBharat<br />Marketing Content Today.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {/* Local Language */}
              <div
                style={{
                  padding: "16px",
                  borderRadius: 16,
                  background: "rgba(37,99,235,0.07)",
                  border: "1px solid rgba(37,99,235,0.18)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(37,99,235,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Languages size={16} color="#60A5FA" />
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9", margin: 0 }}>Local Language</p>
                  <p style={{ fontSize: 11, color: "#334155", margin: "3px 0 0", lineHeight: 1.5 }}>Perform local language support with local language.</p>
                </div>
              </div>

              {/* WhatsApp Blast */}
              <div
                style={{
                  padding: "16px",
                  borderRadius: 16,
                  background: "rgba(22,163,74,0.07)",
                  border: "1px solid rgba(22,163,74,0.18)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(22,163,74,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <MessageCircle size={16} color="#4ADE80" />
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9", margin: 0 }}>WhatsApp Blast</p>
                  <p style={{ fontSize: 11, color: "#334155", margin: "3px 0 0", lineHeight: 1.5 }}>AIBharat Business API automate blast sends.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: phone mockup */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
          <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>

            {/* Language switcher — commented out
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>Try in your language</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", maxWidth: 280 }}>
                {(["English", "Hinglish", "Hindi", "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Urdu", "Kannada", "Odia", "Malayalam", "Punjabi"] as Lang[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      fontSize: 10,
                      fontWeight: 600,
                      cursor: "pointer",
                      border: lang === l ? "none" : "1px solid rgba(255,255,255,0.08)",
                      background: lang === l ? "linear-gradient(135deg,#1D4ED8,#3B82F6)" : "rgba(255,255,255,0.03)",
                      color: lang === l ? "#fff" : "#475569",
                      transition: "all 0.15s",
                      boxShadow: lang === l ? "0 0 10px rgba(59,130,246,0.4)" : "none",
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            */}

            <div style={{ position: "absolute", inset: -40, top: 60, borderRadius: "50%", background: "radial-gradient(circle, rgba(37,99,235,0.18) 0%, transparent 70%)", filter: "blur(30px)", pointerEvents: "none" }} />
            {/* Phone */}
            <div
              style={{
                position: "relative",
                width: 260,
                height: 520,
                borderRadius: 40,
                background: "linear-gradient(160deg, #0F172A, #080D1A)",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 40px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.07)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* notch */}
              <div style={{ display: "flex", justifyContent: "center", paddingTop: 12, paddingBottom: 6, flexShrink: 0 }}>
                <div style={{ width: 80, height: 22, borderRadius: 999, background: "#000" }} />
              </div>

              {/* header */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px 8px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "rgba(37,99,235,0.1)", flexShrink: 0 }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,#1D4ED8,#3B82F6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff" }}>
                  AX
                </div>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#F1F5F9", margin: 0 }}>Aetrix</p>
                  <p style={{ fontSize: 9, color: "#22C55E", margin: 0 }}>● Online</p>
                </div>
              </div>

              {/* messages */}
              <div style={{ flex: 1, padding: "14px 12px", display: "flex", flexDirection: "column", gap: 12, background: "rgba(0,0,0,0.2)", overflowY: "auto", maxHeight: 310 }}>
                {generatingCampaign ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", justifyContent: "center", height: "100%" }}>
                    <p style={{ fontSize: 10, color: "#60A5FA", margin: 0, fontWeight: 600 }}>Aetrix AI Engine generating...</p>
                    <div style={{ display: "flex", gap: 4 }}>
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: "#3B82F6",
                            opacity: 0.6,
                            animation: `dotBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ) : generatedCampaign ? (
                  <>
                    <div>
                      <div style={{ maxWidth: "82%", background: "rgba(37,99,235,0.22)", borderRadius: "16px 16px 16px 4px", padding: "8px 10px", fontSize: 9, color: "#CBD5E1", lineHeight: 1.5 }}>
                        {generatedCampaign.campaignTitle}
                      </div>
                      <p style={{ fontSize: 8, color: "#93C5FD", marginTop: 2, paddingLeft: 4 }}>Live Campaign</p>
                    </div>

                    <div>
                      <div style={{ maxWidth: "82%", background: "rgba(22,163,74,0.25)", borderRadius: "16px 16px 4px 16px", padding: "8px 10px", fontSize: 9, color: "#CBD5E1", lineHeight: 1.5, whiteSpace: "pre-line" }}>
                        {generatedCampaign.instagramPost}
                      </div>
                      <p style={{ fontSize: 8, color: "#4ADE80", marginTop: 2, paddingRight: 4, textAlign: "right" }}>Instagram Post</p>
                    </div>

                    <div style={{ borderRadius: 14, padding: "10px 12px", background: "rgba(15,23,42,0.9)", border: "1px solid rgba(59,130,246,0.18)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#3B82F6" }} />
                        <span style={{ fontSize: 8, fontWeight: 700, color: "#3B82F6" }}>Campaign Checklist</span>
                      </div>
                      {[
                        `Campaign: ${generatedCampaign.campaignTitle.substring(2)}`,
                        "Instagram Post Ready",
                        "WhatsApp Template Loaded",
                        "Banner Copy Ready"
                      ].map((item) => (
                        <div key={item} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                          <CheckCircle2 size={8} color="#22C55E" />
                          <span style={{ fontSize: 8, color: "#E2E8F0" }}>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div>
                      <div style={{ maxWidth: "82%", background: "rgba(37,99,235,0.22)", borderRadius: "16px 16px 16px 4px", padding: "8px 10px", fontSize: 9, color: "#CBD5E1", lineHeight: 1.5, whiteSpace: "pre-line" }}>
                        {generatedCampaign.whatsappBlast}
                      </div>
                      <p style={{ fontSize: 8, color: "#93C5FD", marginTop: 2, paddingLeft: 4 }}>WhatsApp Template</p>
                    </div>

                    <div>
                      <div style={{ maxWidth: "82%", background: "rgba(37,99,235,0.22)", borderRadius: "16px 16px 16px 4px", padding: "8px 10px", fontSize: 9, color: "#CBD5E1", lineHeight: 1.5 }}>
                        {generatedCampaign.bannerCopy}
                      </div>
                      <p style={{ fontSize: 8, color: "#93C5FD", marginTop: 2, paddingLeft: 4 }}>Creative Banner</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div style={{ maxWidth: "78%", background: "rgba(37,99,235,0.22)", borderRadius: "16px 16px 16px 4px", padding: "9px 12px", fontSize: 10, color: "#CBD5E1", lineHeight: 1.6 }}>
                        {DEMO_CONTENT[lang].msg1}
                      </div>
                      <p style={{ fontSize: 8, color: "#1E3A5F", marginTop: 3, paddingLeft: 4 }}>9:41 AM</p>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <div style={{ maxWidth: "72%", background: "rgba(22,163,74,0.25)", borderRadius: "16px 16px 4px 16px", padding: "9px 12px", fontSize: 10, color: "#CBD5E1", lineHeight: 1.6 }}>
                        {DEMO_CONTENT[lang].msg2}
                      </div>
                      <p style={{ fontSize: 8, color: "#1E3A5F", marginTop: 3, paddingRight: 4 }}>9:42 AM ✓✓</p>
                    </div>

                    {/* content card */}
                    <div style={{ borderRadius: 14, padding: "12px 14px", background: "rgba(15,23,42,0.9)", border: "1px solid rgba(59,130,246,0.18)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#3B82F6" }} />
                        <span style={{ fontSize: 9, fontWeight: 700, color: "#3B82F6" }}>Aetrix Generated</span>
                      </div>
                      {DEMO_CONTENT[lang].items.map((item) => (
                        <div key={item} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                          <CheckCircle2 size={8} color="#22C55E" />
                          <span style={{ fontSize: 9, color: "#475569" }}>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div>
                      <div style={{ maxWidth: "80%", background: "rgba(37,99,235,0.22)", borderRadius: "16px 16px 16px 4px", padding: "9px 12px", fontSize: 10, color: "#CBD5E1", lineHeight: 1.6 }}>
                        {DEMO_CONTENT[lang].banner}
                      </div>
                    </div>
                  </>
                )}
              </div>


              {/* input bar */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: "rgba(8,13,26,0.95)", borderTop: "1px solid rgba(255,255,255,0.05)", flexShrink: 0 }}>
                <div style={{ flex: 1, background: "rgba(255,255,255,0.05)", borderRadius: 999, padding: "7px 12px", fontSize: 10, color: "#1E3A5F" }}>
                  Type a message...
                </div>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <ArrowRight size={12} color="#fff" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════
           FEATURES TIMELINE
      ════════════════════════ */}
      <section style={{ maxWidth: 960, margin: "0 auto", padding: "80px 40px" }}>
        <div style={{ position: "relative" }}>
          {/* S-curve SVG — full height behind cards */}
          <svg
            aria-hidden="true"
            style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", zIndex: 0, pointerEvents: "none" }}
            width="220"
            height="740"
            viewBox="0 0 220 740"
          >
            <defs>
              <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#6366F1" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.9" />
              </linearGradient>
            </defs>
            <path
              d="M 110 0 C 110 90, 160 110, 160 200 C 160 290, 60 310, 60 400 C 60 490, 160 510, 160 600 C 160 670, 110 700, 110 740"
              stroke="url(#sg)"
              strokeWidth="2"
              strokeDasharray="7 5"
              fill="none"
            />
            {/* Node circles */}
            {[
              { cx: 110, cy: 0 },
              { cx: 160, cy: 200 },
              { cx: 60, cy: 400 },
            ].map(({ cx, cy }, i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="22" fill="rgba(37,99,235,0.12)" stroke="rgba(59,130,246,0.35)" strokeWidth="1.5" />
                <circle cx={cx} cy={cy} r="10" fill="rgba(37,99,235,0.25)" stroke="rgba(59,130,246,0.5)" strokeWidth="1" />
              </g>
            ))}
          </svg>

          {/* Card 1 — right aligned */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 0, position: "relative", zIndex: 1 }}>
            <FeatureCard
              icon={<Languages size={16} color="#60A5FA" />}
              iconBg="rgba(37,99,235,0.18)"
              title="Local Language Engine"
              subtitle="(Hinglish & Regional)"
              subtitleColor="#3B82F6"
              desc="AIBharat AI is airtite has local language memos, moments, geos, and creative aeratures."
            />
          </div>

          {/* Spacer */}
          <div style={{ height: 120 }} />

          {/* Card 2 — left aligned */}
          <div style={{ display: "flex", justifyContent: "flex-start", position: "relative", zIndex: 1 }}>
            <FeatureCard
              icon={<MessageCircle size={16} color="#4ADE80" />}
              iconBg="rgba(22,163,74,0.15)"
              title="Integrated WhatsApp Automation"
              subtitle="(India King)"
              subtitleColor="#22C55E"
              desc="Integrates WhatsApp/API aapometevito Whatsapp Business API India King."
            />
          </div>

          {/* Spacer */}
          <div style={{ height: 120 }} />

          {/* Card 3 — right aligned */}
          <div style={{ display: "flex", justifyContent: "flex-end", position: "relative", zIndex: 1 }}>
            <FeatureCard
              icon={<Brain size={16} color="#A78BFA" />}
              iconBg="rgba(139,92,246,0.18)"
              title="trained-on-your-shop Smart Memory"
              subtitle=""
              subtitleColor="#A78BFA"
              desc="Merngo generates your Smart memory, contents kist inspires with WhatsApp Business API and local posters."
            />
          </div>

          {/* Spacer to tail of SVG */}
          <div style={{ height: 100 }} />
        </div>

        {/* Numbered steps */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 32, marginTop: 16 }}>
          {[
            { n: "01", label: "Local Language", sub: "Language Support", icon: <Languages size={22} color="#60A5FA" />, bg: "rgba(37,99,235,0.15)" },
            { n: "02", label: "WhatsApp Blast", sub: "Integrate local posters with WhatsApp blast.", icon: <MessageCircle size={22} color="#4ADE80" />, bg: "rgba(22,163,74,0.12)" },
            { n: "03", label: "Instant Generation", sub: "Stream your full content plan live on screen.", icon: <Brain size={22} color="#A78BFA" />, bg: "rgba(139,92,246,0.15)" },
          ].map((s) => (
            <div key={s.n} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12 }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: s.bg, border: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {s.icon}
              </div>
              <div>
                <p style={{ fontSize: 32, fontWeight: 900, color: "#0F1E3A", letterSpacing: "-0.04em", margin: 0, lineHeight: 1 }}>{s.n}</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#F1F5F9", margin: "6px 0 0" }}>{s.label}</p>
                <p style={{ fontSize: 12, color: "#334155", marginTop: 4, lineHeight: 1.6 }}>{s.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════
           TARGET AUDIENCE
      ════════════════════════ */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "0 40px 80px" }}>
        <Card className="p-8">
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#F8FAFC", letterSpacing: "-0.025em", margin: "0 0 20px" }}>
            Target Audience
          </h2>

          {/* Tags */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 28 }}>
            {AUDIENCE_TAGS.map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "7px 16px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  color: "#64748B",
                }}
              >
                {tag}
              </span>
            ))}
          </div>

        </Card>
      </section>

      {/* ════════════════════════
           TESTIMONIALS
      ════════════════════════ */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "0 40px 80px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {TESTIMONIALS.map((t) => (
            <Card key={t.name} className="p-6" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 2 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} fill="#FBBF24" stroke="none" />
                ))}
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.75, color: "#64748B", margin: 0, flex: 1 }}>
                &ldquo;{t.text}&rdquo;
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{
                  width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
                  background: `linear-gradient(135deg, #1D4ED8, #7C3AED)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 15, fontWeight: 800, color: "#fff",
                }}>
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#E2E8F0", margin: 0 }}>{t.name}</p>
                  <p style={{ fontSize: 11, color: "#334155", margin: "2px 0 0" }}>{t.handle}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ════════════════════════
           CTA
      ════════════════════════ */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "0 40px 80px" }}>
        <div
          style={{
            borderRadius: 28,
            border: "1px solid rgba(37,99,235,0.22)",
            padding: "80px 40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            background: "linear-gradient(160deg, rgba(15,23,42,0.9), rgba(8,13,26,0.95))",
            boxShadow: "0 0 80px rgba(37,99,235,0.06) inset",
          }}
        >
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#2563EB", marginBottom: 12 }}>
            GET STARTED
          </span>
          <h2 style={{ fontSize: 32, fontWeight: 900, color: "#F8FAFC", margin: "0 0 12px", letterSpacing: "-0.03em" }}>
            From idea to execution in minutes.
          </h2>
          <p style={{ fontSize: 14, color: "#334155", maxWidth: 380, lineHeight: 1.75, margin: "0 0 32px" }}>
            Join {totalWaitlistCount.toLocaleString()}+ Indian founders using AIBharat to automate their marketing across every channel.
          </p>
          <PrimaryBtn size="lg" onClick={() => setWaitlistOpen(true)}>
            Join Our Waitlist Free <ArrowRight size={15} />
          </PrimaryBtn>
        </div>
      </section>

      {/* ════════════════════════
           FOOTER
      ════════════════════════ */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(5,8,18,1)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "48px 40px" }}>
          {/* Brand row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40, paddingBottom: 32, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="24" height="24" viewBox="0 0 30 30" fill="none">
                <polygon points="15,2 26,8.5 26,21.5 15,28 4,21.5 4,8.5" fill="none" stroke="#3B82F6" strokeWidth="1.5" />
                <circle cx="15" cy="14" r="2.5" fill="#3B82F6" />
              </svg>
              <span style={{ fontSize: 16, fontWeight: 800, color: "#F1F5F9", letterSpacing: "-0.02em" }}>Aetrix</span>
            </div>
            <p style={{ fontSize: 12, color: "#1E3A5F", maxWidth: 320, textAlign: "right", lineHeight: 1.6 }}>
              AI-powered marketing automation for India&apos;s next 100 million entrepreneurs.
            </p>
          </div>

          {/* Link columns */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32, marginBottom: 40 }}>
            {[
              { col: "Product", links: ["Features", "Pricing", "Changelog", "Roadmap", "API Docs"] },
              { col: "Company", links: ["About Us", "Blog", "Careers", "Press Kit", "Contact"] },
              { col: "Legal", links: ["Privacy Policy", "Terms of Service", "Cookie Policy", "GDPR"] },
            ].map(({ col, links }) => (
              <div key={col}>
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#1E3A5F", margin: "0 0 14px" }}>{col}</p>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                  {links.map((l) => (
                    <li key={l}>
                      <a href="#" style={{ fontSize: 13, color: "#1E3A5F", textDecoration: "none", transition: "color 0.15s" }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "#94A3B8")}
                        onMouseLeave={(e) => (e.currentTarget.style.color = "#1E3A5F")}
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.04)", fontSize: 11, color: "#1E3A5F" }}>
            <p style={{ margin: 0 }}>© 2025 AIBharat. All rights reserved.</p>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              {["SOC 2 Compliant", "ISO 27001", "Made in India 🇮🇳"].map((badge) => (
                <div key={badge} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <CheckCircle2 size={10} color="#16A34A" />
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes dotBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
      `}</style>
      {/* Waitlist Modal */}
      <Dialog open={waitlistOpen} onOpenChange={setWaitlistOpen}>
        <DialogContent style={{ background: "#080D1A", border: "1px solid rgba(255,255,255,0.08)", color: "#E2E8F0" }}>
          <DialogHeader>
            <DialogTitle style={{ color: "#F8FAFC", fontSize: 20, fontWeight: 800 }}>Join Aetrix Waitlist</DialogTitle>
            <DialogDescription style={{ color: "#64748B" }}>
              Be the first to access AIBharat Business Engine. Fill out the form below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleWaitlistSubmit} style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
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
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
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
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="bizType" style={{ color: "#94A3B8" }}>Business Type</Label>
                <select 
                  id="bizType" 
                  value={waitlistBizType} 
                  onChange={(e) => setWaitlistBizType(e.target.value)}
                  style={{ background: "#080D1A", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "8px 12px", color: "#F8FAFC", fontSize: 13 }}
                >
                  <option value="Restaurant">Restaurant</option>
                  <option value="Solopreneur">Solopreneur</option>
                  <option value="Startup">Startup</option>
                  <option value="Marketing Agency">Marketing Agency</option>
                  <option value="Small Business">Small Business</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Label htmlFor="lang" style={{ color: "#94A3B8" }}>Language</Label>
                <select 
                  id="lang" 
                  value={waitlistLang} 
                  onChange={(e) => setWaitlistLang(e.target.value)}
                  style={{ background: "#080D1A", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "8px 12px", color: "#F8FAFC", fontSize: 13 }}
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
            <DialogFooter style={{ marginTop: 8 }}>
              <Button 
                type="submit" 
                disabled={submittingWaitlist}
                style={{ background: "linear-gradient(135deg,#1D4ED8,#3B82F6)", color: "#fff", fontWeight: 600, borderRadius: 999, width: "100%", border: "none" }}
              >
                {submittingWaitlist ? "Joining..." : "Join Waitlist Now"}
              </Button>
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
    <div
      style={{
        width: "44%",
        padding: "20px",
        borderRadius: 20,
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {icon}
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9", margin: 0, lineHeight: 1.4 }}>{title}</p>
          {subtitle && <p style={{ fontSize: 11, color: subtitleColor, margin: "2px 0 0", fontWeight: 600 }}>{subtitle}</p>}
        </div>
      </div>
      <p style={{ fontSize: 12, color: "#334155", margin: 0, lineHeight: 1.7 }}>{desc}</p>
    </div>
  );
}
