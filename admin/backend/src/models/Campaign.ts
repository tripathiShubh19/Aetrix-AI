import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICampaign extends Document {
  businessName: string;
  businessType: string;
  description: string;
  language: string;
  campaignTitle: string;
  instagramPost: string;
  whatsappBlast: string;
  bannerCopy: string;
  createdAt: Date;
  updatedAt: Date;
}

const CampaignSchema = new Schema<ICampaign>(
  {
    businessName: { type: String, required: true, trim: true },
    businessType: { type: String, default: 'Small Business', trim: true },
    description: { type: String, default: '', trim: true },
    language: {
      type: String,
      enum: ['English', 'Hinglish', 'Hindi', 'Bengali', 'Marathi', 'Telugu', 'Tamil', 'Gujarati', 'Urdu', 'Kannada', 'Odia', 'Malayalam', 'Punjabi'],
      default: 'English',
    },
    campaignTitle: { type: String, default: '' },
    instagramPost: { type: String, default: '' },
    whatsappBlast: { type: String, default: '' },
    bannerCopy: { type: String, default: '' },
  },
  { timestamps: true, collection: 'campaigns' }
);

CampaignSchema.index({ businessName: 1 });
CampaignSchema.index({ language: 1 });
CampaignSchema.index({ createdAt: -1 });

const Campaign: Model<ICampaign> = mongoose.models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema);
export default Campaign;
