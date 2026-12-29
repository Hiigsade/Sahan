import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { GoogleGenAI } from '@google/genai';
import { requireAdmin, requireAuth } from './backend/middleware/auth.js';
import { Booking } from './backend/models/Booking.js';
import { Creator } from './backend/models/Creator.js';
import { Review } from './backend/models/Review.js';
import { User } from './backend/models/User.js';
import {
  createMemoryId,
  getJwtSecret,
  isDbConnected,
  memoryStore,
  recalculateMemoryCreatorRating
} from './backend/store.js';
import { addonOptions, shootPresets } from './src/data/sahanData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const PORT = Number(process.env.PORT || 3000);
const MONGO_URI = process.env.MONGO_URI || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const WHATSAPP_TOKEN = (process.env.WHATSAPP_TOKEN || '').trim();
const WHATSAPP_PHONE_NUMBER_ID = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
const WHATSAPP_ADMIN_PHONE = (process.env.WHATSAPP_ADMIN_PHONE || '').replace(/\D+/g, '');
let whatsappAuthUnavailable = false;

let cachedGeminiClient = null;
let cachedGeminiKey = '';

function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  if (!cachedGeminiClient || cachedGeminiKey !== apiKey) {
    cachedGeminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });
    cachedGeminiKey = apiKey;
  }
  return cachedGeminiClient;
}

const MATCH_MODEL = 'gemini-helium';

const MATCH_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    transcript: {
      type: 'string',
      description: 'Verbatim transcript if audio was provided; otherwise empty string.'
    },
    reply: {
      type: 'string',
      description: 'Friendly, concise matchmaking reply in the user language (2-4 short sentences).'
    },
    recommendedCreatorId: {
      type: 'string',
      description: 'Exact catalog id of the best matching creator, or empty string if more info is needed.'
    },
    recommendedCreatorIds: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 3 matching creator ids from the catalog ordered best-first (empty array if no match yet).'
    },
    suggestedPackage: {
      type: 'string',
      description: 'Exact package title from PACKAGES that best fits, or empty string.'
    },
    estimatedBudgetUsd: {
      type: 'number',
      description: 'Estimated total budget in USD (creator rate or package + optional add-ons), or 0 if unknown.'
    },
    matchReason: {
      type: 'string',
      description: 'Short 4-8 word reason why the top creator fits (empty string if no match yet).'
    },
    followUpSuggestions: {
      type: 'array',
      items: { type: 'string' },
      description: '2-3 short clickable follow-up prompts in the user language (max 6 words each).'
    }
  },
  required: [
    'transcript',
    'reply',
    'recommendedCreatorId',
    'recommendedCreatorIds',
    'suggestedPackage',
    'estimatedBudgetUsd',
    'matchReason',
    'followUpSuggestions'
  ]
};

mongoose.set('bufferCommands', false);

const app = express();

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use('/uploads', express.static(uploadsDir));

// Simple in-memory login rate limiter (10 attempts per 15 minutes per IP)
const loginAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;

function loginRateLimit(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.firstAttemptAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttemptAt: now });
    return next();
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((LOGIN_WINDOW_MS - (now - entry.firstAttemptAt)) / 1000);
    res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
    return res.status(429).json({
      error: 'Too many login attempts. Please wait 15 minutes and try again.'
    });
  }
  entry.count += 1;
  return next();
}

function buildSystemInstruction(lang, creatorsList) {
  const catalogSummary = creatorsList.map((c) => ({
    id: c.id,
    name: c.name,
    role: c.role?.en || '',
    city: c.city,
    specialty: c.specialty,
    rateUsd: c.rate,
    rateUnit: c.rateUnit?.en || '',
    availableThisWeek: c.availableThisWeek,
    gear: c.gear,
    rating: c.rating
  }));

  const packagesSummary = shootPresets.map((p) => ({
    id: p.id,
    title: p.title.en,
    basePriceUsd: p.basePrice,
    turnaround: p.turnaround.en
  }));

  const addonsSummary = addonOptions.map((a) => ({
    id: a.id,
    label: a.label.en,
    priceUsd: a.price
  }));

  return [
    'You are Sahan AI, an expert, honest booking matchmaker for Sahan — a photography and videography marketplace serving Hargeisa, Berbera, Burco, and Borama.',
    `Respond in ${lang === 'so' ? 'Somali' : 'clear, friendly, professional English'} (or match the user language if they write in Somali or English).`,
    'Only use creators, cities, prices, packages, and add-ons from the catalog below. Never invent creators, cities, or prices.',
    '',
    'MATCHMAKING RULES (FOLLOW STRICTLY):',
    '1. GATHER MISSING INFO FIRST: To make a real match, you need three things: (a) City, (b) Shoot type (wedding, portrait, commercial/promo, drone/real estate, or event), and (c) Budget.',
    '   - If ANY of these are missing, leave "recommendedCreatorId": "", "recommendedCreatorIds": [], "matchReason": "", and ask 1 to 2 short questions.',
    '   - Always return 2 to 3 helpful "followUpSuggestions" chips that let the user answer in one tap.',
    '   - If they ask for "affordable", "cheap", or "budget-friendly", mention that Sahan has a Single Session package starting at $150 while asking their city and shoot details.',
    '2. STRICT BUDGET & VALUE MATCHING: Once you know their city, shoot type, and budget:',
    '   - Never recommend a $280-$310 creator when the user asked for an affordable option or gave a lower budget.',
    '   - Prioritize creators at or below their budget first, and matching city/specialty.',
    '   - Put the #1 best creator in "recommendedCreatorId" and first inside "recommendedCreatorIds". Include up to 2 close alternatives in "recommendedCreatorIds" when relevant.',
    '   - Set "suggestedPackage" to the best matching package title from PACKAGES, "estimatedBudgetUsd" to a realistic total number in USD, and "matchReason" to a short 4-8 word summary.',
    '3. Keep every reply concise (2 to 4 short sentences), warm, direct, and genuinely useful.',
    '4. Never invent creator IDs, prices, packages, or cities outside the catalog below.',
    '',
    `CREATORS CATALOG: ${JSON.stringify(catalogSummary)}`,
    `PACKAGES: ${JSON.stringify(packagesSummary)}`,
    `ADDONS: ${JSON.stringify(addonsSummary)}`
  ].join('\n');
}

