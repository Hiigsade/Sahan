import { useEffect, useRef, useState } from "react";
import { creators as fallbackCreators, shootPresets } from "../data/sahanData";
import { apiUrl } from "../lib/api";
import { VerifiedBadge } from "./CreatorCard";
import { SahanMark } from "./SahanLogo";

// Provides bilingual text for the AI Matchmaker interface.
const aiCopy = {
  en: {
    launcher: "AI Matchmaker",
    title: "Sahan AI Matchmaker",
    subtitle: "Guided matching · Text or voice",
    welcome:
      "Hi! Say hello or tell me you need a cameraman, and I will ask 3 quick questions to match you with the best Sahan creator.",
    placeholder: "Type your message or answer...",
    send: "Send",
    book: "View & book",
    resetChat: "New chat",
    closeChat: "Close AI Matchmaker",
    micLabel: "Record voice message",
    stopSend: "Send voice",
    cancelRec: "Cancel",
    voiceNoteLabel: "Voice message",
    micDenied:
      "Microphone access was denied or is unavailable in this browser.",
    error: "Could not reach the AI matchmaker right now. Please try again.",
    topMatch: "Top match",
    otherMatches: "Other great options",
    packageLabel: "Package",
    estLabel: "Est.",
    verified: "Verified by Sahan",
    matchAgain: "Match again",
    continueBtn: "Continue",
    prompts: [
      "Hi, I need a cameraman",
      "I need a wedding photographer",
      "I need a drone shoot",
    ],
    q1Title: "Question 1 of 3 · Where are you located?",
    q1CustomPlaceholder: "Enter your city or town...",
    q1CustomLabel: "Enter your location",
    q2Title: "Question 2 of 3 · What is your budget?",
    q2CustomPlaceholder: "Enter amount in USD (e.g. 250)",
    q2CustomLabel: "Enter custom amount",
    q3Title: "Question 3 of 3 · What shoot type do you need?",
    changeCity: "Try another city",
    higherBudget: "Show all budgets",
  },
  so: {
    launcher: "Caawiyaha AI",
    title: "Caawiyaha Sahan AI",
    subtitle: "Xulasho tallaabo-tallaabo ah · Qoraal ama cod",
    welcome:
      'Salaan! Ii soo qor "Hi waxaan rabaa cameraman" — waxaan ku weydiin doonaa 3 su\'aalood oo kooban si aan markiiba kuugu soo saaro qofka kuugu habboon.',
    placeholder: "Qor fariintaada ama jawaabta...",
    send: "Dir",
    book: "Eeg & ballanso",
    resetChat: "Sheeko cusub",
    closeChat: "Xir Caawiyaha AI",
    micLabel: "Duub cod",
    stopSend: "Dir codka",
    cancelRec: "Jooji",
    voiceNoteLabel: "Farriin cod ah",
    micDenied:
      "Ogolaanshaha makarafoonka waa la diiday ama lagama heli karo biraawsarkan.",
    error: "Caawiyaha AI lama gaari karo hadda. Fadlan mar kale isku day.",
    topMatch: "Ugu habboon",
    otherMatches: "Xulashooyin kale oo fiican",
    packageLabel: "Xirmo",
    estLabel: "Qiyaas",
    verified: "La xaqiijiyey (Sahan)",
    matchAgain: "Mar kale xulo",
    continueBtn: "Sii wad",
    prompts: [
      "Hi, waxaan rabaa cameraman",
      "Waxaan rabaa sawirqaade aroos",
      "Waxaan rabaa duubis drone",
    ],
    q1Title: "Su'aasha 1/3 · Xagee ku nooshahay?",
    q1CustomPlaceholder: "Gali magaalada ama meesha aad joogto...",
    q1CustomLabel: "Gali meesha aad joogto",
    q2Title: "Su'aasha 2/3 · Intee lacag ah ayaad haysataa?",
    q2CustomPlaceholder: "Gali lacagta USD (tusaale: 250)",
    q2CustomLabel: "Gali lacagtaada",
    q3Title: "Su'aasha 3/3 · Noocee duubis ah ayaad u baahan tahay?",
    changeCity: "Beddel magaalada",
    higherBudget: "Dhammaan qiimayaasha",
  },
};

// Returns the available location options for the first matching question.
function getQ1Options(lang) {
  return [
    { key: "A", id: "Hargeisa", label: "Hargeisa", value: "Hargeisa" },
    { key: "B", id: "Berbera", label: "Berbera", value: "Berbera" },
    { key: "C", id: "Burco", label: "Burco", value: "Burco" },
    { key: "D", id: "Borama", label: "Borama", value: "Borama" },
    {
      key: "E",
      id: "custom",
      label: lang === "so" ? "Gali meesha aad joogto" : "Enter your location",
      isCustom: true,
    },
  ];
}

// Returns the available budget options for the second matching question.
function getQ2Options(lang) {
  return [
    {
      key: "A",
      id: "under200",
      label: lang === "so" ? "Ka yar $200" : "Under $200",
      minBudget: 0,
      maxBudget: 199,
    },
    {
      key: "B",
      id: "200to300",
      label: "$200 – $300",
      minBudget: 200,
      maxBudget: 300,
    },
    {
      key: "C",
      id: "300plus",
      label: "$300+",
      minBudget: 300,
      maxBudget: 10000,
    },
    {
      key: "D",
      id: "custom",
      label: lang === "so" ? "Gali lacagtaada ($)" : "Enter custom amount ($)",
      isCustom: true,
    },
  ];
}

// Returns the available photography and video service options.
function getQ3Options(lang) {
  return [
    {
      key: "A",
      id: "photography",
      label:
        lang === "so"
          ? "Sawirqaadis (Portrait / Studio)"
          : "Photography (Portrait / Studio)",
    },
    {
      key: "B",
      id: "events",
      label:
        lang === "so" ? "Aroos & Xaflad (Wedding / Event)" : "Wedding & Event",
    },
    {
      key: "C",
      id: "videography",
      label:
        lang === "so"
          ? "Muuqaal / Xayeysiis (Video / Commercial)"
          : "Video & Commercial",
    },
    {
      key: "D",
      id: "drone",
      label:
        lang === "so"
          ? "Drone & Hawada (Real Estate / Aerial)"
          : "Drone & Real Estate",
    },
  ];
}

