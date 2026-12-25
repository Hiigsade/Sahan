import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { requireAdmin, requireAuth } from './backend/middleware/auth.js';
import { Booking } from './backend/models/Booking.js';
import { Creator } from './backend/models/Creator.js';
import { Review } from './backend/models/Review.js';
import { User } from './backend/models/User.js';
import { addonOptions, shootPresets } from './src/data/sahanData.js';

const PORT = Number(process.env.PORT || 3001);
const MONGO_URI = process.env.MONGO_URI || '';
const JWT_SECRET = process.env.JWT_SECRET || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || '';
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
const WHATSAPP_ADMIN_PHONE = process.env.WHATSAPP_ADMIN_PHONE || '';
const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

const app = express();

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(cors());
app.use(express.json({ limit: '10mb' }));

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
    '   - If ANY of these are missing, set "recommendedCreatorId": null and ask 1 to 2 short questions.',
    '   - If they ask for "affordable", "cheap", or "budget-friendly", mention that Sahan has a Single Session package starting at $150 while asking their city and shoot details.',
    '2. STRICT BUDGET & VALUE MATCHING: Once you know their city, shoot type, and budget:',
    '   - Never recommend a $280-$310 creator when the user asked for an affordable option or gave a lower budget.',
    '   - Prioritize creators at or below their budget first.',
    '3. Keep every reply concise (2 to 4 short sentences), natural, and helpful.',
    '',
    'Return ONLY valid JSON with this exact schema:',
    '{"transcript": "string or null", "reply": "string", "recommendedCreatorId": "string or null", "suggestedPackage": "string or null"}',
    '',
    `CREATORS CATALOG: ${JSON.stringify(catalogSummary)}`,
    `PACKAGES: ${JSON.stringify(packagesSummary)}`,
    `ADDONS: ${JSON.stringify(addonsSummary)}`
  ].join('\n');
}

async function sendWhatsAppText(to, bodyText) {
  const url = `https://graph.facebook.com/v22.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${WHATSAPP_TOKEN}`
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: bodyText }
    })
  });
  const payload = await response.json();
  return { ok: response.ok, status: response.status, payload };
}

// Root & Health check
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Sahan MERN API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// ==================== CREATORS (PUBLIC READ) ====================
app.get('/api/creators', async (req, res, next) => {
  try {
    const { city, specialty, q } = req.query;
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
    res.json({ creators: creatorsList });
  } catch (err) {
    next(err);
  }
});

app.get('/api/creators/:id', async (req, res, next) => {
  try {
    const creator = await Creator.findOne({ id: req.params.id }).lean();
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

    const creator = await Creator.findOne({ id: creatorId });
    if (!creator) {
      return res.status(404).json({ error: 'Creator not found.' });
    }

    // Prevent double-booking the same creator on the same date
    const existing = await Booking.findOne({
      creator: creator._id,
      shootDate: date,
      status: { $in: ['pending', 'confirmed'] }
    });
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

    let whatsappSent = false;
    let whatsappError = null;

    if (WHATSAPP_TOKEN && WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_ADMIN_PHONE) {
      try {
        const waResult = await sendWhatsAppText(WHATSAPP_ADMIN_PHONE, summaryLines.join('\n'));
        if (waResult.ok) {
          whatsappSent = true;
        } else {
          whatsappError = waResult.payload?.error?.message || 'WhatsApp API error';
          console.error('WhatsApp send failed:', waResult.status, waResult.payload);
        }
      } catch (err) {
        whatsappError = err.message;
        console.error('WhatsApp network error:', err);
      }
    }

    const booking = await Booking.create({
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
    });

    return res.status(201).json({
      ok: true,
      bookingId: booking.bookingRef,
      booking,
      whatsappSent,
      whatsappError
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
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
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

  const userParts = [];
  if (audioBase64) {
    userParts.push({ inlineData: { mimeType, data: audioBase64 } });
    userParts.push({
      text: 'Listen to this voice message (it may be in English or Somali), transcribe it into "transcript", and reply following the matchmaking rules.'
    });
  } else {
    userParts.push({ text: message });
  }

  const contents = [
    ...history
      .filter((m) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string')
      .map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    { role: 'user', parts: userParts }
  ];

  try {
    const creatorsList = await Creator.find().lean();
    const requestPayload = JSON.stringify({
      systemInstruction: { parts: [{ text: buildSystemInstruction(lang, creatorsList) }] },
      contents,
      generationConfig: {
        temperature: 0.25,
        responseMimeType: 'application/json'
      }
    });

    let geminiRes = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY
      },
      body: requestPayload
    });

    if (!geminiRes.ok && (geminiRes.status === 429 || geminiRes.status >= 500)) {
      await new Promise((r) => setTimeout(r, 800));
      geminiRes = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY
        },
        body: requestPayload
      });
    }

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', geminiRes.status, errText);
      let detail = `Gemini error (${geminiRes.status})`;
      try {
        const parsedErr = JSON.parse(errText);
        if (parsedErr?.error?.message) detail = parsedErr.error.message;
      } catch {
        // ignore parse failure
      }
      return res.status(502).json({ error: detail });
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { reply: rawText, recommendedCreatorId: null, suggestedPackage: null };
    }

    const validCreator = creatorsList.find((c) => c.id === parsed.recommendedCreatorId);
    return res.json({
      transcript: typeof parsed.transcript === 'string' ? parsed.transcript : null,
      reply: typeof parsed.reply === 'string' ? parsed.reply : 'Here is a matching creator.',
      recommendedCreatorId: validCreator ? validCreator.id : null,
      suggestedPackage:
        typeof parsed.suggestedPackage === 'string' ? parsed.suggestedPackage : null
    });
  } catch (err) {
    console.error('AI Matchmaker error:', err);
    return res.status(500).json({ error: 'Failed to reach AI matchmaker.' });
  }
});