async function sendWhatsAppText(to, bodyText) {
  const recipient = String(to || '').replace(/\D+/g, '');
  const url = `https://graph.facebook.com/v22.0/${encodeURIComponent(WHATSAPP_PHONE_NUMBER_ID)}/messages`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${WHATSAPP_TOKEN}`
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: recipient,
      type: 'text',
      text: { body: bodyText }
    })
  });
  const payload = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, payload };
}

function getAllCreatorsList() {
  if (isDbConnected()) {
    return Creator.find().sort({ createdAt: 1 }).lean();
  }
  return Promise.resolve([...memoryStore.creators]);
}

function isValidHexId(id) {
  return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: isDbConnected() ? 'connected' : 'in-memory'
  });
});

// ==================== CREATORS (PUBLIC READ) ====================
app.get('/api/creators', async (req, res, next) => {
  try {
    const { city, specialty, q } = req.query;

    if (!isDbConnected()) {
      const needle = typeof q === 'string' ? q.trim().toLowerCase() : '';
      const filtered = memoryStore.creators.filter((c) => {
        if (typeof city === 'string' && city.trim() && city !== 'all' && c.city !== city.trim()) {
          return false;
        }
        if (
          typeof specialty === 'string' &&
          specialty.trim() &&
          specialty !== 'all' &&
          c.specialty !== specialty.trim()
        ) {
          return false;
        }
        if (!needle) return true;
        return [c.name, c.gear, c.role?.en, c.role?.so, c.bio?.en, c.bio?.so]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(needle));
      });
      return res.json({ creators: filtered });
    }

    const filter = {};
    if (typeof city === 'string' && city.trim() && city !== 'all') {
      filter.city = city.trim();
    }
    if (typeof specialty === 'string' && specialty.trim() && specialty !== 'all') {
      filter.specialty = specialty.trim();
    }
    if (typeof q === 'string' && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { name: regex },
        { gear: regex },
        { 'role.en': regex },
        { 'role.so': regex },
        { 'bio.en': regex },
        { 'bio.so': regex }
      ];
    }

    const creatorsList = await Creator.find(filter).sort({ createdAt: 1 }).lean();
    return res.json({ creators: creatorsList });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/creators/:id', async (req, res, next) => {
  try {
    const creator = isDbConnected()
      ? await Creator.findOne({ id: req.params.id }).lean()
      : memoryStore.creators.find((c) => c.id === req.params.id) || null;
    if (!creator) {
      return res.status(404).json({ error: 'Creator not found.' });
    }
    return res.json({ creator });
  } catch (err) {
    return next(err);
  }
});

// ==================== BOOKINGS (PUBLIC CREATE) ====================
app.post('/api/bookings', async (req, res, next) => {
  try {
    const creatorId = typeof req.body.creatorId === 'string' ? req.body.creatorId.trim() : '';
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
    const date = typeof req.body.date === 'string' ? req.body.date.trim() : '';
    const payment = typeof req.body.payment === 'string' ? req.body.payment.trim() : 'Zaad';
    const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';

    if (!creatorId || !name || !phone || !date) {
      return res.status(400).json({ error: 'Creator, name, phone, and date are required.' });
    }

    const creator = isDbConnected()
      ? await Creator.findOne({ id: creatorId })
      : memoryStore.creators.find((c) => c.id === creatorId) || null;

    if (!creator) {
      return res.status(404).json({ error: 'Creator not found.' });
    }

    // Prevent double-booking the same creator on the same date
    const existing = isDbConnected()
      ? await Booking.findOne({
          creator: creator._id,
          shootDate: date,
          status: { $in: ['pending', 'confirmed'] }
        })
      : memoryStore.bookings.find(
          (b) =>
            b.creator === creator._id &&
            b.shootDate === date &&
            (b.status === 'pending' || b.status === 'confirmed')
        );

    if (existing) {
      return res.status(409).json({
        error: `${creator.name} already has a booking on ${date}. Please choose another date.`
      });
    }

    const bookingRef = `SHN-${Date.now().toString().slice(-6)}`;
    const summaryLines = [
      `New Sahan Booking (${bookingRef})`,
      `Creator: ${creator.name} (${creator.city} · $${creator.rate})`,
      `Client: ${name}`,
      `WhatsApp: ${phone}`,
      `Date: ${date}`,
      `Payment: ${payment}`,
      notes ? `Details: ${notes}` : null
    ].filter(Boolean);

    const summaryText = summaryLines.join('\n');
    const waUrl = WHATSAPP_ADMIN_PHONE
      ? `https://wa.me/${WHATSAPP_ADMIN_PHONE}?text=${encodeURIComponent(summaryText)}`
      : null;

    let whatsappSent = false;
    let whatsappError = null;

    if (WHATSAPP_TOKEN && WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_ADMIN_PHONE && !whatsappAuthUnavailable) {
      try {
        const waResult = await sendWhatsAppText(WHATSAPP_ADMIN_PHONE, summaryText);
        if (waResult.ok) {
          whatsappSent = true;
        } else {
          const apiErr = waResult.payload?.error;
          const isAuthErr = waResult.status === 401 || apiErr?.type === 'OAuthException';
          if (isAuthErr) {
            whatsappAuthUnavailable = true;
            whatsappError = 'WhatsApp notification skipped: update WHATSAPP_TOKEN in Secrets.';
          } else {
            whatsappError = apiErr?.message || `WhatsApp API error (${waResult.status})`;
          }
        }
      } catch (err) {
        whatsappError = err.message || 'WhatsApp network error';
      }
    } else if (whatsappAuthUnavailable) {
      whatsappError = 'WhatsApp notification skipped: update WHATSAPP_TOKEN in Secrets.';
    }

    const bookingData = {
      bookingRef,
      creator: creator._id,
      creatorSlug: creator.id,
      creatorName: creator.name,
      clientName: name,
      clientPhone: phone,
      shootDate: date,
      paymentMethod: ['Zaad', 'eDahab', 'Bank / Invoice'].includes(payment) ? payment : 'Zaad',
      notes,
      status: 'pending',
      whatsappSent,
      whatsappError
    };

    let booking;
    if (isDbConnected()) {
      booking = await Booking.create(bookingData);
    } else {
      booking = {
        ...bookingData,
        _id: createMemoryId(),
        reviewToken: null,
        reviewed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      memoryStore.bookings.unshift(booking);
    }

    return res.status(201).json({
      ok: true,
      bookingId: booking.bookingRef,
      booking,
      whatsappSent,
      whatsappError,
      waUrl
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: 'This creator is already booked on the selected date.'
      });
    }
    return next(err);
  }
});

