import mongoose, { Schema, Document, Model } from 'mongoose';

// ── TypeScript interface ──────────────────────────────────────────────────────
export interface ICampaign extends Document {
  businessName: string;
  businessType: string;
  description: string;
  language: 'English' | 'Hinglish' | 'Hindi' | 'Bengali' | 'Marathi' | 'Telugu' | 'Tamil' | 'Gujarati' | 'Urdu' | 'Kannada' | 'Odia' | 'Malayalam' | 'Punjabi';
  campaignTitle: string;
  instagramPost: string;
  whatsappBlast: string;
  bannerCopy: string;
  createdAt: Date;
  updatedAt: Date;
}

// ── Schema ────────────────────────────────────────────────────────────────────
const CampaignSchema = new Schema<ICampaign>(
  {
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [150, 'Business name cannot exceed 150 characters'],
    },
    businessType: {
      type: String,
      default: 'Small Business',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    language: {
      type: String,
      enum: ['English', 'Hinglish', 'Hindi', 'Bengali', 'Marathi', 'Telugu', 'Tamil', 'Gujarati', 'Urdu', 'Kannada', 'Odia', 'Malayalam', 'Punjabi'],
      required: [true, 'Language is required'],
      default: 'English',
    },
    campaignTitle: {
      type: String,
      default: '',
    },
    instagramPost: {
      type: String,
      default: '',
    },
    whatsappBlast: {
      type: String,
      default: '',
    },
    bannerCopy: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true, // auto-manages createdAt and updatedAt
    collection: 'campaigns',
  }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
CampaignSchema.index({ businessName: 1 });
CampaignSchema.index({ language: 1 });
CampaignSchema.index({ createdAt: -1 });

// ── Model ─────────────────────────────────────────────────────────────────────
const Campaign: Model<ICampaign> = mongoose.models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema);

export default Campaign;