// ==================== AUTH (JWT + BCRYPT) ====================
// Note: Public registration is intentionally disabled for security.
// Administrator accounts are provisioned only via backend/seed.js.
app.post('/api/auth/login', loginRateLimit, async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!JWT_SECRET) {
      return res.status(500).json({ error: 'JWT_SECRET is not configured on the server.' });
    }

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    loginAttempts.delete(ip);

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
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
    const [bookings, creatorsList] = await Promise.all([
      Booking.find().populate('creator', 'rate').lean(),
      Creator.find().lean()
    ]);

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

app.get('/api/bookings', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('creator', 'name city rate specialty')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/bookings/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid booking ID format.' });
    }
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status.' });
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
    const reviews = await Review.find({ creatorSlug: req.params.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('clientName rating comment bookingRef createdAt')
      .lean();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// Public: verify one-time review link before rendering review form
app.get('/api/reviews/verify/:bookingRef', async (req, res, next) => {
  try {
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const booking = await Booking.findOne({ bookingRef: req.params.bookingRef.trim() }).lean();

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

    const booking = await Booking.findOne({ bookingRef });
    if (!booking || !booking.reviewToken || booking.reviewToken !== token) {
      return res.status(404).json({ error: 'Invalid or expired review link.' });
    }
    if (booking.status !== 'completed') {
      return res.status(400).json({ error: 'This shoot has not been marked completed yet.' });
    }
    if (booking.reviewed) {
      return res.status(409).json({ error: 'A review has already been submitted for this booking.' });
    }

    const review = await Review.create({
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
    const reviews = await Review.find()
      .populate('creator', 'name city')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// Admin: delete a review and recalculate creator rating
app.delete('/api/reviews/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid review ID format.' });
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
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid booking ID format.' });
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

function sanitizeUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeSocials(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  return {
    tiktok: sanitizeUrl(input.tiktok),
    youtube: sanitizeUrl(input.youtube),
    instagram: sanitizeUrl(input.instagram),
    portfolio: sanitizeUrl(input.portfolio)
  };
}

app.post('/api/creators', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name, roleEn, roleSo, city, specialty, rate, gear, bioEn, bioSo, coverUrl, socials } = req.body;
    if (!name || !city || !specialty || !rate || !gear) {
      return res.status(400).json({ error: 'Name, city, specialty, rate, and gear are required.' });
    }

    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

    const fallbackImg =
      coverUrl?.trim() ||
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80';

    const creator = await Creator.create({
      id: slug,
      name: name.trim(),
      role: { en: roleEn?.trim() || 'Visual Creator', so: roleSo?.trim() || 'Hal-abuur Muuqaal' },
      city,
      specialty,
      rate: Number(rate),
      rateUnit: { en: '/ session', so: '/ fadhi' },
      rating: '5.0',
      reviews: 0,
      availableThisWeek: true,
      verified: false,
      gear: gear.trim(),
      hudSpec: '4K CINEMA',
      bio: {
        en: bioEn?.trim() || 'Verified photography and videography specialist on Sahan.',
        so: bioSo?.trim() || 'Xirfadle sawir iyo muuqaal oo la hubiyay.'
      },
      coverUrl: fallbackImg,
      gallery: [fallbackImg],
      socials: sanitizeSocials(socials)
    });

    return res.status(201).json({ creator });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/creators/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const allowedFields = ['availableThisWeek', 'verified', 'rate', 'city', 'specialty', 'gear', 'name'];
    const update = {};
    for (const key of allowedFields) {
      if (key in req.body) update[key] = req.body[key];
    }
    if ('socials' in req.body) {
      update.socials = sanitizeSocials(req.body.socials);
    }
    if ('rate' in update) {
      const numericRate = Number(update.rate);
      if (!Number.isFinite(numericRate) || numericRate <= 0) {
        return res.status(400).json({ error: 'Rate must be a positive number.' });
      }
      update.rate = numericRate;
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
    const deleted = await Creator.findOneAndDelete({ id: req.params.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Creator not found.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error.' });
});

async function startServer() {
  if (!MONGO_URI) {
    console.error('Missing MONGO_URI in .env. Please configure MongoDB Atlas first.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB Atlas (database: sahan)');
  } catch (err) {
    console.error('Failed to connect to MongoDB Atlas:', err.message);
    process.exit(1);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sahan MERN backend (Express + MongoDB) running on http://0.0.0.0:${PORT}`);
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
