import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: {
      type: String,
      required: true,
      unique: true
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Creator',
      required: true
    },
    creatorSlug: {
      type: String,
      required: true
    },
    creatorName: {
      type: String,
      required: true
    },
    clientName: {
      type: String,
      required: true,
      trim: true
    },
    clientPhone: {
      type: String,
      required: true,
      trim: true
    },
    shootDate: {
      type: String,
      required: true
    },
    paymentMethod: {
      type: String,
      enum: ['Zaad', 'eDahab', 'Bank / Invoice'],
      default: 'Zaad'
    },
    notes: {
      type: String,
      default: '',
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending'
    },
    whatsappSent: {
      type: Boolean,
      default: false
    },
    whatsappError: {
      type: String,
      default: null
    },
    reviewToken: {
      type: String,
      default: null
    },
    reviewed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Prevent accidental duplicate active booking for the same creator on the same date
bookingSchema.index(
  { creator: 1, shootDate: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'confirmed'] } }
  }
);

export const Booking = mongoose.model('Booking', bookingSchema);