// ==================== AI MATCHMAKER (GEMINI) ====================
app.post('/api/match', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable Sahan AI.'
    });
  }

  const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
  const audioBase64 = typeof req.body.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
  const mimeType =
    typeof req.body.mimeType === 'string' && req.body.mimeType.startsWith('audio/')
      ? req.body.mimeType.split(';')[0]
      : 'audio/webm';
  const lang = req.body.lang === 'so' ? 'so' : 'en';
  const history = Array.isArray(req.body.history) ? req.body.history.slice(-10) : [];

  if (!message && !audioBase64) {
    return res.status(400).json({ error: 'Message or audio recording is required.' });
  }

  const currentContent = audioBase64
    ? [
        { type: 'audio', mime_type: mimeType, data: audioBase64 },
        {
          type: 'text',
          text: 'Listen to this voice message (it may be in English or Somali), transcribe it verbatim into "transcript", and reply following the matchmaking rules.'
        }
      ]
    : [{ type: 'text', text: message }];

  const validHistory = history.filter(
    (m) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim()
  );

  const interactionInput =
    validHistory.length > 0
      ? [
          ...validHistory.map((m) => ({
            type: m.role === 'user' ? 'user_input' : 'model_output',
            content: [{ type: 'text', text: m.text.trim() }]
          })),
          { type: 'user_input', content: currentContent }
        ]
      : audioBase64
        ? currentContent
        : message;

  try {
    const creatorsList = await getAllCreatorsList();
    const systemInstruction = buildSystemInstruction(lang, creatorsList);

    const runInteraction = () =>
      ai.interactions.create({
        model: MATCH_MODEL,
        system_instruction: systemInstruction,
        input: interactionInput,
        generation_config: {
          thinking_level: 'low'
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: MATCH_RESPONSE_SCHEMA
        },
        store: false
      });

    let interaction;
    try {
      interaction = await runInteraction();
    } catch (firstErr) {
      const status = Number(firstErr?.status || firstErr?.statusCode || 0);
      if (status === 429 || status >= 500) {
        await new Promise((r) => setTimeout(r, 800));
        interaction = await runInteraction();
      } else {
        throw firstErr;
      }
    }

    const rawText = (interaction?.output_text || '').trim();
    if (!rawText) {
      return res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { reply: rawText };
    }

    const validIdsSet = new Set(creatorsList.map((c) => c.id));
    const orderedIds = [];
    if (typeof parsed.recommendedCreatorId === 'string' && validIdsSet.has(parsed.recommendedCreatorId)) {
      orderedIds.push(parsed.recommendedCreatorId);
    }
    if (Array.isArray(parsed.recommendedCreatorIds)) {
      for (const id of parsed.recommendedCreatorIds) {
        if (typeof id === 'string' && validIdsSet.has(id) && !orderedIds.includes(id)) {
          orderedIds.push(id);
        }
        if (orderedIds.length >= 3) break;
      }
    }

    const primaryCreatorId = orderedIds[0] || null;
    const transcript =
      typeof parsed.transcript === 'string' && parsed.transcript.trim()
        ? parsed.transcript.trim()
        : null;
    const suggestedPackage =
      typeof parsed.suggestedPackage === 'string' && parsed.suggestedPackage.trim()
        ? parsed.suggestedPackage.trim()
        : null;
    const estimatedBudgetUsd =
      typeof parsed.estimatedBudgetUsd === 'number' &&
      Number.isFinite(parsed.estimatedBudgetUsd) &&
      parsed.estimatedBudgetUsd > 0
        ? Math.round(parsed.estimatedBudgetUsd)
        : null;
    const matchReason =
      primaryCreatorId && typeof parsed.matchReason === 'string' && parsed.matchReason.trim()
        ? parsed.matchReason.trim()
        : null;
    const followUpSuggestions = Array.isArray(parsed.followUpSuggestions)
      ? parsed.followUpSuggestions
          .filter((item) => typeof item === 'string' && item.trim())
          .map((item) => item.trim())
          .slice(0, 3)
      : [];

    return res.json({
      transcript,
      reply:
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : lang === 'so'
            ? 'Waa kuwan xulashooyinka kuugu habboon.'
            : 'Here are your best matching creators.',
      recommendedCreatorId: primaryCreatorId,
      recommendedCreatorIds: orderedIds,
      suggestedPackage,
      estimatedBudgetUsd,
      matchReason,
      followUpSuggestions
    });
  } catch (err) {
    const status = Number(err?.status || err?.statusCode || err?.httpMeta?.response?.status || 0);
    let messageText = '';

    try {
      const rawBody =
        typeof err?.body === 'string'
          ? err.body
          : typeof err?.rawValue === 'string'
            ? err.rawValue
            : '';
      if (rawBody) {
        const parsedBody = JSON.parse(rawBody);
        messageText =
          parsedBody?.error?.message ||
          parsedBody?.message ||
          rawBody;
      } else if (err?.error?.message) {
        messageText = String(err.error.message);
      } else if (err?.httpMeta?.response && typeof err.httpMeta.response.clone === 'function') {
        const text = await err.httpMeta.response.clone().text().catch(() => '');
        if (text) {
          try {
            const parsedRes = JSON.parse(text);
            messageText = parsedRes?.error?.message || parsedRes?.message || text;
          } catch {
            messageText = text;
          }
        }
      }
    } catch {
      // fall through to err.message
    }

    if (!messageText) {
      messageText = String(err?.message || '');
    }

    console.error('AI Matchmaker error:', status || 'ERR', messageText.slice(0, 300));

    if (
      status === 400 &&
      /api[_\s-]?key|key.*invalid|expired/i.test(messageText)
    ) {
      return res.status(502).json({
        error: 'Invalid GEMINI_API_KEY. Please check your key in Settings > Secrets.'
      });
    }
    if (status === 403 || /permission[_\s-]?denied/i.test(messageText)) {
      return res.status(502).json({
        error: 'Gemini API access denied. Please verify GEMINI_API_KEY in Settings > Secrets.'
      });
    }
    if (status === 429 || /resource[_\s-]?exhausted|quota/i.test(messageText)) {
      return res.status(429).json({
        error: 'AI quota limit reached. Please try again shortly or check your key in Settings > Secrets.'
      });
    }

    return res.status(502).json({
      error: messageText || 'Failed to reach Sahan AI matchmaker.'
    });
  }
});

