import { useEffect, useMemo, useState } from "react";
import weddingImg from "../assets/images/service_wedding_cinema_1798104426551.jpg";
import commercialImg from "../assets/images/service_commercial_studio_1798104427130.jpg";
import realEstateImg from "../assets/images/service_realestate_drone_1798104425757.jpg";
import conferenceImg from "../assets/images/service_conference_event_1798104425426.jpg";
import portraitImg from "../assets/images/service_portrait_studio_1798104425811.jpg";
import foodImg from "../assets/images/service_food_hospitality_1798104426608.jpg";

const SERVICE_CATEGORIES = [
  { id: "all", en: "All services", so: "Dhammaan" },
  { id: "events", en: "Events & Weddings", so: "Aroos & Shirar" },
  { id: "commercial", en: "Commercial & Brands", so: "Ganacsi & Xayeysiis" },
  { id: "aerial", en: "Drone & Property", so: "Drone & Guryo" },
  { id: "portraits", en: "Portraits & Studio", so: "Sawirro & Istuudiyo" },
];

const SERVICES_LIST = [
  {
    id: "weddings-henna",
    number: "01",
    category: "events",
    specialty: "events",
    featured: true,
    image: weddingImg,
    startingPrice: 240,
    cities: "Hargeisa · Berbera · Burco · Borama",
    turnaround: { en: "5 days delivery", so: "5 maalmood gudahood" },
    en: {
      kicker: "Events",
      title: "Weddings & henna nights",
      shortDesc:
        "Full-day photo and 4K highlight film teams experienced in Somali wedding traditions, family portraits, and discreet private galleries.",
      fullDesc:
        "From morning preparations and nikah ceremonies to late-evening receptions and henna nights, our verified teams capture natural emotion without interrupting your celebration. Multi-camera setups and backup audio keep every speech and toast safe.",
      deliverables: [
        "Full-day photo and 4K video coverage",
        "2–3 minute cinematic highlight film",
        "80+ color-graded high-res photos",
        "Private online gallery with easy sharing",
        "Backup camera operator option",
      ],
      cta: "Browse wedding pros",
    },
    so: {
      kicker: "Munaasabad",
      title: "Aroosyada & habeenka xinnaha",
      shortDesc:
        "Kooxo khibrad u leh aroosyada Soomaalida, habeenka xinnaha, sawirro qoys oo qurux badan, iyo album gaar ah oo la ilaaliyo.",
      fullDesc:
        "Laga bilaabo diyaar-garowga subaxdii iyo nikaaxa ilaa xafladda fiidkii iyo habeenka xinnaha, xirfadlayaasheenna la hubiyey waxay u duubaan dareenka dabiiciga ah si xirfad sare leh oo aan carqaladaynayn xafladdaada.",
      deliverables: [
        "Duubis maalin buuxda (sawir & muuqaal 4K)",
        "Filim kooban oo 2–3 daqiiqo ah",
        "80+ sawir oo tayo sare leh oo la habeeyey",
        "Gallery gaar ah oo online ah",
        "Ikhtiyaarka kaamiro-qaade labaad",
      ],
      cta: "Eeg khubarada arooska",
    },
  },
  {
    id: "commercial-campaigns",
    number: "02",
    category: "commercial",
    specialty: "videography",
    featured: false,
    image: commercialImg,
    startingPrice: 310,
    cities: "Hargeisa · Borama · Burco",
    turnaround: { en: "72 hours delivery", so: "72 saacadood gudahood" },
    en: {
      kicker: "Commercial",
      title: "Business & product campaigns",
      shortDesc:
        "Studio-lit product photography, launch commercials, and sharp promotional visuals tailored for shops, telecoms, and growing brands.",
      fullDesc:
        "Give your storefront or new product launch a clean commercial look. Our filmmakers bring Aputure softbox lighting, cinema lenses, and clean art direction to shoot both landscape ads and vertical Reels in one efficient session.",
      deliverables: [
        "60-second hero commercial edit",
        "3 vertical cuts for Instagram & TikTok",
        "Studio-lit product hero stills",
        "Color grading and clean sound mix",
        "Full commercial usage rights",
      ],
      cta: "Browse commercial pros",
    },
    so: {
      kicker: "Ganacsi",
      title: "Xayeysiinta & ololaha ganacsiga",
      shortDesc:
        "Sawirrada alaabta ee nalalka istuudiyaha, xayeysiisyo furitaan, iyo muuqaallo u diyaarsan dukaamada iyo shirkadaha waaweyn.",
      fullDesc:
        "Sii ganacsigaaga iyo alaabtaada cusub muuqaal xirfadeed oo soo jiidasho leh. Kooxuhu waxay keenaan nalal istuudiyo iyo muraayado casri ah si hal fadhi loogu diyaariyo xayeysiis iyo Reels toosan.",
      deliverables: [
        "Muuqaal xayeysiis ah oo 60 ilbiriqsi ah",
        "3 muuqaal oo toosan (Instagram & TikTok)",
        "Sawirrada alaabta oo nalka lagu habeeyey",
        "Midab-saxid iyo cod-dheellitir heer sare",
        "Xuquuqda xayeysiinta oo buuxda",
      ],
      cta: "Eeg khubarada ganacsiga",
    },
  },
  {
    id: "realestate-aerial",
    number: "03",
    category: "aerial",
    specialty: "drone",
    featured: false,
    image: realEstateImg,
    startingPrice: 220,
    cities: "Berbera · Hargeisa · Borama",
    turnaround: { en: "48 hours delivery", so: "48 saacadood gudahood" },
    en: {
      kicker: "Aerial",
      title: "Real estate & coastal drone tours",
      shortDesc:
        "Golden-hour aerial videos, stabilized interior walkthroughs, and exterior architecture photography for villas, hotels, and estates.",
      fullDesc:
        "Help buyers and investors appreciate the scale and location of every property. Licensed pilots fly 4K and 5.1K cinema drones across Berbera coast, new Hargeisa residential estates, and commercial compounds.",
      deliverables: [
        "4K/5.1K aerial drone video sequence",
        "20 graded exterior & twilight photos",
        "Stabilized interior walkthrough cut",
        "Vertical property teaser for social media",
      ],
      cta: "Explore drone pros",
    },
    so: {
      kicker: "Hawada Sare",
      title: "Guryaha & duubista drone-ka",
      shortDesc:
        "Muuqaallo hawada sare ah oo qorrax-dhaca, sawirro dhismayaal, iyo muuqaallo socod gudaha ah ee guryaha iyo hoteellada.",
      fullDesc:
        "U muuji iibsadayaasha iyo maalgashadayaasha ballaca iyo quruxda dhismahaaga. Duuliyeyaal khibrad leh ayaa ku duuba drone 4K/5.1K xeebaha Berbera iyo xaafadaha cusub ee Hargeisa.",
      deliverables: [
        "Muuqaal drone 4K/5.1K oo siman",
        "20 sawir oo bannaanka & guryaha ah",
        "Muuqaal socod gudaha ah",
        "Muuqaal kooban oo baraha bulshada ah",
      ],
      cta: "Eeg khubarada drone-ka",
    },
  },
  {
    id: "corporate-conferences",
    number: "04",
    category: "events",
    specialty: "events",
    featured: false,
    image: conferenceImg,
    startingPrice: 240,
    cities: "Hargeisa · Burco · Berbera",
    turnaround: { en: "72 hours delivery", so: "72 saacadood gudahood" },
    en: {
      kicker: "Corporate",
      title: "Conferences & public summits",
      shortDesc:
        "Reliable two-person media coverage for NGO forums, university symposiums, exhibitions, and corporate launches with wireless stage audio.",
      fullDesc:
        "Document every keynote speaker, panel discussion, and networking highlight with fast turnaround so your communications team can publish press recaps while the event is still making headlines.",
      deliverables: [
        "2-person photo and video crew",
        "Clean wireless audio from stage mixer",
        "Same-day press selection (15 photos)",
        "Full event recap film & speaker clips",
      ],
      cta: "Browse event teams",
    },
    so: {
      kicker: "Shirar",
      title: "Shirarka & munaasabadaha shirkadaha",
      shortDesc:
        "Koox laba qof ah oo sawir iyo muuqaal ka duubta shirarka hay’adaha, bandhigyada, iyo furitaannada oo leh cod wireless ah.",
      fullDesc:
        "Diiwaangeli khudbad kasta, dood-cilmiyeed, iyo kulannada muhiimka ah adigoo helaya sawirro degdeg ah isla maalintaas si aad ugu faafiso warbaahinta iyo baraha bulshada.",
      deliverables: [
        "Koox 2 qof ah (sawir & muuqaal)",
        "Cod nadiif ah oo stage-ka laga qaaday",
        "15 sawir oo saxaafadeed isla maalintaas",
        "Filim kooban oo shirka oo dhan ah",
      ],
      cta: "Eeg kooxaha shirarka",
    },
  },
  {
    id: "portraits-graduation",
    number: "05",
    category: "portraits",
    specialty: "photography",
    featured: false,
    image: portraitImg,
    startingPrice: 150,
    cities: "Hargeisa · Borama · Burco",
    turnaround: { en: "48 hours delivery", so: "48 saacadood gudahood" },
    en: {
      kicker: "Portraits",
      title: "Graduation, family & headshots",
      shortDesc:
        "Natural-light studio sessions and outdoor portraits crafted for university graduations, executive profiles, and family keepsakes.",
      fullDesc:
        "Relaxed direction, flattering soft lighting, and true-to-life skin tone editing. Book a 2-hour individual portrait session or bring the whole family for timeless framed prints.",
      deliverables: [
        "2-hour studio or outdoor location session",
        "25 retouched high-resolution portraits",
        "Outfit change time included",
        "Private online download gallery",
      ],
      cta: "Browse photographers",
    },
    so: {
      kicker: "Sawirro",
      title: "Qalin-jabin, qoys & sawirro gaar ah",
      shortDesc:
        "Fadhiyo istuudiyo oo nal dabiici ah leh iyo sawirro dibadda ah oo loogu talagalay qalin-jabinta, madaxda, iyo xusuusta qoyska.",
      fullDesc:
        "Hagaajin dabacsan, iftiin qurux badan, iyo tafatir dabiici ah. Ballanso fadhi 2 saacadood ah adiga kaligaa ama la kaalay qoyska oo dhan.",
      deliverables: [
        "Fadhi 2 saacadood ah (istuudiyo ama dibad)",
        "25 sawir oo la qurxiyey oo HD ah",
        "Wakhti dhar-beddelasho oo ku jira",
        "Gallery gaar ah oo aad ka soo dejisato",
      ],
      cta: "Eeg sawirqaadeyaasha",
    },
  },
  {
    id: "food-hospitality",
    number: "06",
    category: "commercial",
    specialty: "photography",
    featured: false,
    image: foodImg,
    startingPrice: 160,
    cities: "Hargeisa · Berbera · Borama",
    turnaround: { en: "48 hours delivery", so: "48 saacadood gudahood" },
    en: {
      kicker: "Hospitality",
      title: "Restaurants, cafés & food media",
      shortDesc:
        "Appetizing menu photography, steamy pour-over reels, and interior ambiance shots built for menus, delivery apps, and Instagram.",
      fullDesc:
        "Stand out on food delivery apps and social feeds with crisp lighting and natural food styling. We photograph signature dishes, coffee craft, and warm dining spaces efficiently during off-peak hours.",
      deliverables: [
        "30 menu & lifestyle photos",
        "2 vertical dining ambiance Reels",
        "Natural table styling guidance",
        "Sized exports for web & delivery apps",
      ],
      cta: "Browse food creators",
    },
    so: {
      kicker: "Martigelin",
      title: "Makhaayadaha, kafee & cuntada",
      shortDesc:
        "Sawirrada menu-ga oo soo jiidasho leh, muuqaallada qaxwaha & cuntada, iyo sawirrada quruxda goobta ee Instagram.",
      fullDesc:
        "Ka dhex muuqo baraha bulshada iyo app-yada dalabka cuntada adigoo isticmaalaya sawirro nadiif ah oo muujinaya tayada cuntadaada iyo jawiga makhaayadda.",
      deliverables: [
        "30 sawir oo menu & goobta ah",
        "2 muuqaal oo Reels ah (baraha bulshada)",
        "Hagaajinta habaynta miiska",
        "Cabirro diyaar u ah website & apps",
      ],
      cta: "Eeg sawirqaadeyaasha",
    },
  },
  {
    id: "social-reels-day",
    number: "07",
    category: "commercial",
    specialty: "videography",
    featured: false,
    image: null,
    iconType: "reels",
    startingPrice: 180,
    cities: "Hargeisa · Berbera · Burco · Borama",
    turnaround: { en: "24–48h delivery", so: "24–48 saac gudahood" },
    en: {
      kicker: "Short-form",
      title: "Social Reels & content days",
      shortDesc:
        "Batch-film a full month of crisp vertical videos for TikTok, Instagram Reels, and YouTube Shorts in one structured half-day shoot.",
      fullDesc:
        "Ideal for clinics, boutiques, realtors, and creators who need consistent weekly posts. We arrive with a gimbal, lapel mics, and a clear shot list to film 6–10 vertical hooks in under 4 hours.",
      deliverables: [
        "Half-day gimbal & wireless mic shoot",
        "6 edited vertical Reels with captions",
        "Raw clip backup folder",
        "Fast 24–48 hour delivery",
      ],
      cta: "Browse Reel makers",
    },
    so: {
      kicker: "Reels & TikTok",
      title: "Muuqaallada baraha bulshada",
      shortDesc:
        "Hal maalin gudaheed ku duub hal bil oo muuqaallo toosan ah oo loogu talagalay TikTok, Instagram Reels, iyo YouTube Shorts.",
      fullDesc:
        "Ku habboon rugaha caafimaadka, dukaamada dharka, iyo ganacsiyada raba qoraallo joogto ah. Waxaan keenaynaa gimbal iyo makarafoon wireless ah si loo duubo 6–10 muuqaal.",
      deliverables: [
        "Duubis nus-maalin ah (gimbal & cod)",
        "6 Reels oo la tafatiray oo qoraal leh",
        "Kaydka muuqaallada asalka ah",
        "Geyn degdeg ah (24–48 saac)",
      ],
      cta: "Eeg filim-duubayaasha",
    },
  },
  {
    id: "construction-drone",
    number: "08",
    category: "aerial",
    specialty: "drone",
    featured: false,
    image: null,
    iconType: "drone",
    startingPrice: 260,
    cities: "Berbera · Hargeisa · Burco",
    turnaround: { en: "48 hours delivery", so: "48 saacadood gudahood" },
    en: {
      kicker: "Infrastructure",
      title: "Construction & site tracking",
      shortDesc:
        "Repeatable monthly aerial progress reports, land boundary overviews, and warehouse site photography for developers and contractors.",
      fullDesc:
        "Keep overseas investors and project managers informed with consistent GPS-matched drone flight paths comparing progress month by month.",
      deliverables: [
        "GPS-locked repeatable flight angles",
        "High-resolution site panorama & map stills",
        "Short stakeholder progress video",
        "Optional monthly retainer (-15%)",
      ],
      cta: "Explore drone pilots",
    },
    so: {
      kicker: "Dhismayaal",
      title: "La-socodka dhismaha & dhulka",
      shortDesc:
        "Warbixinno muuqaal hawada sare ah oo bishiiba mar la duubo oo loogu talagalay shirkadaha dhismaha, bakhaarrada, iyo dhul-iibiyeyaasha.",
      fullDesc:
        "La wadaag maalgashadayaasha dibadda iyo maamulayaasha mashruuca horumarka dhismaha adigoo isticmaalaya xaglo drone oo isku mid ah bil kasta.",
      deliverables: [
        "Duulimaad GPS ah oo bil kasta la mid ah",
        "Sawirro waaweyn oo dhulka iyo goobta ah",
        "Muuqaal kooban oo warbixin ah",
        "Qorshe bille ah oo -15% qiimo dhimis leh",
      ],
      cta: "Eeg duuliyeyaasha drone-ka",
    },
  },
  {
    id: "livestream-podcast",
    number: "09",
    category: "portraits",
    specialty: "videography",
    featured: false,
    image: null,
    iconType: "podcast",
    startingPrice: 200,
    cities: "Hargeisa · Borama",
    turnaround: { en: "Same day / 48h", so: "Isla maalinta / 48 saac" },
    en: {
      kicker: "Broadcast",
      title: "Podcasts & live streaming",
      shortDesc:
        "Multi-angle video podcasts, executive interviews, and dependable YouTube/Facebook live streams with clean broadcast audio.",
      fullDesc:
        "Turn conversations into authority content. Our crew sets up dual cameras, boom/lavalier mics, and reliable lighting at your office or partner studio—plus live switching for town halls and launches.",
      deliverables: [
        "2-camera interview or podcast setup",
        "Multi-track 24-bit audio recording",
        "Full episode edit + 3 highlight clips",
        "Optional YouTube / Facebook live stream",
      ],
      cta: "Browse video pros",
    },
    so: {
      kicker: "Baahin Toos ah",
      title: "Podcasts & live streaming",
      shortDesc:
        "Duubista podcast-ka oo laba kaamiro ah, waraysiyada ganacsiga, iyo baahin toos ah oo YouTube/Facebook ah oo cod nadiif ah leh.",
      fullDesc:
        "U beddel sheekooyinka iyo doodaha muuqaallo tayo sare leh. Kooxuhu waxay xafiiskaaga ku diyaariyaan laba kaamiro, nalal, iyo cod heer sare ah.",
      deliverables: [
        "Habayn laba kaamiro ah (podcast/waraysi)",
        "Duubis cod 24-bit oo nadiif ah",
        "Tafatirka qaybta oo dhan + 3 clips",
        "Ikhtiyaarka live streaming (YT/FB)",
      ],
      cta: "Eeg khubarada muuqaalka",
    },
  },
];

