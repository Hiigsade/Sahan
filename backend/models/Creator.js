import mongoose from 'mongoose';

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, required: true },
    so: { type: String, required: true }
  },
  { _id: false }
);

const creatorSchema = new mongoose.Schema(
  {
    // Slug ID kept as `id` so existing frontend & WhatsApp links work seamlessly
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: localizedTextSchema,
      required: true
    },
    city: {
      type: String,
      enum: ['Hargeisa', 'Berbera', 'Burco', 'Borama'],
      required: true
    },
    specialty: {
      type: String,
      enum: ['photography', 'videography', 'drone', 'events'],
      required: true
    },
    rate: {
      type: Number,
      required: true,
      min: 1
    },
    rateUnit: {
      type: localizedTextSchema,
      required: true
    },
    rating: {
      type: String,
      default: '5.0'
    },
    reviews: {
      type: Number,
      default: 0
    },
    availableThisWeek: {
      type: Boolean,
      default: true
    },
    verified: {
      type: Boolean,
      default: false
    },
    gear: {
      type: String,
      required: true,
      trim: true
    },
    hudSpec: {
      type: String,
      default: '4K CINEMA'
    },
    bio: {
      type: localizedTextSchema,
      required: true
    },
    coverUrl: {
      type: String,
      required: true
    },
    videoUrl: {
      type: String,
      default: ''
    },
    socials: {
      instagram: { type: String, default: '' },
      tiktok: { type: String, default: '' },
      youtube: { type: String, default: '' },
      facebook: { type: String, default: '' }
    },
    gallery: {
      type: [String],
      default: []
    },
    socials: {
      tiktok: { type: String, default: '', trim: true },
      youtube: { type: String, default: '', trim: true },
      instagram: { type: String, default: '', trim: true },
      portfolio: { type: String, default: '', trim: true }
    }
  },
  { timestamps: true }
);

export const Creator = mongoose.model('Creator', creatorSchema);
