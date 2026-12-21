import { useEffect, useRef, useState } from 'react';
import { creators } from '../data/sahanData';
import { apiUrl } from '../lib/api';

const aiCopy = {
  en: {
    launcher: 'AI Matchmaker',
    title: 'Sahan AI Matchmaker',
    subtitle: 'Type or record voice in English or Somali',
    welcome:
      'Hi! Type or record a voice note with your budget, city (Hargeisa, Berbera, Burco, or Borama), and shoot type—I will match you with the best creator.',
    placeholder: 'e.g. $200 in Hargeisa for portraits...',
    send: 'Send',
    book: 'View & book',
    micLabel: 'Record voice message',
    stopSend: 'Send voice',
    cancelRec: 'Cancel',
    voiceNoteLabel: 'Voice message',
    micDenied: 'Microphone access was denied or is unavailable in this browser.',
    error: 'Could not reach the AI server. Make sure `npm run dev` is running.',
    prompts: [
      'Under $200 in Hargeisa for portraits',
      'Drone shoot in Berbera for real estate',
      'Full-day wedding video crew'
    ]
  },
  so: {
    launcher: 'Caawiyaha AI',
    title: 'Caawiyaha Sahan AI',
    subtitle: 'Ku qor ama ku duub cod Soomaali ama Ingiriisi ah',
    welcome:
      'Salaan! Qor ama cod ku duub miisaaniyaddaada, magaalada (Hargeisa, Berbera, Burco, ama Borama), iyo nooca duubista—waxaan kuu doorayaa qofka kuugu habboon.',
    placeholder: 'Tusaale: $200 Hargeisa sawirqaadis...',
    send: 'Dir',
    book: 'Eeg & ballanso',
    micLabel: 'Duub cod',
    stopSend: 'Dir codka',
    cancelRec: 'Jooji',
    voiceNoteLabel: 'Farriin cod ah',
    micDenied: 'Ogolaanshaha makarafoonka waa la diiday ama lagama heli karo biraawsarkan.',
    error: 'Server-ka AI lama gaari karo. Hubi in `npm run dev` uu shaqaynayo.',
    prompts: [
      'Miisaaniyad $200 Hargeisa sawirqaadis',
      'Duubis drone ah Berbera oo guryo ah',
      'Koox aroos oo maalin buuxda ah'
    ]
  }
};

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function formatDuration(sec) {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

export function AiMatchmaker({ lang, onSelectCreator }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [messages, setMessages] = useState([]);

  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const cancelRecordingRef = useRef(false);

  const t = aiCopy[lang];

  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (!recording) {
      setRecordSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const sendPayload = async ({ text, audioBase64, mimeType }) => {
    setLoading(true);
    const placeholderIndex = messages.length;

    const userMsg = {
      role: 'user',
      text: text || `🎤 ${t.voiceNoteLabel}`
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch(apiUrl('/api/match'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text || '',
          audioBase64: audioBase64 || '',
          mimeType: mimeType || '',
          lang,
          history: messages.map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            text: m.text
          }))
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.error);
      }

      setMessages((prev) => {
        const updated = [...prev];
        if (data.transcript && updated[placeholderIndex]) {
          updated[placeholderIndex] = {
            ...updated[placeholderIndex],
            text: `🎤 "${data.transcript}"`
          };
        }
        return [
          ...updated,
          {
            role: 'assistant',
            text: data.reply,
            creatorId: data.recommendedCreatorId || null,
            suggestedPackage: data.suggestedPackage || null
          }
        ];
      });
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.message || t.error,
          isError: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;
    setInput('');
    await sendPayload({ text: trimmed });
  };

  const startRecording = async () => {
    if (loading || recording) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMessages((prev) => [...prev, { role: 'assistant', text: t.micDenied, isError: true }]);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];
      cancelRecordingRef.current = false;

      const preferredType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      const recorder = preferredType
        ? new MediaRecorder(stream, { mimeType: preferredType, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream, { audioBitsPerSecond: 32000 });

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setRecording(false);

        if (cancelRecordingRef.current || chunksRef.current.length === 0) {
          chunksRef.current = [];
          return;
        }

        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];

        const audioBase64 = await blobToBase64(blob);
        if (audioBase64) {
          await sendPayload({ audioBase64, mimeType });
        }
      };

      recorder.start();
      setRecording(true);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: t.micDenied, isError: true }]);
    }
  };

  const stopAndSendRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      cancelRecordingRef.current = false;
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      cancelRecordingRef.current = true;
      mediaRecorderRef.current.stop();
    } else {
      setRecording(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="ai-widget">
      {open && (
        <div className="ai-drawer" role="dialog" aria-label={t.title}>
          <div className="ai-header">
            <div className="ai-header-id">
              <div className="estimator-avatar">S</div>
              <div>
                <div className="estimator-name">{t.title}</div>
                <div className="estimator-meta">{t.subtitle}</div>
              </div>
            </div>
            <button
              type="button"
              className="modal-close"
              aria-label="Close AI Matchmaker"
              onClick={() => setOpen(false)}
            >
              ✕
            </button>
          </div>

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

            {messages.map((msg, idx) => {
              const matchedCreator = msg.creatorId
                ? creators.find((c) => c.id === msg.creatorId)
                : null;

              return (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`ai-msg ${msg.role === 'user' ? 'ai-msg-user' : 'ai-msg-bot'} ${
                    msg.isError ? 'ai-msg-error' : ''
                  }`.trim()}
                >
                  <p>{msg.text}</p>

                  {matchedCreator && (
                    <div className="ai-match-card">
                      <img
                        src={matchedCreator.coverUrl}
                        alt={matchedCreator.name}
                        className="ai-match-thumb"
                      />
                      <div className="ai-match-info">
                        <div className="ai-match-name">{matchedCreator.name}</div>
                        <div className="ai-match-meta">
                          {matchedCreator.city} · ${matchedCreator.rate}{' '}
                          {matchedCreator.rateUnit[lang]}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setOpen(false);
                          onSelectCreator(matchedCreator);
                        }}
                      >
                        {t.book}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="ai-typing" aria-label="Thinking">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>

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
                aria-label={t.placeholder}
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

      <button
        type="button"
        className="ai-launcher"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M12 21V15C12 13.3431 13.3431 12 15 12H21" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M43 12H49C50.6569 12 52 13.3431 52 15V21" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M12 43V49C12 50.6569 13.3431 52 15 52H21" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M43 52H49C50.6569 52 52 50.6569 52 49V43" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="12" stroke="currentColor" strokeWidth="4.5" />
          <path d="M25.5 23.5L32 20" stroke="#C8FF1A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M38.5 40.5L32 44" stroke="#C8FF1A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="4.25" fill="#C8FF1A" />
        </svg>
        <span>{t.launcher}</span>
      </button>
    </div>
  );
}