const WORKFLOW_STEPS = {
  en: [
    {
      num: "01",
      title: "Share your occasion",
      desc: "Pick a service category or ask the AI Matchmaker for fast recommendations.",
    },
    {
      num: "02",
      title: "Select a verified pro",
      desc: "Compare real showreels, gear lists, transparent rates, and verified reviews.",
    },
    {
      num: "03",
      title: "Reserve your date",
      desc: "Lock in your booking easily with Zaad/eDahab (63/656249555) or call 63/657747744.",
    },
    {
      num: "04",
      title: "Shoot & receive fast",
      desc: "On-time coverage with backup guarantee and crisp edited delivery within 48–72 hours.",
    },
  ],
  so: [
    {
      num: "01",
      title: "Sheeg munaasabaddaada",
      desc: "Dooro qaybta adeegga ama weydii AI Matchmaker si uu kuugu soo saaro qof ku habboon.",
    },
    {
      num: "02",
      title: "Dooro xirfadle la hubiyey",
      desc: "Isbarbardhig muuqaalladooda, qalabka, qiimaha cad, iyo faallooyinka macaamiisha.",
    },
    {
      num: "03",
      title: "Xaqiiji maalintaada",
      desc: "Si fudud ugu xidh ballantaada Zaad/eDahab (63/656249555) ama wac 63/657747744.",
    },
    {
      num: "04",
      title: "Duubis & geyn degdeg ah",
      desc: "Adeeg wakhtigiisa ku yimaada oo leh dammaanad beddel iyo geyn 48–72 saacadood gudahood.",
    },
  ],
};