// ==================== AUTH (ADMIN ONLY · JWT + BCRYPT) ====================
// Note: Public registration and cameraman portal login are disabled.
// Only administrators can sign in and create/manage creators.
// If ADMIN_PASSWORD is unset and no admin account exists yet, a one-time
// first-run setup route allows claiming the admin account securely.
let setupInProgress = false;

async function hasExistingRole(role) {
  if (isDbConnected()) {
    const count = await User.countDocuments({ role });
    return count > 0;
  }
  return memoryStore.users.some((u) => u.role === role);
}

function safeTimingEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

app.get('/api/auth/setup-status', async (_req, res, next) => {
  try {
    const adminEnvSet = Boolean(process.env.ADMIN_PASSWORD);
    const adminExists = adminEnvSet ? true : await hasExistingRole('admin');
    const adminNeedsSetup = !adminEnvSet && !adminExists;
    return res.json({
      needsSetup: adminNeedsSetup,
      adminNeedsSetup,
      adminEmailHint: (process.env.ADMIN_EMAIL || 'admin@sahan.so').toLowerCase().trim()
    });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/auth/setup', loginRateLimit, async (req, res, next) => {
  if (setupInProgress) {
    return res.status(409).json({ error: 'Setup is already in progress. Please try again.' });
  }
  setupInProgress = true;
  try {
    if (process.env.ADMIN_PASSWORD) {
      return res.status(403).json({
        error: 'Initial admin setup is disabled because ADMIN_PASSWORD is configured in environment secrets.'
      });
    }

    const exists = await hasExistingRole('admin');
    if (exists) {
      return res.status(403).json({
        error: 'The administrator account has already been configured. Please sign in.'
      });
    }

    const name =
      typeof req.body.name === 'string' && req.body.name.trim()
        ? req.body.name.trim().slice(0, 80)
        : 'Sahan Admin';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const duplicate = isDbConnected()
      ? await User.findOne({ email }).lean()
      : memoryStore.users.find((u) => u.email === email) || null;
    if (duplicate) {
      return res.status(409).json({ error: 'That email is already registered. Please choose a different email or sign in.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let createdUser;

    if (isDbConnected()) {
      createdUser = await User.create({
        name,
        email,
        passwordHash,
        role: 'admin',
        creatorSlug: null
      });
    } else {
      createdUser = {
        _id: createMemoryId(),
        name,
        email,
        passwordHash,
        role: 'admin',
        creatorSlug: null,
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(createdUser);
    }

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    loginAttempts.delete(ip);

    const token = jwt.sign(
      {
        userId: createdUser._id.toString(),
        email: createdUser.email,
        role: createdUser.role
      },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      token,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role
      }
    });
  } catch (err) {
    return next(err);
  } finally {
    setupInProgress = false;
  }
});

app.post('/api/auth/login', loginRateLimit, async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const envAdminEmail = (process.env.ADMIN_EMAIL || 'admin@sahan.so').toLowerCase().trim();
    const envAdminPassword = process.env.ADMIN_PASSWORD || '';

    let user = isDbConnected()
      ? await User.findOne({ email }).select('+passwordHash')
      : memoryStore.users.find((u) => u.email === email) || null;

    if (envAdminPassword && safeTimingEqual(email, envAdminEmail)) {
      if (!safeTimingEqual(password, envAdminPassword)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      if (!user) {
        const passwordHash = await bcrypt.hash(envAdminPassword, 10);
        if (isDbConnected()) {
          user = await User.create({
            name: 'Sahan Admin',
            email: envAdminEmail,
            passwordHash,
            role: 'admin',
            creatorSlug: null
          });
        } else {
          user = {
            _id: createMemoryId(),
            name: 'Sahan Admin',
            email: envAdminEmail,
            passwordHash,
            role: 'admin',
            creatorSlug: null,
            createdAt: new Date().toISOString()
          };
          memoryStore.users.push(user);
        }
      }
    } else {
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      if (user.role !== 'admin') {
        return res.status(403).json({ error: '403 Access Denied: Administrator role required.' });
      }
    }

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    loginAttempts.delete(ip);

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role
      },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user.userId,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});


// ==================== ADMIN ROUTES (PROTECTED) ====================
app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    let bookings;
    let creatorsList;

    if (isDbConnected()) {
      [bookings, creatorsList] = await Promise.all([
        Booking.find().populate('creator', 'rate').lean(),
        Creator.find().lean()
      ]);
    } else {
      creatorsList = memoryStore.creators;
      bookings = memoryStore.bookings.map((b) => {
        const c = memoryStore.creators.find((cr) => cr._id === b.creator);
        return { ...b, creator: c ? { _id: c._id, rate: c.rate } : null };
      });
    }

    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
    const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
    const completedBookings = bookings.filter((b) => b.status === 'completed').length;
    const verifiedCreators = creatorsList.filter((c) => c.verified).length;
    const pipelineUsd = bookings
      .filter((b) => b.status === 'pending' || b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + (Number(b.creator?.rate) || 0), 0);

    res.json({
      stats: {
        totalBookings: bookings.length,
        pendingBookings,
        confirmedBookings,
        completedBookings,
        totalCreators: creatorsList.length,
        verifiedCreators,
        pipelineUsd
      }
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/users', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    if (!isDbConnected()) {
      const users = memoryStore.users.map(({ _id, name, email, role, createdAt }) => ({
        _id,
        name,
        email,
        role,
        createdAt
      }));
      return res.json({ users });
    }
    const users = await User.find()
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/bookings', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    if (!isDbConnected()) {
      const bookings = memoryStore.bookings.map((b) => {
        const c = memoryStore.creators.find((cr) => cr._id === b.creator);
        return {
          ...b,
          creator: c
            ? { _id: c._id, name: c.name, city: c.city, rate: c.rate, specialty: c.specialty }
            : null
        };
      });
      return res.json({ bookings });
    }

    const bookings = await Booking.find()
      .populate('creator', 'name city rate specialty')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ bookings });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/bookings/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const validId = isDbConnected() ? mongoose.isValidObjectId(req.params.id) : isValidHexId(req.params.id);
    if (!validId) {
      return res.status(400).json({ error: 'Invalid booking ID format.' });
    }
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status.' });
    }

    if (!isDbConnected()) {
      const existing = memoryStore.bookings.find((b) => b._id === req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      existing.status = status;
      if (status === 'completed' && !existing.reviewToken) {
        existing.reviewToken = crypto.randomBytes(16).toString('hex');
      }
      existing.updatedAt = new Date().toISOString();
      return res.json({ booking: existing });
    }

    const existing = await Booking.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    existing.status = status;
    // Generate a one-time verified review token when a booking is marked completed
    if (status === 'completed' && !existing.reviewToken) {
      existing.reviewToken = crypto.randomBytes(16).toString('hex');
    }
    await existing.save();

    return res.json({ booking: existing });
  } catch (err) {
    return next(err);
  }
});

