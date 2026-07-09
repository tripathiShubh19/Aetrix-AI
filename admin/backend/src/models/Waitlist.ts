import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWaitlist extends Document {
  name: string;
  email: string;
  businessType: string;
  language: string;
  createdAt: Date;
  updatedAt: Date;
}

const WaitlistSchema = new Schema<IWaitlist>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    businessType: { type: String, default: 'Not Specified', trim: true },
    language: {
      type: String,
      enum: ['English', 'Hinglish', 'Hindi', 'Bengali', 'Marathi', 'Telugu', 'Tamil', 'Gujarati', 'Urdu', 'Kannada', 'Odia', 'Malayalam', 'Punjabi'],
      default: 'English',
    },
  },
  { timestamps: true, collection: 'waitlist' }
);

WaitlistSchema.index({ createdAt: -1 });

const Waitlist: Model<IWaitlist> = mongoose.models.Waitlist || mongoose.model<IWaitlist>('Waitlist', WaitlistSchema);
export default Waitlist;