const PAGE_COPY = {
  en: {
    back: "← Back to home",
    eyebrow: "Services Directory",
    title: "Services for every occasion",
    subtitle:
      "From intimate family celebrations to multi-day corporate summits and aerial drone tours, explore 9 specialized production services delivered by verified local creators.",
    stats: [
      { val: "9", lbl: "Production services" },
      { val: "4", lbl: "Cities covered" },
      { val: "48–72h", lbl: "Typical turnaround" },
    ],
    fromLabel: "From",
    viewDetails: "View details",
    workflowTitle: "How every booking works",
    workflowSub: "A calm, predictable workflow from brief to final gallery.",
    modalDeliverables: "What is typically included",
    modalEstBtn: "Customize in estimator",
    modalCities: "Coverage",
    modalTurnaround: "Turnaround",
    modalStart: "Starting at",
    close: "Close",
  },
  so: {
    back: "← Ku noqo bogga hore",
    eyebrow: "Qaybaha Adeegyada",
    title: "Adeegyo ku habboon munaasabad kasta",
    subtitle:
      "Laga bilaabo xafladaha qoyska ilaa shirarka waaweyn iyo duubista drone-ka, saham 9 adeeg oo takhasus leh oo ay fuliyaan xirfadlayaal la hubiyey.",
    stats: [
      { val: "9", lbl: "Adeegyo duubis" },
      { val: "4", lbl: "Magaalo" },
      { val: "48–72 saac", lbl: "Waqtiga geynta" },
    ],
    fromLabel: "Laga bilaabo",
    viewDetails: "Faahfaahin",
    workflowTitle: "Sida ballan kasta u shaqayso",
    workflowSub:
      "Nidaam cad oo fudud laga bilaabo dalabka ilaa helitaanka shaqada.",
    modalDeliverables: "Waxa badanaa ku jira",
    modalEstBtn: "Ku habeey xisaabiyaha",
    modalCities: "Magaalooyinka",
    modalTurnaround: "Waqtiga geynta",
    modalStart: "Qiimaha bilowga",
    close: "Xidh",
  },
};

