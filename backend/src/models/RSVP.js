import mongoose from 'mongoose';

const rsvpSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, maxlength: 150, default: '' },
    attendance: { type: String, enum: ['yes', 'no'], required: true },
    guests: { type: Number, min: 0, max: 6, default: 1 },
    note: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('RSVP', rsvpSchema);
