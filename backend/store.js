import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { creators as seedCreators } from '../src/data/sahanData.js';

const runtimeJwtSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  return process.env.JWT_SECRET || runtimeJwtSecret;
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// MOCKED — in-memory fallback store used when MongoDB is unavailable
function makeObjectIdHex() {
  return crypto.randomBytes(12).toString('hex');
}

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@sahan.so').toLowerCase().trim();
const adminPassword = process.env.ADMIN_PASSWORD || '';

const seededCreators = seedCreators.map((c) => ({
  ...c,
  _id: makeObjectIdHex(),
  verified: true,
  createdAt: new Date().toISOString()
}));

const primaryCreator = seededCreators[0];
const secondaryCreator = seededCreators[1] || seededCreators[0];

const initialUsers = [];
if (adminPassword) {
  initialUsers.push({
    _id: makeObjectIdHex(),
    name: 'Sahan Admin',
    email: adminEmail,
    passwordHash: bcrypt.hashSync(adminPassword, 10),
    role: 'admin',
    creatorSlug: null,
    createdAt: new Date().toISOString()
  });
}

const sampleBookings = primaryCreator
  ? [
      {
        _id: makeObjectIdHex(),
        bookingRef: 'SHN-4021',
        creator: primaryCreator._id,
        creatorSlug: primaryCreator.id,
        creatorName: primaryCreator.name,
        clientName: 'Faysal Jama',
        clientPhone: '634112233',
        shootDate: '2027-01-12',
        paymentMethod: 'Zaad',
        notes: 'Full-day wedding coverage at Ambassador Hotel, Hargeisa.',
        status: 'pending',
        whatsappSent: false,
        whatsappError: null,
        reviewToken: null,
        reviewed: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
      },
      {
        _id: makeObjectIdHex(),
        bookingRef: 'SHN-4018',
        creator: primaryCreator._id,
        creatorSlug: primaryCreator.id,
        creatorName: primaryCreator.name,
        clientName: 'Nadia Omar',
        clientPhone: '659887766',
        shootDate: '2027-01-08',
        paymentMethod: 'eDahab',
        notes: 'Commercial launch reel + 15 edited vertical clips for boutique cafe.',
        status: 'confirmed',
        whatsappSent: false,
        whatsappError: null,
        reviewToken: null,
        reviewed: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString()
      },
      {
        _id: makeObjectIdHex(),
        bookingRef: 'SHN-3994',
        creator: primaryCreator._id,
        creatorSlug: primaryCreator.id,
        creatorName: primaryCreator.name,
        clientName: 'Dahabshil Events Team',
        clientPhone: '637774455',
        shootDate: '2026-12-19',
        paymentMethod: 'Bank / Invoice',
        notes: 'Annual business summit keynote and highlight montage.',
        status: 'completed',
        whatsappSent: false,
        whatsappError: null,
        reviewToken: crypto.randomBytes(16).toString('hex'),
        reviewed: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString()
      },
      {
        _id: makeObjectIdHex(),
        bookingRef: 'SHN-4025',
        creator: secondaryCreator._id,
        creatorSlug: secondaryCreator.id,
        creatorName: secondaryCreator.name,
        clientName: 'Sahra Cosmetics',
        clientPhone: '634556677',
        shootDate: '2027-01-15',
        paymentMethod: 'Zaad',
        notes: '25 clean studio product photos on soft cream backdrop.',
        status: 'pending',
        whatsappSent: false,
        whatsappError: null,
        reviewToken: null,
        reviewed: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
      }
    ]
  : [];

const sampleReviews = primaryCreator
  ? [
      {
        _id: makeObjectIdHex(),
        booking: sampleBookings[2]?._id,
        bookingRef: 'SHN-3994',
        creator: primaryCreator._id,
        creatorSlug: primaryCreator.id,
        creatorName: primaryCreator.name,
        clientName: 'Dahabshil Events Team',
        rating: 5,
        comment: 'Sharp 4K framing, calm crew on site, and highlight reel delivered ahead of schedule.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString()
      },
      {
        _id: makeObjectIdHex(),
        booking: makeObjectIdHex(),
        bookingRef: 'SHN-3912',
        creator: primaryCreator._id,
        creatorSlug: primaryCreator.id,
        creatorName: primaryCreator.name,
        clientName: 'Muna & Khalid',
        rating: 5,
        comment: 'Our wedding film looks cinematic and natural. Family loved every scene.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString()
      }
    ]
  : [];

export const memoryStore = {
  creators: seededCreators,
  bookings: sampleBookings,
  reviews: sampleReviews,
  users: initialUsers
};

export function createMemoryId() {
  return makeObjectIdHex();
}

export function recalculateMemoryCreatorRating(creatorObjectId) {
  const matching = memoryStore.reviews.filter((r) => r.creator === creatorObjectId);
  const creator = memoryStore.creators.find((c) => c._id === creatorObjectId);
  if (!creator || matching.length === 0) return;
  const avg = matching.reduce((sum, r) => sum + r.rating, 0) / matching.length;
  creator.rating = avg.toFixed(1);
  creator.reviews = matching.length;
}
