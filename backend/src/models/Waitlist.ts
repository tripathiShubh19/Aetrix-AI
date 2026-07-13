import mongoose, { Schema, Document, Model } from 'mongoose';

// ── TypeScript interface ──────────────────────────────────────────────────────
export interface IWaitlist extends Document {
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  lookingFor?: string[];
  businessType: string;
  language: string;
  createdAt: Date;
  updatedAt: Date;
}

// ── Schema ────────────────────────────────────────────────────────────────────
const WaitlistSchema = new Schema<IWaitlist>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    lookingFor: {
      type: [String],
      default: [],
    },
    businessType: {
      type: String,
      default: 'Not Specified',
      trim: true,
    },
    language: {
      type: String,
      enum: ['English', 'Hinglish', 'Hindi', 'Bengali', 'Marathi', 'Telugu', 'Tamil', 'Gujarati', 'Urdu', 'Kannada', 'Odia', 'Malayalam', 'Punjabi'],
      default: 'English',
    },
  },
  {
    timestamps: true, // auto-manages createdAt and updatedAt
    collection: 'waitlist',
  }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
WaitlistSchema.index({ createdAt: -1 });

// ── Model ─────────────────────────────────────────────────────────────────────
const Waitlist: Model<IWaitlist> = mongoose.models.Waitlist || mongoose.model<IWaitlist>('Waitlist', WaitlistSchema);

export default Waitlist;