// ==================== VERIFIED REVIEWS & RATINGS ====================
async function recalculateCreatorRating(creatorObjectId) {
  if (!isDbConnected()) {
    recalculateMemoryCreatorRating(creatorObjectId);
    return;
  }
  const stats = await Review.aggregate([
    { $match: { creator: creatorObjectId } },
    {
      $group: {
        _id: '$creator',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);

  if (stats.length === 0) {
    return;
  }

  await Creator.findByIdAndUpdate(creatorObjectId, {
    $set: {
      rating: stats[0].avgRating.toFixed(1),
      reviews: stats[0].count
    }
  });
}

// Public: fetch verified reviews for a specific creator
app.get('/api/creators/:id/reviews', async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      const reviews = memoryStore.reviews
        .filter((r) => r.creatorSlug === req.params.id)
        .slice(0, 20)
        .map(({ _id, clientName, rating, comment, bookingRef, createdAt }) => ({
          _id,
          clientName,
          rating,
          comment,
          bookingRef,
          createdAt
        }));
      return res.json({ reviews });
    }

    const reviews = await Review.find({ creatorSlug: req.params.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('clientName rating comment bookingRef createdAt')
      .lean();
    return res.json({ reviews });
  } catch (err) {
    return next(err);
  }
});

// Public: verify one-time review link before rendering review form
app.get('/api/reviews/verify/:bookingRef', async (req, res, next) => {
  try {
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const ref = req.params.bookingRef.trim();
    const booking = isDbConnected()
      ? await Booking.findOne({ bookingRef: ref }).lean()
      : memoryStore.bookings.find((b) => b.bookingRef === ref) || null;

    if (!booking || !token || !booking.reviewToken || booking.reviewToken !== token) {
      return res.status(404).json({ error: 'Invalid or expired review link.' });
    }
    if (booking.status !== 'completed') {
      return res.status(400).json({ error: 'Reviews are only available after a shoot is completed.' });
    }

    return res.json({
      booking: {
        bookingRef: booking.bookingRef,
        creatorName: booking.creatorName,
        clientName: booking.clientName,
        shootDate: booking.shootDate,
        reviewed: Boolean(booking.reviewed)
      }
    });
  } catch (err) {
    return next(err);
  }
});

// Public: submit a verified 1-5 star review using the one-time token
app.post('/api/reviews', async (req, res, next) => {
  try {
    const bookingRef = typeof req.body.bookingRef === 'string' ? req.body.bookingRef.trim() : '';
    const token = typeof req.body.token === 'string' ? req.body.token.trim() : '';
    const rating = Number(req.body.rating);
    const comment = typeof req.body.comment === 'string' ? req.body.comment.trim().slice(0, 500) : '';

    if (!bookingRef || !token) {
      return res.status(400).json({ error: 'Review link credentials are missing.' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Please select a star rating from 1 to 5.' });
    }

    const booking = isDbConnected()
      ? await Booking.findOne({ bookingRef })
      : memoryStore.bookings.find((b) => b.bookingRef === bookingRef) || null;

    if (!booking || !booking.reviewToken || booking.reviewToken !== token) {
      return res.status(404).json({ error: 'Invalid or expired review link.' });
    }
    if (booking.status !== 'completed') {
      return res.status(400).json({ error: 'This shoot has not been marked completed yet.' });
    }
    if (booking.reviewed) {
      return res.status(409).json({ error: 'A review has already been submitted for this booking.' });
    }

    let review;
    if (isDbConnected()) {
      review = await Review.create({
        booking: booking._id,
        bookingRef: booking.bookingRef,
        creator: booking.creator,
        creatorSlug: booking.creatorSlug,
        clientName: booking.clientName,
        rating,
        comment
      });
      booking.reviewed = true;
      await booking.save();
    } else {
      review = {
        _id: createMemoryId(),
        booking: booking._id,
        bookingRef: booking.bookingRef,
        creator: booking.creator,
        creatorSlug: booking.creatorSlug,
        clientName: booking.clientName,
        rating,
        comment,
        createdAt: new Date().toISOString()
      };
      memoryStore.reviews.unshift(review);
      booking.reviewed = true;
    }

    await recalculateCreatorRating(booking.creator);

    return res.status(201).json({ ok: true, review });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A review has already been submitted for this booking.' });
    }
    return next(err);
  }
});

// Admin: list all verified reviews
app.get('/api/admin/reviews', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    if (!isDbConnected()) {
      const reviews = memoryStore.reviews.map((r) => {
        const c = memoryStore.creators.find((cr) => cr._id === r.creator);
        return { ...r, creator: c ? { _id: c._id, name: c.name, city: c.city } : null };
      });
      return res.json({ reviews });
    }

    const reviews = await Review.find()
      .populate('creator', 'name city')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ reviews });
  } catch (err) {
    return next(err);
  }
});