// Stores the main cities supported by the Sahan platform.
const KNOWN_CITIES = ["hargeisa", "berbera", "burco", "borama"];

// Maps alternative town names and spellings to their standard names.
const EXTRA_TOWNS = [
  ["gabiley", "Gabiley"],
  ["gebiley", "Gabiley"],
  ["laascaanood", "Laascaanood"],
  ["las anod", "Laascaanood"],
  ["ceerigaabo", "Ceerigaabo"],
  ["erigavo", "Ceerigaabo"],
  ["oodweyne", "Oodweyne"],
  ["wajaale", "Wajaale"],
  ["togwajaale", "Wajaale"],
  ["sheikh", "Sheikh"],
  ["zeila", "Zeila"],
  ["saylac", "Saylac"],
];

// Extracts location, budget, and shoot-type information from the user's message.
function parseInitialClues(rawText) {
  const lower = String(rawText || "").toLowerCase();
  const clues = {
    city: "",
    maxBudget: null,
    budgetLabel: "",
    shootType: "",
  };

  // City detection (4 primary Sahan cities + common surrounding towns)
  if (/\b(hargeisa|hargeysa|hargaysa|hrgs?|harg)\b/.test(lower))
    clues.city = "Hargeisa";
  else if (/\b(berbera|barbara)\b/.test(lower)) clues.city = "Berbera";
  else if (/\b(burco|burao)\b/.test(lower)) clues.city = "Burco";
  else if (/\b(borama|borame|boorama)\b/.test(lower)) clues.city = "Borama";
  else {
    for (const [pattern, label] of EXTRA_TOWNS) {
      if (lower.includes(pattern)) {
        clues.city = label;
        break;
      }
    }
  }

  // Budget detection ($, USD, doolar, bare amounts like "150 qaadnya", ranges, affordable)
  const rangeMatch = lower.match(/\b(\d{2,4})\s*(?:-|to|ilaa)\s*(\d{2,4})\b/);
  const dollarMatch = lower.match(
    /\$\s*(\d{2,4})|(\d{2,4})\s*(?:\$|usd|dollars?|doolar|dolar|qaad\w*|qiimo|qiime|budget|lacag)/,
  );
  const bareNumMatches = [...lower.matchAll(/\b(\d{2,4})\b/g)]
    .map((m) => Number(m[1]))
    .filter(
      (n) =>
        Number.isFinite(n) && n >= 50 && n <= 5000 && !(n >= 2024 && n <= 2030),
    );

  if (rangeMatch) {
    const hi = Number(rangeMatch[2]);
    if (Number.isFinite(hi) && hi >= 50) {
      clues.maxBudget = hi;
      clues.budgetLabel = `$${rangeMatch[1]}–$${hi}`;
    }
  } else if (dollarMatch) {
    const num = Number(dollarMatch[1] || dollarMatch[2]);
    if (Number.isFinite(num) && num >= 50) {
      clues.maxBudget = num;
      clues.budgetLabel = `$${num}`;
    }
  } else if (/under\s*\$?\s*200|ka yar\s*\$?\s*200|below\s*200/.test(lower)) {
    clues.maxBudget = 199;
    clues.budgetLabel = "Under $200";
  } else if (bareNumMatches.length > 0) {
    const num = bareNumMatches[0];
    clues.maxBudget = num;
    clues.budgetLabel = `$${num}`;
  } else if (
    /\b(affordable|cheap|budget-?friendly|jaban|qiimo jaban|raqiis)\b/.test(
      lower,
    )
  ) {
    clues.maxBudget = 199;
    clues.budgetLabel = "Under $200";
  }

  // Shoot type detection (check wedding/event & drone before generic photo/video)
  if (
    /\b(drone|aerials?|hawada|real\s*estate|guryo|guri|dhisme|dhul|property)\b/.test(
      lower,
    )
  ) {
    clues.shootType = "drone";
  } else if (
    /\b(weddings?|aroos\w*|xaflad\w*|xine|henna|events?|conferences?|shir\w*|graduat\w*|qalin\w*|munaasabad\w*|party|birthday|dhalasho)\b/.test(
      lower,
    )
  ) {
    clues.shootType = "events";
  } else if (
    /\b(commercial\w*|xayeysiis\w*|brands?|promo\w*|ads?|films?|filim\w*|videos?|muuqaal\w*|reels?|tiktok|youtube|documentar\w*|duubis\s*ganacsi)\b/.test(
      lower,
    )
  ) {
    clues.shootType = "videography";
  } else if (
    /\b(portraits?|studio|istuudiyo|products?|alaab\w*|fashion|dharka|sawir\w*|photos?|photoshoot|headshots?|studio)\b/.test(
      lower,
    )
  ) {
    clues.shootType = "photography";
  }

  return clues;
}

// Counts how many matching details were detected in the user's message.
function countClues(clues) {
  return (
    (clues.city ? 1 : 0) + (clues.maxBudget ? 1 : 0) + (clues.shootType ? 1 : 0)
  );
}

// Returns the translated label for the selected shoot type.
function getShootLabel(shootId, lang) {
  const found = getQ3Options(lang).find((o) => o.id === shootId);
  return found ? found.label : shootId;
}