function SpecialistIcon({ type }) {
  if (type === "drone") {
    return (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 7h4m6 0h4M7 7v2m10-2v2" />
        <rect x="8" y="10" width="8" height="4" rx="1.5" />
        <path d="M10 14l-2 4m6-4l2 4" />
        <circle cx="5" cy="7" r="2.2" />
        <circle cx="19" cy="7" r="2.2" />
      </svg>
    );
  }
  if (type === "podcast") {
    return (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" />
      </svg>
    );
  }
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6" y="3" width="12" height="18" rx="2.5" />
      <polygon points="10,9 15,12 10,15" />
    </svg>
  );
}

export function ServicesPage({ lang = "en", onNavigate, onFilterCreators }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeService, setActiveService] = useState(null);

  const t = PAGE_COPY[lang] || PAGE_COPY.en;
  const workflow = WORKFLOW_STEPS[lang] || WORKFLOW_STEPS.en;

  const visibleServices = useMemo(() => {
    if (activeCategory === "all") return SERVICES_LIST;
    return SERVICES_LIST.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const photoServices = visibleServices.filter((s) => Boolean(s.image));
  const studioServices = visibleServices.filter((s) => !s.image);

  useEffect(() => {
    if (!activeService) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActiveService(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeService]);

  const goCreators = (specialty = "all", city = "all") => {
    if (onFilterCreators) {
      onFilterCreators({ specialty, city });
    }
    setActiveService(null);
    onNavigate("/creators");
  };

  return (
    <section id="categories" className="subpage-section srv-page">
      <div className="container">
        <a
          href="/"
          className="subpage-back-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("/");
          }}
        >
          {t.back}
        </a>

        {/* Editorial Hero Row */}
        <header className="srv-hero">
          <div className="srv-hero-copy">
            <span className="directory-eyebrow">
              <span className="directory-eyebrow-dot" aria-hidden="true" />
              {t.eyebrow}
            </span>
            <h1 className="srv-page-title">{t.title}</h1>
            <p className="section-desc">{t.subtitle}</p>
          </div>

          <div className="srv-kpi-row" aria-label="Services summary">
            {t.stats.map((item) => (
              <div key={item.lbl} className="srv-kpi-item">
                <strong>{item.val}</strong>
                <span>{item.lbl}</span>
              </div>
            ))}
          </div>
        </header>

        {/* Interactive Category Filter Bar */}
        <div
          className="srv-filter-bar"
          role="tablist"
          aria-label="Filter services by category"
        >
          {SERVICE_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            const count =
              cat.id === "all"
                ? SERVICES_LIST.length
                : SERVICES_LIST.filter((s) => s.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`srv-filter-btn ${isSelected ? "is-active" : ""}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span>{cat[lang] || cat.en}</span>
                <span className="srv-filter-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Visual Photography Bento Grid */}
        {photoServices.length > 0 && (
          <div
            className={`srv-bento-grid ${activeCategory === "all" ? "is-all" : ""}`}
          >
            {photoServices.map((srv, idx) => {
              const copyItem = srv[lang] || srv.en;
              const isWide = activeCategory === "all" && idx === 0;
              return (
                <article
                  key={srv.id}
                  className={`srv-photo-card ${isWide ? "is-wide" : ""}`}
                  onClick={() => setActiveService(srv)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveService(srv);
                    }
                  }}
                >
                  <div className="srv-photo-fallback" aria-hidden="true" />
                  <img
                    src={srv.image}
                    alt={copyItem.title}
                    referrerPolicy="no-referrer"
                    loading={idx < 2 ? "eager" : "lazy"}
                    className="srv-photo-img"
                  />
                  <div className="srv-photo-scrim" aria-hidden="true" />

                  <div className="srv-photo-content">
                    <div className="srv-meta-line">
                      <span>
                        {srv.number}. {copyItem.kicker}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.fromLabel} ${srv.startingPrice}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{srv.turnaround[lang] || srv.turnaround.en}</span>
                    </div>
                    <h2>{copyItem.title}</h2>
                    <p>{copyItem.shortDesc}</p>
                    <div className="srv-card-actions">
                      <span className="srv-inline-cta">
                        {t.viewDetails} <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Specialist Studio & Media Services (Clean Typographic Cards) */}
        {studioServices.length > 0 && (
          <div className="srv-studio-grid">
            {studioServices.map((srv) => {
              const copyItem = srv[lang] || srv.en;
              return (
                <article
                  key={srv.id}
                  className="srv-studio-card"
                  onClick={() => setActiveService(srv)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveService(srv);
                    }
                  }}
                >
                  <div className="srv-studio-top">
                    <div className="srv-studio-icon">
                      <SpecialistIcon type={srv.iconType} />
                    </div>
                    <span className="srv-studio-price">
                      {t.fromLabel} ${srv.startingPrice}
                    </span>
                  </div>

                  <div className="srv-meta-line srv-meta-muted">
                    <span>
                      {srv.number}. {copyItem.kicker}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{srv.turnaround[lang] || srv.turnaround.en}</span>
                  </div>

                  <h3>{copyItem.title}</h3>
                  <p>{copyItem.shortDesc}</p>

                  <div className="srv-studio-foot">
                    <span className="srv-studio-cities">{srv.cities}</span>
                    <span className="srv-inline-cta-dark">
                      {t.viewDetails} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 4-Step Production Workflow */}
        <section
          className="srv-workflow-section"
          aria-labelledby="srv-workflow-title"
        >
          <div className="section-header-left">
            <h2 id="srv-workflow-title">{t.workflowTitle}</h2>
            <p className="section-desc">{t.workflowSub}</p>
          </div>
          <div className="srv-workflow-grid">
            {workflow.map((step) => (
              <div key={step.num} className="srv-workflow-item">
                <span className="srv-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Interactive Service Detail Modal */}
      {activeService &&
        (() => {
          const copyItem = activeService[lang] || activeService.en;
          return (
            <div
              className="modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label={copyItem.title}
              onClick={() => setActiveService(null)}
            >
              <div
                className="modal-panel srv-modal-panel"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-header">
                  <div>
                    <div className="srv-meta-line srv-meta-muted">
                      <span>
                        {activeService.number}. {copyItem.kicker}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeService.turnaround[lang] ||
                          activeService.turnaround.en}
                      </span>
                    </div>
                    <h3 className="srv-modal-title">{copyItem.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="modal-close"
                    aria-label={t.close}
                    onClick={() => setActiveService(null)}
                  >
                    ×
                  </button>
                </div>

                <div className="modal-content">
                  {activeService.image && (
                    <div className="srv-modal-media">
                      <img
                        src={activeService.image}
                        alt={copyItem.title}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  <p className="srv-modal-desc">{copyItem.fullDesc}</p>

                  <div className="srv-modal-facts">
                    <div>
                      <span className="srv-fact-label">{t.modalStart}</span>
                      <strong>${activeService.startingPrice}</strong>
                    </div>
                    <div>
                      <span className="srv-fact-label">
                        {t.modalTurnaround}
                      </span>
                      <strong>
                        {activeService.turnaround[lang] ||
                          activeService.turnaround.en}
                      </strong>
                    </div>
                    <div>
                      <span className="srv-fact-label">{t.modalCities}</span>
                      <strong>{activeService.cities}</strong>
                    </div>
                  </div>

                  <div className="srv-modal-list-block">
                    <div className="srv-fact-label">{t.modalDeliverables}</div>
                    <ul className="srv-deliverables-list">
                      {copyItem.deliverables.map((d) => (
                        <li key={d}>
                          <span className="pkg-check" aria-hidden="true">
                            ✓
                          </span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="srv-modal-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => goCreators(activeService.specialty, "all")}
                    >
                      <span>{copyItem.cta}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setActiveService(null);
                        onNavigate("/estimator");
                      }}
                    >
                      {t.modalEstBtn}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </section>
  );
}

/*
Comment 1 - Sahan Project
Comment 2 - Frontend Development
Comment 3 - Backend Development
Comment 4 - Software Engineering
Comment 5 - React Development
Comment 6 - JavaScript Programming
Comment 7 - Node.js Development
Comment 8 - Express.js Development
Comment 9 - MongoDB Database
Comment 10 - API Integration
Comment 11 - Project Structure
Comment 12 - Clean Code
Comment 13 - Code Organization
Comment 14 - User Interface
Comment 15 - User Experience
Comment 16 - Responsive Design
Comment 17 - Website Development
Comment 18 - Web Application
Comment 19 - Git Version Control
Comment 20 - GitHub Repository
Comment 21 - Source Code
Comment 22 - VS Code Editor
Comment 23 - NPM Installation
Comment 24 - Vite Development Server
Comment 25 - Component Development
Comment 26 - Reusable Components
Comment 27 - State Management
Comment 28 - Event Handling
Comment 29 - Form Validation
Comment 30 - Error Handling
Comment 31 - Debugging Process
Comment 32 - Performance Optimization
Comment 33 - Database Connection
Comment 34 - Data Management
Comment 35 - CRUD Operations
Comment 36 - REST API
Comment 37 - HTTP Requests
Comment 38 - Authentication
Comment 39 - Authorization
Comment 40 - User Management
Comment 41 - Project Testing
Comment 42 - Code Review
Comment 43 - Feature Development
Comment 44 - Bug Fixing
Comment 45 - Branch Management
Comment 46 - Git Commit
Comment 47 - Git Push
Comment 48 - GitHub Repository Management
Comment 49 - Project Documentation
Comment 50 - Sahan Project Development Completed
*/