// Admin: delete a review and recalculate creator rating
app.delete('/api/reviews/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const validId = isDbConnected() ? mongoose.isValidObjectId(req.params.id) : isValidHexId(req.params.id);
    if (!validId) {
      return res.status(400).json({ error: 'Invalid review ID format.' });
    }

    if (!isDbConnected()) {
      const idx = memoryStore.reviews.findIndex((r) => r._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Review not found.' });
      }
      const [deleted] = memoryStore.reviews.splice(idx, 1);
      const booking = memoryStore.bookings.find((b) => b._id === deleted.booking);
      if (booking) booking.reviewed = false;
      recalculateMemoryCreatorRating(deleted.creator);
      return res.json({ ok: true });
    }

    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    await Booking.findByIdAndUpdate(deleted.booking, { $set: { reviewed: false } });
    await recalculateCreatorRating(deleted.creator);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/bookings/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const validId = isDbConnected() ? mongoose.isValidObjectId(req.params.id) : isValidHexId(req.params.id);
    if (!validId) {
      return res.status(400).json({ error: 'Invalid booking ID format.' });
    }

    if (!isDbConnected()) {
      const idx = memoryStore.bookings.findIndex((b) => b._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      memoryStore.bookings.splice(idx, 1);
      return res.json({ ok: true });
    }

    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

const ALLOWED_CITIES = ['Hargeisa', 'Berbera', 'Burco', 'Borama'];
const ALLOWED_SPECIALTIES = ['photography', 'videography', 'drone', 'events'];

function sanitizeHttpUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function sanitizeSocials(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const result = {};
  for (const key of ['instagram', 'tiktok', 'youtube', 'facebook']) {
    const val = typeof raw[key] === 'string' ? raw[key].trim() : '';
    if (!val) {
      result[key] = '';
    } else {
      const clean = sanitizeHttpUrl(val);
      if (!clean) return { __error: `${key} link must start with http:// or https://.` };
      result[key] = clean;
    }
  }
  return result;
}

function sanitizeMediaUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/api/media/') || trimmed.startsWith('/uploads/')) {
    const safeName = path.basename(trimmed);
    return safeName && /^[a-zA-Z0-9._-]+$/.test(safeName)
      ? `${trimmed.startsWith('/api/media/') ? '/api/media/' : '/uploads/'}${safeName}`
      : '';
  }
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 2_500_000 ? trimmed : '';
  }
  return sanitizeHttpUrl(trimmed);
}

function sanitizeGallery(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    const clean = sanitizeMediaUrl(item);
    if (clean && !out.includes(clean)) {
      out.push(clean);
    }
    if (out.length >= 12) break;
  }
  return out;
}

const UPLOAD_MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov'
};