// Scores creators according to location, budget, specialty, availability, and rating.
function matchCreatorsFromCatalog(catalog, answers, lang) {
  const cityRaw = (answers.city || "").trim();
  const cityLower = cityRaw.toLowerCase();
  const isKnownCity = KNOWN_CITIES.includes(cityLower);
  const maxBudget = Number(answers.maxBudget) || 10000;
  const shootType = answers.shootType || "";

  const scored = catalog.map((creator) => {
    let score = 0;
    const creatorCityLower = String(creator.city || "").toLowerCase();
    const roleText =
      `${creator.role?.en || ""} ${creator.role?.so || ""} ${creator.bio?.en || ""} ${creator.bio?.so || ""} ${creator.gear || ""}`.toLowerCase();

    const cityMatched = Boolean(cityLower && creatorCityLower === cityLower);
    if (cityMatched) score += 55;

    let shootMatched = false;
    if (shootType === "drone") {
      if (creator.specialty === "drone") {
        score += 55;
        shootMatched = true;
      } else if (/drone|aerial/.test(roleText)) {
        score += 22;
        shootMatched = true;
      }
    } else if (shootType === "events") {
      if (creator.specialty === "events") {
        score += 55;
        shootMatched = true;
      } else if (/wedding|aroos|event|xaflad|conference/.test(roleText)) {
        score += 36;
        shootMatched = true;
      }
    } else if (shootType === "videography") {
      if (creator.specialty === "videography") {
        score += 55;
        shootMatched = true;
      } else if (
        creator.specialty === "events" &&
        /video|cam|fx3|a7s|muuqaal/.test(roleText)
      ) {
        score += 24;
      }
    } else if (shootType === "photography") {
      if (creator.specialty === "photography") {
        score += 55;
        shootMatched = true;
      } else if (/photo|portrait|sawir/.test(roleText)) {
        score += 32;
        shootMatched = true;
      }
    }

    const rate = Number(creator.rate) || 0;
    const withinBudget = rate <= maxBudget;
    if (withinBudget) {
      score += 35;
      if (maxBudget < 10000) {
        // Favor closer value within user's budget rather than tiny mismatch
        score += Math.max(0, 8 - Math.round((maxBudget - rate) / 40));
      }
    } else if (rate <= maxBudget + 45) {
      score += 8;
    } else {
      score -= 22;
    }

    if (creator.availableThisWeek !== false) score += 8;
    score += (Number(creator.rating) || 4.8) * 3;

    return { creator, score, cityMatched, shootMatched, withinBudget };
  });

  scored.sort((a, b) => b.score - a.score);
  const topThree = scored.slice(0, 3);
  const best = topThree[0];

  if (!best) {
    return {
      reply:
        lang === "so"
          ? "Waan ka xunnahay, ma jiro qof la helay hadda."
          : "Sorry, no creators were found right now.",
      creatorIds: [],
      suggestedPackage: null,
      estimatedBudgetUsd: null,
      matchReason: null,
    };
  }

  // Determine best matching package
  let suggestedPackage = null;
  const presetMatch = shootPresets.find((p) => p.specialty === shootType);
  if (presetMatch) {
    suggestedPackage =
      presetMatch.title?.[lang] || presetMatch.title?.en || null;
  } else if (shootType === "photography" || maxBudget < 200) {
    suggestedPackage =
      lang === "so" ? "Fadhi Keliya (Single Session)" : "Single Session";
  }

  const estimatedBudgetUsd =
    Number(best.creator.rate) || presetMatch?.basePrice || null;

  // Concise reason pill
  let matchReason = "";
  if (best.cityMatched && best.shootMatched && best.withinBudget) {
    matchReason =
      lang === "so"
        ? `Xulashada ugu fiican · ${best.creator.city}`
        : `Perfect fit in ${best.creator.city}`;
  } else if (best.cityMatched && best.withinBudget) {
    matchReason =
      lang === "so"
        ? `Ku yaalla ${best.creator.city} · Miisaaniyaddaada`
        : `${best.creator.city} · Fits your budget`;
  } else if (best.shootMatched && best.withinBudget) {
    matchReason =
      lang === "so"
        ? `Khabiir ku habboon · $${best.creator.rate}`
        : `Best specialty & budget match`;
  } else if (best.withinBudget) {
    matchReason =
      lang === "so" ? `Miisaaniyaddaada gudaheeda` : `Within your budget`;
  } else {
    matchReason =
      lang === "so"
        ? `Khabiirka ugu dhow · $${best.creator.rate}`
        : `Closest available specialist`;
  }

  const budgetText =
    answers.budgetLabel || (maxBudget < 10000 ? `$${maxBudget}` : "$300+");
  const shootLabel = getShootLabel(shootType, lang);

  // Builds the matching explanation in the selected language.
  let reply = "";
  if (lang === "so") {
    const locationNote =
      !isKnownCity && cityRaw
        ? ` (${cityRaw} weli xarun kama lihin, laakiin waxaan kuu soo xulnay qofka ugu dhow ee diyaar ah.)`
        : !best.cityMatched && cityRaw
          ? ` (${best.creator.city} ayuu ku sugan yahay laakiin waa qofka ugu habboon nooca duubista iyo miisaaniyaddaada.)`
          : "";
    const budgetNote = !best.withinBudget
      ? ` Qiimaha ugu dhow ee xirfaddan waa $${best.creator.rate}.`
      : "";
    reply = `Waad ku mahadsan tahay! Ku saleysan ${cityRaw || "magaaladaada"}, ${budgetText}, iyo ${shootLabel}, qofka kuugu habboon waa ${best.creator.name} (${best.creator.city}, $${best.creator.rate}).${locationNote}${budgetNote}`;
  } else {
    const locationNote =
      !isKnownCity && cityRaw
        ? ` (We currently serve Hargeisa, Berbera, Burco, and Borama, so here is the closest available match for ${cityRaw}.)`
        : !best.cityMatched && cityRaw
          ? ` (Based in ${best.creator.city}, this is the strongest match for your shoot type and budget.)`
          : "";
    const budgetNote = !best.withinBudget
      ? ` The closest rate for this specialty starts at $${best.creator.rate}.`
      : "";
    reply = `Thanks! Based on ${cityRaw || "your location"}, ${budgetText}, and ${shootLabel}, your best match is ${best.creator.name} (${best.creator.city}, $${best.creator.rate}).${locationNote}${budgetNote}`;
  }

  return {
    reply,
    creatorIds: topThree.map((item) => item.creator.id),
    suggestedPackage,
    estimatedBudgetUsd,
    matchReason,
  };
}

// Converts recorded audio data into a Base64 string for API submission.
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.split(",")[1] || "";
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Converts audio duration from seconds into a minutes-and-seconds display.
function formatDuration(sec) {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
}

// Generates consistent waveform bar heights for the voice message player.
function generateWaveform(seed, count = 24) {
  const bars = [];
  let h = (seed || 7) * 9301 + 49297;
  for (let i = 0; i < count; i += 1) {
    h = (h * 9301 + 49297) % 233280;
    const norm = h / 233280;
    const envelope = Math.sin((i / (count - 1)) * Math.PI);
    const height = Math.round(22 + (norm * 0.68 + envelope * 0.32) * 78);
    bars.push(Math.max(20, Math.min(100, height)));
  }
  return bars;
}