// Permanent GridFS media streaming endpoint (supports Range requests for smooth MP4/WebM playback)
app.get('/api/media/:id', async (req, res) => {
  try {
    if (!isDbConnected() || !mongoose.connection.db) {
      return res.status(503).json({ error: 'Database unavailable.' });
    }
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid media ID.' });
    }
    const objectId = new mongoose.Types.ObjectId(id);
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'uploads'
    });
    const files = await bucket.find({ _id: objectId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ error: 'Media not found.' });
    }
    const fileDoc = files[0];
    const totalSize = fileDoc.length;
    const contentType = fileDoc.contentType || fileDoc.metadata?.contentType || 'application/octet-stream';

    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
      if (Number.isNaN(start) || start >= totalSize || end >= totalSize || start > end) {
        res.setHeader('Content-Range', `bytes */${totalSize}`);
        return res.status(416).end();
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
      res.setHeader('Content-Length', end - start + 1);
      bucket.openDownloadStream(objectId, { start, end: end + 1 }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', totalSize);
    bucket.openDownloadStream(objectId).pipe(res);
  } catch (err) {
    console.error('Media stream error:', err);
    if (!res.headersSent) {
      return res.status(500).json({ error: 'Could not stream media.' });
    }
  }
});

// Protected file upload for creator portfolio photos/videos (saved permanently in MongoDB GridFS!)
app.post('/api/admin/upload', requireAuth, requireAdmin, async (req, res) => {
  try {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid file format. Please select an image or video.' });
    }
    const mime = match[1].toLowerCase();
    const ext = UPLOAD_MIME_EXT[mime];
    if (!ext) {
      return res.status(400).json({ error: `Unsupported file type (${mime}). Use JPG, PNG, WebP, MP4, or WebM.` });
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 20 * 1024 * 1024) {
      return res.status(400).json({ error: 'File is too large (max 20 MB per file).' });
    }

    const mediaType = mime.startsWith('video/') ? 'video' : 'image';

    if (isDbConnected() && mongoose.connection.db) {
      const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
        bucketName: 'uploads'
      });
      const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const uploadStream = bucket.openUploadStream(filename, {
        contentType: mime,
        metadata: { contentType: mime, mediaType }
      });
      await new Promise((resolve, reject) => {
        uploadStream.on('error', reject);
        uploadStream.on('finish', resolve);
        uploadStream.end(buffer);
      });
      const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
      const host = req.get('host');
      const url = host
        ? `${proto}://${host}/api/media/${uploadStream.id.toString()}`
        : `/api/media/${uploadStream.id.toString()}`;
      return res.status(201).json({ url, mediaType, provider: 'mongodb-gridfs' });
    }

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);
    const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
    const host = req.get('host');
    const url = host ? `${proto}://${host}/uploads/${filename}` : `/uploads/${filename}`;
    return res.status(201).json({ url, mediaType, provider: 'local' });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: 'Could not save uploaded file.' });
  }
});

app.post('/api/creators', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
    const roleEn = typeof req.body.roleEn === 'string' ? req.body.roleEn.trim().slice(0, 80) : '';
    const roleSo = typeof req.body.roleSo === 'string' ? req.body.roleSo.trim().slice(0, 80) : '';
    const city = typeof req.body.city === 'string' ? req.body.city.trim() : '';
    const specialty = typeof req.body.specialty === 'string' ? req.body.specialty.trim() : '';
    const numericRate = Number(req.body.rate);
    const gear = typeof req.body.gear === 'string' ? req.body.gear.trim().slice(0, 120) : '';
    const bioEn = typeof req.body.bioEn === 'string' ? req.body.bioEn.trim().slice(0, 400) : '';
    const bioSo = typeof req.body.bioSo === 'string' ? req.body.bioSo.trim().slice(0, 400) : '';
    const rawCover = typeof req.body.coverUrl === 'string' ? req.body.coverUrl.trim() : '';
    const rawVideo = typeof req.body.videoUrl === 'string' ? req.body.videoUrl.trim() : '';
    const galleryInput = sanitizeGallery(req.body.gallery);
    const verified = Boolean(req.body.verified);
    const availableThisWeek =
      typeof req.body.availableThisWeek === 'boolean' ? req.body.availableThisWeek : true;

    if (!name || !city || !specialty || !gear || !Number.isFinite(numericRate) || numericRate <= 0) {
      return res.status(400).json({ error: 'Name, city, specialty, valid rate, and gear are required.' });
    }
    if (!ALLOWED_CITIES.includes(city)) {
      return res.status(400).json({ error: 'Please select a valid city.' });
    }
    if (!ALLOWED_SPECIALTIES.includes(specialty)) {
      return res.status(400).json({ error: 'Please select a valid specialty.' });
    }
    if (numericRate > 50000) {
      return res.status(400).json({ error: 'Rate must be $50,000 or less.' });
    }
    if (rawCover && !sanitizeMediaUrl(rawCover)) {
      return res.status(400).json({ error: 'Cover image must be a valid image upload or http(s) URL.' });
    }
    if (rawVideo && !sanitizeMediaUrl(rawVideo)) {
      return res.status(400).json({ error: 'Video URL must be a valid upload or http(s) URL.' });
    }
    const socials = sanitizeSocials(req.body.socials);
    if (socials.__error) {
      return res.status(400).json({ error: socials.__error });
    }

    const slugBase =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 32) || 'creator';
    const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

    const firstGalleryImage = galleryInput.find(
      (u) => !/\.(mp4|webm|mov)(\?|$)/i.test(u) && !u.startsWith('data:video/')
    );
    const fallbackImg =
      sanitizeMediaUrl(rawCover) ||
      firstGalleryImage ||
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80';
    const cleanVideoUrl = sanitizeMediaUrl(rawVideo);
    const mergedGallery = sanitizeGallery([fallbackImg, ...galleryInput]);

    const creatorData = {
      id: slug,
      name,
      role: { en: roleEn || 'Visual Creator', so: roleSo || roleEn || 'Hal-abuur Muuqaal' },
      city,
      specialty,
      rate: Math.round(numericRate),
      rateUnit: { en: '/ session', so: '/ fadhi' },
      rating: '5.0',
      reviews: 0,
      availableThisWeek,
      verified,
      gear,
      hudSpec: '4K CINEMA',
      bio: {
        en: bioEn || `Verified ${specialty} specialist based in ${city}.`,
        so: bioSo || bioEn || `Xirfadle sawir iyo muuqaal oo ku sugan ${city}.`
      },
      coverUrl: fallbackImg,
      videoUrl: cleanVideoUrl,
      gallery: mergedGallery,
      socials
    };

    let creator;
    if (isDbConnected()) {
      creator = await Creator.create(creatorData);
    } else {
      creator = { ...creatorData, _id: createMemoryId(), createdAt: new Date().toISOString() };
      memoryStore.creators.push(creator);
    }

    return res.status(201).json({ creator });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/creators/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const update = {};
    if (typeof req.body.availableThisWeek === 'boolean') {
      update.availableThisWeek = req.body.availableThisWeek;
    }
    if (typeof req.body.verified === 'boolean') {
      update.verified = req.body.verified;
    }
    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      update.name = req.body.name.trim().slice(0, 80);
    }
    if (typeof req.body.gear === 'string' && req.body.gear.trim()) {
      update.gear = req.body.gear.trim().slice(0, 120);
    }
    if (typeof req.body.roleEn === 'string' && req.body.roleEn.trim()) {
      update['role.en'] = req.body.roleEn.trim().slice(0, 80);
    }
    if (typeof req.body.bioEn === 'string' && req.body.bioEn.trim()) {
      update['bio.en'] = req.body.bioEn.trim().slice(0, 400);
    }
    if ('city' in req.body) {
      if (!ALLOWED_CITIES.includes(req.body.city)) {
        return res.status(400).json({ error: 'Please select a valid city.' });
      }
      update.city = req.body.city;
    }
    if ('specialty' in req.body) {
      if (!ALLOWED_SPECIALTIES.includes(req.body.specialty)) {
        return res.status(400).json({ error: 'Please select a valid specialty.' });
      }
      update.specialty = req.body.specialty;
    }
    if ('rate' in req.body) {
      const numericRate = Number(req.body.rate);
      if (!Number.isFinite(numericRate) || numericRate <= 0 || numericRate > 50000) {
        return res.status(400).json({ error: 'Rate must be a positive number up to $50,000.' });
      }
      update.rate = Math.round(numericRate);
    }
    if ('coverUrl' in req.body) {
      const rawCover = typeof req.body.coverUrl === 'string' ? req.body.coverUrl.trim() : '';
      if (rawCover && !sanitizeMediaUrl(rawCover)) {
        return res.status(400).json({ error: 'Cover image must be a valid upload or http(s) URL.' });
      }
      if (rawCover) update.coverUrl = sanitizeMediaUrl(rawCover);
    }
    if ('videoUrl' in req.body) {
      const rawVideo = typeof req.body.videoUrl === 'string' ? req.body.videoUrl.trim() : '';
      if (rawVideo && !sanitizeMediaUrl(rawVideo)) {
        return res.status(400).json({ error: 'Video URL must be a valid upload or http(s) URL.' });
      }
      update.videoUrl = sanitizeMediaUrl(rawVideo);
    }
    if ('gallery' in req.body) {
      update.gallery = sanitizeGallery(req.body.gallery);
    }
    if ('socials' in req.body) {
      const cleanSocials = sanitizeSocials(req.body.socials);
      if (cleanSocials.__error) {
        return res.status(400).json({ error: cleanSocials.__error });
      }
      update.socials = cleanSocials;
    }

    if (!isDbConnected()) {
      const creator = memoryStore.creators.find((c) => c.id === req.params.id);
      if (!creator) {
        return res.status(404).json({ error: 'Creator not found.' });
      }
      Object.assign(creator, update);
      return res.json({ creator });
    }

    const creator = await Creator.findOneAndUpdate(
      { id: req.params.id },
      { $set: update },
      { returnDocument: 'after', runValidators: true }
    );
    if (!creator) {
      return res.status(404).json({ error: 'Creator not found.' });
    }
    return res.json({ creator });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/creators/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      const idx = memoryStore.creators.findIndex((c) => c.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Creator not found.' });
      }
      memoryStore.creators.splice(idx, 1);
      return res.json({ ok: true });
    }

    const deleted = await Creator.findOneAndDelete({ id: req.params.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Creator not found.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// Serve built frontend static files
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  // Express 5-safe SPA fallback for non-API GET routes
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(distDir, 'index.html'));
    }
    return next();
  });
}

// Graceful fallback for Mongoose errors when database is offline
app.use((err, req, res, next) => {
  if (
    err?.name === 'MongooseError' ||
    err?.name === 'MongoNetworkError' ||
    String(err?.message || '').includes('buffering timed out')
  ) {
    console.warn('[AI Studio] Database offline — returning fallback response');
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
  }
  return next(err);
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error.' });
});

async function startServer() {
  if (MONGO_URI) {
    try {
      await mongoose.connect(MONGO_URI);
      console.log('Connected to MongoDB Atlas (database: sahan)');
    } catch (err) {
      console.warn('MongoDB not connected — running with in-memory fallback store:', err.message);
    }
  } else {
    console.warn('MONGO_URI not set — running with in-memory fallback store.');
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sahan server running on http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other server process and try again.`);
      process.exit(1);
    }
    throw err;
  });
}

startServer();