// Displays an audio message with playback, waveform navigation, and duration.
function VoiceNoteBubble({ audioUrl, duration, seed }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration || 0);
  const bars = useRef(generateWaveform(seed)).current;

  // Registers audio events to update playback duration, progress, and completion state.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setTotalDuration(Math.round(audio.duration));
      }
    };
    const onTimeUpdate = () => {
      const dur =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : Math.max(totalDuration, 1);
      setCurrentTime(audio.currentTime);
      setProgress(Math.min(1, Math.max(0, audio.currentTime / dur)));
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
      setCurrentTime(0);
    };

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, [totalDuration]);

  // Toggles voice message playback and updates the playing state.
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  // Moves audio playback to the position represented by the selected waveform bar.
  const handleSeek = (barIndex) => {
    const audio = audioRef.current;
    if (!audio) return;
    const dur =
      Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : totalDuration;
    if (!dur) return;
    const ratio = (barIndex + 0.5) / bars.length;
    audio.currentTime = ratio * dur;
    setProgress(ratio);
  };

  // Renders the voice message player and its interactive waveform.
  return (
    <div className="wa-voice-bubble">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      <button
        type="button"
        className="wa-play-btn"
        onClick={togglePlay}
        aria-label={playing ? "Pause voice message" : "Play voice message"}
      >
        {playing ? (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            style={{ marginLeft: 2 }}
          >
            <path d="M6 4l15 8-15 8V4z" />
          </svg>
        )}
      </button>

      <div className="wa-voice-track">
        <div
          className="wa-waveform"
          role="group"
          aria-label="Voice message waveform"
        >
          {bars.map((height, idx) => {
            const barPos = (idx + 0.5) / bars.length;
            const played = barPos <= progress;
            return (
              <button
                key={idx}
                type="button"
                className={`wa-bar ${played ? "is-played" : ""}`}
                style={{ height: `${height}%` }}
                onClick={() => handleSeek(idx)}
                aria-label={`Jump to ${Math.round(barPos * 100)}%`}
              />
            );
          })}
        </div>
        <div className="wa-meta-row">
          <span className="wa-duration">
            {formatDuration(playing ? currentTime : totalDuration)}
          </span>
          <span className="wa-ticks" aria-label="Delivered">
            ✓✓
          </span>
        </div>
      </div>
    </div>
  );
}

// Main AI Matchmaker component for text-based and voice-based creator recommendations.
export function AiMatchmaker({
  lang = "en",
  creators: liveCreators,
  onSelectCreator,
}) {
  // Controls the chat window, user input, loading, recording, and conversation messages.
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [messages, setMessages] = useState([]);

  // Guided Q1 -> Q2 -> Q3 state
  const [wizardStep, setWizardStep] = useState(null); // 'q1' | 'q2' | 'q3' | 'done' | null
  const [answers, setAnswers] = useState({
    city: "",
    maxBudget: null,
    budgetLabel: "",
    shootType: "",
  });
  const [customLocationOpen, setCustomLocationOpen] = useState(false);
  const [customLocationText, setCustomLocationText] = useState("");
  const [customBudgetOpen, setCustomBudgetOpen] = useState(false);
  const [customBudgetText, setCustomBudgetText] = useState("");

  // Holds references for audio recording, microphone streams, recorded chunks, and audio URLs.
  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const cancelRecordingRef = useRef(false);
  const recordSecondsRef = useRef(0);
  const audioUrlsRef = useRef([]);

  // Selects the current language and creator catalog.
  const t = aiCopy[lang] || aiCopy.en;
  const catalog =
    Array.isArray(liveCreators) && liveCreators.length > 0
      ? liveCreators
      : fallbackCreators;

  // Keeps the latest chat messages visible in the conversation area.
  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [messages, loading, open, customLocationOpen, customBudgetOpen]);

  // Tracks the recording duration while the microphone is active.
  useEffect(() => {
    if (!recording) {
      setRecordSeconds(0);
      recordSecondsRef.current = 0;
      return;
    }
    const timer = setInterval(() => {
      setRecordSeconds((s) => {
        const next = s + 1;
        recordSecondsRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [recording]);

  // Stops microphone tracks and releases temporary audio URLs when the component unmounts.
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      audioUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Clears the current conversation and resets all matching and recording states.
  const resetChat = () => {
    if (recording) {
      cancelRecording();
    }
    audioUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    audioUrlsRef.current = [];
    setMessages([]);
    setInput("");
    setWizardStep(null);
    setAnswers({ city: "", maxBudget: null, budgetLabel: "", shootType: "" });
    setCustomLocationOpen(false);
    setCustomLocationText("");
    setCustomBudgetOpen(false);
    setCustomBudgetText("");
  };

  // Adds the next guided question and its available answer options to the conversation.
  const pushQuestionMessage = (step) => {
    setWizardStep(step);
    setCustomLocationOpen(false);
    setCustomBudgetOpen(false);
    const id = `${step}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const qConfig =
      step === "q1"
        ? { text: t.q1Title, options: getQ1Options(lang) }
        : step === "q2"
          ? { text: t.q2Title, options: getQ2Options(lang) }
          : { text: t.q3Title, options: getQ3Options(lang) };

    setMessages((prev) => [
      ...prev,
      {
        id,
        role: "assistant",
        text: qConfig.text,
        historyText: qConfig.text,
        questionStep: step,
        options: qConfig.options,
        selectedOptionId: null,
      },
    ]);
  };

  // Marks the selected guided question option as answered.
  const markQuestionAnswered = (step, selectedId) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.questionStep === step && !m.selectedOptionId
          ? { ...m, selectedOptionId: selectedId }
          : m,
      ),
    );
  };

  // Removes unanswered question cards from the conversation.
  const removeUnansweredQuestions = () => {
    setMessages((prev) =>
      prev.filter((m) => !(m.questionStep && !m.selectedOptionId)),
    );
  };

  // Calculates creator recommendations after all required answers have been collected.
  const finalizeMatch = (finalAnswers) => {
    setWizardStep("done");
    setLoading(true);
    setTimeout(() => {
      const result = matchCreatorsFromCatalog(catalog, finalAnswers, lang);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: result.reply,
          historyText: result.reply,
          creatorId: result.creatorIds[0] || null,
          creatorIds: result.creatorIds,
          suggestedPackage: result.suggestedPackage,
          estimatedBudgetUsd: result.estimatedBudgetUsd,
          matchReason: result.matchReason,
          isMatchResult: true,
        },
      ]);
      setLoading(false);
    }, 380);
  };

  // Updates the user's answers and displays the next question or matching results.
  const advanceWizard = (nextAnswers) => {
    setAnswers(nextAnswers);
    if (!nextAnswers.city) {
      pushQuestionMessage("q1");
    } else if (!nextAnswers.maxBudget) {
      pushQuestionMessage("q2");
    } else if (!nextAnswers.shootType) {
      pushQuestionMessage("q3");
    } else {
      finalizeMatch(nextAnswers);
    }
  };

  // Processes a selected option from one of the three guided questions.
  const handleSelectOption = (step, option) => {
    if (loading || wizardStep !== step) return;

    if (option.isCustom) {
      if (step === "q1") setCustomLocationOpen(true);
      if (step === "q2") setCustomBudgetOpen(true);
      return;
    }

    markQuestionAnswered(step, option.id);

    if (step === "q1") {
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          text: `${option.key}. ${option.label}`,
          historyText: option.label,
        },
      ]);
      advanceWizard({ ...answers, city: option.value });
    } else if (step === "q2") {
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          text: `${option.key}. ${option.label}`,
          historyText: option.label,
        },
      ]);
      advanceWizard({
        ...answers,
        maxBudget: option.maxBudget,
        budgetLabel: option.label,
      });
    } else if (step === "q3") {
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          text: `${option.key}. ${option.label}`,
          historyText: option.label,
        },
      ]);
      advanceWizard({ ...answers, shootType: option.id });
    }
  };

  // Validates and submits a custom location entered by the user.
  const submitCustomLocation = (e) => {
    e?.preventDefault();
    const cleaned = customLocationText.trim();
    if (!cleaned || loading) return;
    setCustomLocationOpen(false);
    setCustomLocationText("");
    markQuestionAnswered("q1", "custom");
    setMessages((prev) => [
      ...prev,
      { role: "user", text: cleaned, historyText: cleaned },
    ]);
    advanceWizard({ ...answers, city: cleaned });
  };

  // Validates and submits a custom budget entered by the user.
  const submitCustomBudget = (e) => {
    e?.preventDefault();
    const num = Number(String(customBudgetText).replace(/[^\d.]/g, ""));
    if (!Number.isFinite(num) || num <= 0 || loading) return;
    const rounded = Math.round(num);
    const label = `$${rounded}`;
    setCustomBudgetOpen(false);
    setCustomBudgetText("");
    markQuestionAnswered("q2", "custom");
    setMessages((prev) => [
      ...prev,
      { role: "user", text: label, historyText: label },
    ]);
    advanceWizard({ ...answers, maxBudget: rounded, budgetLabel: label });
  };

  // Restarts the guided matching process from the first question.
  const restartWizard = () => {
    const emptyAnswers = {
      city: "",
      maxBudget: null,
      budgetLabel: "",
      shootType: "",
    };
    setAnswers(emptyAnswers);
    pushQuestionMessage("q1");
  };

  // Sends text or recorded audio to the backend AI matching endpoint.
  const sendToAiServer = async ({
    text,
    audioBase64,
    mimeType,
    audioUrl,
    duration,
  }) => {
    setLoading(true);
    const placeholderIndex = messages.length;
    const isVoice = Boolean(audioBase64 && audioUrl);

    const userMsg = isVoice
      ? {
          role: "user",
          isVoice: true,
          audioUrl,
          duration: duration || 1,
          seed: Date.now() % 1000,
          historyText: "[Voice message]",
        }
      : {
          role: "user",
          text: text || t.voiceNoteLabel,
          historyText: text || t.voiceNoteLabel,
        };

    const historySnapshot = messages.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      text: m.historyText || m.text || "",
    }));

    setMessages((prev) => [...prev, userMsg]);

    try {
      // Sends the message, audio data, language, and conversation history to the API.
      const res = await fetch(apiUrl("/api/match"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text || "",
          audioBase64: audioBase64 || "",
          mimeType: mimeType || "",
          lang,
          history: historySnapshot,
        }),
      });

      // Reads the backend response and handles unsuccessful requests.
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || t.error);
      }

      // Collects the recommended creator IDs returned by the backend.
      const recommendedCreatorIds = Array.isArray(data.recommendedCreatorIds)
        ? data.recommendedCreatorIds
        : data.recommendedCreatorId
          ? [data.recommendedCreatorId]
          : [];

      // Adds the AI response and recommendation details to the conversation.
      setMessages((prev) => {
        const updated = [...prev];
        if (
          data.transcript &&
          updated[placeholderIndex] &&
          updated[placeholderIndex].isVoice
        ) {
          updated[placeholderIndex] = {
            ...updated[placeholderIndex],
            historyText: data.transcript,
          };
        }
        return [
          ...updated,
          {
            role: "assistant",
            text: data.reply,
            historyText: data.reply,
            creatorId:
              data.recommendedCreatorId || recommendedCreatorIds[0] || null,
            creatorIds: recommendedCreatorIds,
            suggestedPackage: data.suggestedPackage || null,
            estimatedBudgetUsd:
              typeof data.estimatedBudgetUsd === "number"
                ? data.estimatedBudgetUsd
                : null,
            matchReason: data.matchReason || null,
            followUpSuggestions: Array.isArray(data.followUpSuggestions)
              ? data.followUpSuggestions
              : [],
          },
        ];
      });
    } catch (err) {
      // Displays an error message if the backend request fails.
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err.message || t.error,
          historyText: err.message || t.error,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Combines detected details with existing answers and advances the matching flow.
  const mergeCluesAndAdvance = (trimmed, clues, baseAnswers) => {
    const nextAnswers = {
      city: clues.city || baseAnswers.city || "",
      maxBudget: clues.maxBudget || baseAnswers.maxBudget || null,
      budgetLabel: clues.budgetLabel || baseAnswers.budgetLabel || "",
      shootType: clues.shootType || baseAnswers.shootType || "",
    };

    // Hide any currently unanswered question card so the flow stays spotless
    removeUnansweredQuestions();
    setCustomLocationOpen(false);
    setCustomBudgetOpen(false);
    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed, historyText: trimmed },
    ]);
    advanceWizard(nextAnswers);
  };

  // Interprets typed answers and detects whether the user has provided matching details.
  const handleTypedAnswerDuringWizard = (trimmed) => {
    const upper = trimmed.toUpperCase();
    const clues = parseInitialClues(trimmed);
    const clueCount = countClues(clues);

    // Smart shortcut: if the user typed multiple details (or a full sentence with clues),
    // skip the remaining questions and match immediately (or ask only what's missing)!
    if (
      clueCount >= 2 ||
      (clueCount === 1 && trimmed.split(/\s+/).length >= 4)
    ) {
      mergeCluesAndAdvance(trimmed, clues, answers);
      return true;
    }

    // Handles location answers and identifies custom location entries during Q1.
    if (wizardStep === "q1") {
      const q1Opts = getQ1Options(lang);
      const matchedOpt = q1Opts.find(
        (o) =>
          !o.isCustom &&
          (upper === o.key || trimmed.toLowerCase() === o.label.toLowerCase()),
      );
      if (matchedOpt) {
        handleSelectOption("q1", matchedOpt);
        return true;
      }
      if (clues.city) {
        markQuestionAnswered(
          "q1",
          KNOWN_CITIES.includes(clues.city.toLowerCase())
            ? clues.city
            : "custom",
        );
        setMessages((prev) => [
          ...prev,
          { role: "user", text: trimmed, historyText: clues.city },
        ]);
        advanceWizard({ ...answers, city: clues.city });
        return true;
      }
      // Only treat short plain text without digits/request verbs as a custom city
      const looksLikeRequest =
        /\d/.test(trimmed) ||
        /\b(i need|want|looking|need|waxan|waxaan|rabaa|raba|helo|cameraman|camera\s*man|photographer|videographer)\b/i.test(
          trimmed,
        );
      if (!looksLikeRequest && trimmed.split(/\s+/).length <= 3) {
        markQuestionAnswered("q1", "custom");
        setMessages((prev) => [
          ...prev,
          { role: "user", text: trimmed, historyText: trimmed },
        ]);
        advanceWizard({ ...answers, city: trimmed });
        return true;
      }
      // Otherwise keep Q1 active and let them answer clearly
      if (clues.maxBudget || clues.shootType) {
        mergeCluesAndAdvance(trimmed, clues, answers);
        return true;
      }
      return false;
    }

    // Handles budget answers and custom amounts during Q2.
    if (wizardStep === "q2") {
      const q2Opts = getQ2Options(lang);
      const matchedOpt = q2Opts.find((o) => !o.isCustom && upper === o.key);
      if (matchedOpt) {
        handleSelectOption("q2", matchedOpt);
        return true;
      }
      if (clues.maxBudget) {
        markQuestionAnswered("q2", "custom");
        setMessages((prev) => [
          ...prev,
          { role: "user", text: trimmed, historyText: clues.budgetLabel },
        ]);
        advanceWizard({
          ...answers,
          maxBudget: clues.maxBudget,
          budgetLabel: clues.budgetLabel,
        });
        return true;
      }
      const num = Number(trimmed.replace(/[^\d.]/g, ""));
      if (Number.isFinite(num) && num >= 20) {
        const rounded = Math.round(num);
        const label = `$${rounded}`;
        markQuestionAnswered("q2", "custom");
        setMessages((prev) => [
          ...prev,
          { role: "user", text: trimmed, historyText: label },
        ]);
        advanceWizard({ ...answers, maxBudget: rounded, budgetLabel: label });
        return true;
      }
      return false;
    }

    // Handles shoot-type answers and matching option keys during Q3.
    if (wizardStep === "q3") {
      const q3Opts = getQ3Options(lang);
      const matchedKey = q3Opts.find((o) => upper === o.key);
      if (matchedKey) {
        handleSelectOption("q3", matchedKey);
        return true;
      }
      if (clues.shootType) {
        const matchedShoot = q3Opts.find((o) => o.id === clues.shootType);
        if (matchedShoot) {
          handleSelectOption("q3", matchedShoot);
          return true;
        }
      }
      return false;
    }

    return false;
  };

  // Processes a typed message and decides whether to use guided matching or the AI backend.
  const sendMessage = async (textToSend) => {
    const trimmed = String(textToSend || "").trim();
    if (!trimmed || loading) return;
    setInput("");

    // If user is currently answering Q1 / Q2 / Q3, check smart extraction + step answer
    if (wizardStep === "q1" || wizardStep === "q2" || wizardStep === "q3") {
      const handled = handleTypedAnswerDuringWizard(trimmed);
      if (handled) return;
    }

    const clues = parseInitialClues(trimmed);
    const clueCount = countClues(clues);

    // If user provides complete info (all 3 details) at any time -> skip ALL questions & match immediately!
    if (clueCount === 3) {
      mergeCluesAndAdvance(trimmed, clues, {
        city: "",
        maxBudget: null,
        budgetLabel: "",
        shootType: "",
      });
      return;
    }

    // If starting fresh (no active wizard yet), start the guided questions ONLY for missing fields!
    if (wizardStep === null) {
      mergeCluesAndAdvance(trimmed, clues, {
        city: "",
        maxBudget: null,
        budgetLabel: "",
        shootType: "",
      });
      return;
    }

    // After a match is shown: if user gives new matching details (e.g. "Berbera drone 220"), re-match immediately!
    if (wizardStep === "done" && clueCount >= 2) {
      mergeCluesAndAdvance(trimmed, clues, {
        city: "",
        maxBudget: null,
        budgetLabel: "",
        shootType: "",
      });
      return;
    }

    // Restarts the guided matching flow when the user sends a short greeting after a match.
    if (
      /^(hi|hello|salaan|hey|start|bilow)\b/i.test(trimmed) &&
      trimmed.length < 35
    ) {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: trimmed, historyText: trimmed },
      ]);
      restartWizard();
      return;
    }

    await sendToAiServer({ text: trimmed });
  };

  // Requests microphone access and starts recording a voice message.
  const startRecording = async () => {
    if (loading || recording) return;
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: t.micDenied, isError: true },
      ]);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];
      cancelRecordingRef.current = false;

      // Selects a supported audio format for browser recording.
      const preferredType = MediaRecorder.isTypeSupported(
        "audio/webm;codecs=opus",
      )
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      // Creates the audio recorder and configures its recording quality.
      const recorder = preferredType
        ? new MediaRecorder(stream, {
            mimeType: preferredType,
            audioBitsPerSecond: 32000,
          })
        : new MediaRecorder(stream, { audioBitsPerSecond: 32000 });

      mediaRecorderRef.current = recorder;

      // Collects recorded audio chunks as they become available.
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      // Stops the microphone and submits the recorded voice message when recording ends.
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setRecording(false);

        if (cancelRecordingRef.current || chunksRef.current.length === 0) {
          chunksRef.current = [];
          return;
        }

        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const recordedDuration = Math.max(1, recordSecondsRef.current);
        chunksRef.current = [];

        const audioUrl = URL.createObjectURL(blob);
        audioUrlsRef.current.push(audioUrl);

        const audioBase64 = await blobToBase64(blob);
        if (audioBase64) {
          await sendToAiServer({
            audioBase64,
            mimeType,
            audioUrl,
            duration: recordedDuration,
          });
        }
      };

      recorder.start();
      setRecording(true);
    } catch {
      // Displays a microphone permission or availability error.
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: t.micDenied, isError: true },
      ]);
    }
  };

  // Stops recording and sends the captured voice message.
  const stopAndSendRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      cancelRecordingRef.current = false;
      mediaRecorderRef.current.stop();
    }
  };

  // Cancels the current recording without submitting its audio.
  const cancelRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      cancelRecordingRef.current = true;
      mediaRecorderRef.current.stop();
    } else {
      setRecording(false);
    }
  };

  // Handles submission of the chat input form.
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  // Closes the chat drawer and opens the selected creator's details.
  const handleOpenCreator = (creator) => {
    setOpen(false);
    onSelectCreator(creator);
  };

  // Renders the AI Matchmaker chat interface, guided questions, and creator recommendations.
  return (
    <div className="ai-widget">
      {open && (
        <div className="ai-drawer" role="dialog" aria-label={t.title}>
          <div className="ai-header">
            <div className="ai-header-id">
              <div className="ai-header-logo">
                <SahanMark size={26} cutout="var(--surface-2)" />
              </div>
              <div>
                <div className="estimator-name">{t.title}</div>
                <div className="estimator-meta">{t.subtitle}</div>
              </div>
            </div>
            <div className="ai-header-actions">
              {messages.length > 0 && (
                <button
                  type="button"
                  className="ai-icon-btn"
                  title={t.resetChat}
                  aria-label={t.resetChat}
                  onClick={resetChat}
                  disabled={loading}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                className="modal-close"
                aria-label={t.closeChat}
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Displays the conversation history, suggested prompts, and matching results. */}
          <div className="ai-stream" ref={streamRef}>
            <div className="ai-msg ai-msg-bot">{t.welcome}</div>

            {messages.length === 0 && (
              <div className="ai-prompts">
                {t.prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="ai-prompt-chip"
                    onClick={() => sendMessage(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Renders each user or assistant message and its related content. */}
            {messages.map((msg, idx) => {
              const isLatest = idx === messages.length - 1;
              const isActiveQuestion =
                Boolean(msg.questionStep) &&
                wizardStep === msg.questionStep &&
                !msg.selectedOptionId &&
                !loading;

              // Resolves the creator IDs into matching creator records.
              const ids =
                Array.isArray(msg.creatorIds) && msg.creatorIds.length > 0
                  ? msg.creatorIds
                  : msg.creatorId
                    ? [msg.creatorId]
                    : [];

              const matchedCreators = ids
                .map((id) => catalog.find((c) => c.id === id))
                .filter(Boolean);

              const primaryCreator = matchedCreators[0] || null;
              const altCreators = matchedCreators.slice(1);

              return (
                <div
                  key={msg.id || `${msg.role}-${idx}`}
                  className="ai-msg-group"
                >
                  <div
                    className={`ai-msg ${msg.role === "user" ? "ai-msg-user" : "ai-msg-bot"} ${
                      msg.isVoice ? "ai-msg-voice" : ""
                    } ${msg.isError ? "ai-msg-error" : ""}`.trim()}
                  >
                    {/* Displays either the recorded voice message or its text content. */}
                    {msg.isVoice && msg.audioUrl ? (
                      <VoiceNoteBubble
                        audioUrl={msg.audioUrl}
                        duration={msg.duration}
                        seed={msg.seed}
                      />
                    ) : (
                      <p>{msg.text}</p>
                    )}

                    {/* Guided Question Options (A / B / C / D / E) */}
                    {Array.isArray(msg.options) && msg.options.length > 0 && (
                      <div className="ai-quiz-options">
                        {msg.options.map((opt) => {
                          const isSelected = msg.selectedOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              className={`ai-quiz-opt ${isSelected ? "is-selected" : ""} ${
                                !isActiveQuestion && !isSelected
                                  ? "is-dimmed"
                                  : ""
                              }`.trim()}
                              disabled={!isActiveQuestion}
                              onClick={() =>
                                handleSelectOption(msg.questionStep, opt)
                              }
                            >
                              <span className="ai-quiz-key">{opt.key}</span>
                              <span className="ai-quiz-label">{opt.label}</span>
                              {isSelected && (
                                <span className="ai-quiz-check">✓</span>
                              )}
                            </button>
                          );
                        })}

                        {/* Displays the custom location input when selected in Q1. */}
                        {isActiveQuestion &&
                          msg.questionStep === "q1" &&
                          customLocationOpen && (
                            <form
                              className="ai-inline-input-row"
                              onSubmit={submitCustomLocation}
                            >
                              <input
                                type="text"
                                className="ai-input"
                                autoFocus
                                value={customLocationText}
                                onChange={(e) =>
                                  setCustomLocationText(e.target.value)
                                }
                                placeholder={t.q1CustomPlaceholder}
                              />
                              <button
                                type="submit"
                                className="btn btn-primary btn-sm"
                                disabled={!customLocationText.trim()}
                              >
                                {t.continueBtn} →
                              </button>
                            </form>
                          )}

                        {/* Displays the custom budget input when selected in Q2. */}
                        {isActiveQuestion &&
                          msg.questionStep === "q2" &&
                          customBudgetOpen && (
                            <form
                              className="ai-inline-input-row"
                              onSubmit={submitCustomBudget}
                            >
                              <input
                                type="number"
                                min="20"
                                max="10000"
                                className="ai-input"
                                autoFocus
                                value={customBudgetText}
                                onChange={(e) =>
                                  setCustomBudgetText(e.target.value)
                                }
                                placeholder={t.q2CustomPlaceholder}
                              />
                              <button
                                type="submit"
                                className="btn btn-primary btn-sm"
                                disabled={!customBudgetText.trim()}
                              >
                                {t.continueBtn} →
                              </button>
                            </form>
                          )}
                      </div>
                    )}

                    {/* Displays the suggested package and estimated budget when available. */}
                    {(msg.suggestedPackage || msg.estimatedBudgetUsd) && (
                      <div className="ai-summary-pills">
                        {msg.suggestedPackage && (
                          <span className="ai-meta-pill">
                            {t.packageLabel}:{" "}
                            <strong>{msg.suggestedPackage}</strong>
                          </span>
                        )}
                        {msg.estimatedBudgetUsd && (
                          <span className="ai-meta-pill is-budget">
                            {t.estLabel}:{" "}
                            <strong>${msg.estimatedBudgetUsd}</strong>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Displays the highest-ranked creator recommendation. */}
                    {primaryCreator && (
                      <div className="ai-match-card ai-match-primary">
                        <div className="ai-match-top-row">
                          <span className="ai-top-badge">{t.topMatch}</span>
                          {msg.matchReason && (
                            <span className="ai-reason-pill">
                              {msg.matchReason}
                            </span>
                          )}
                        </div>
                        <div className="ai-match-body">
                          <img
                            src={primaryCreator.coverUrl}
                            alt={primaryCreator.name}
                            className="ai-match-thumb"
                          />
                          <div className="ai-match-info">
                            <div className="ai-match-name-row">
                              <span className="ai-match-name">
                                {primaryCreator.name}
                              </span>
                              {primaryCreator.verified !== false && (
                                <VerifiedBadge size={14} label={t.verified} />
                              )}
                            </div>
                            <div className="ai-match-meta">
                              {primaryCreator.city} · ★{" "}
                              {Number(primaryCreator.rating || 5).toFixed(1)} ·
                              ${primaryCreator.rate}{" "}
                              {primaryCreator.rateUnit?.[lang] || ""}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm ai-match-cta"
                          onClick={() => handleOpenCreator(primaryCreator)}
                        >
                          {t.book} →
                        </button>
                      </div>
                    )}

                    {/* Displays additional creator recommendations below the top match. */}
                    {altCreators.length > 0 && (
                      <div className="ai-alt-matches">
                        <div className="ai-alt-label">{t.otherMatches}</div>
                        {altCreators.map((alt) => (
                          <button
                            key={alt.id}
                            type="button"
                            className="ai-alt-card"
                            onClick={() => handleOpenCreator(alt)}
                          >
                            <img
                              src={alt.coverUrl}
                              alt={alt.name}
                              className="ai-alt-thumb"
                            />
                            <div className="ai-alt-info">
                              <div className="ai-match-name-row">
                                <span className="ai-alt-name">{alt.name}</span>
                                {alt.verified !== false && (
                                  <VerifiedBadge size={13} label={t.verified} />
                                )}
                              </div>
                              <div className="ai-alt-meta">
                                {alt.city} · ${alt.rate}{" "}
                                {alt.rateUnit?.[lang] || ""}
                              </div>
                            </div>
                            <span className="ai-alt-arrow" aria-hidden="true">
                              →
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Displays actions for retrying a match or changing search preferences. */}
                  {isLatest && !loading && msg.isMatchResult && (
                    <div className="ai-followups">
                      <button
                        type="button"
                        className="ai-followup-chip"
                        onClick={restartWizard}
                      >
                        ↺ {t.matchAgain}
                      </button>
                      <button
                        type="button"
                        className="ai-followup-chip"
                        onClick={() => {
                          setAnswers({ ...answers, city: "" });
                          pushQuestionMessage("q1");
                        }}
                      >
                        {t.changeCity}
                      </button>
                      {answers.maxBudget && answers.maxBudget < 10000 && (
                        <button
                          type="button"
                          className="ai-followup-chip"
                          onClick={() => {
                            const updated = {
                              ...answers,
                              maxBudget: 10000,
                              budgetLabel: "$300+",
                            };
                            setAnswers(updated);
                            finalizeMatch(updated);
                          }}
                        >
                          {t.higherBudget}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Displays suggested follow-up messages returned by the AI backend. */}
                  {isLatest &&
                    !loading &&
                    !msg.isMatchResult &&
                    Array.isArray(msg.followUpSuggestions) &&
                    msg.followUpSuggestions.length > 0 && (
                      <div className="ai-followups">
                        {msg.followUpSuggestions.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            className="ai-followup-chip"
                            onClick={() => sendMessage(chip)}
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {/* Shows the typing indicator while a response is being prepared. */}
            {loading && (
              <div className="ai-typing" aria-label="Thinking">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>

          {/* Displays recording controls or the text and voice message input form. */}
          {recording ? (
            <div className="ai-recording-bar">
              <div className="ai-rec-status">
                <span className="ai-rec-dot" aria-hidden="true" />
                <span>{formatDuration(recordSeconds)}</span>
              </div>
              <div className="ai-rec-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={cancelRecording}
                >
                  {t.cancelRec}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={stopAndSendRecording}
                >
                  {t.stopSend}
                </button>
              </div>
            </div>
          ) : (
            <form className="ai-form" onSubmit={handleSubmit}>
              <button
                type="button"
                className="ai-mic-btn"
                aria-label={t.micLabel}
                title={t.micLabel}
                disabled={loading}
                onClick={startRecording}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </button>
              <input
                type="text"
                className="ai-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.placeholder}
                disabled={loading}
                aria-label="Message Sahan AI"
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={loading || !input.trim()}
              >
                {t.send}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Toggles the AI Matchmaker chat drawer open and closed. */}
      <button
        type="button"
        className="ai-launcher"
        aria-expanded={open}
        aria-label={t.launcher}
        title={t.launcher}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="ai-launcher-icon">
          <SahanMark size={28} />
        </span>
        <span className="ai-launcher-label">{t.launcher}</span>
      </button>
    </div>
  );
}
