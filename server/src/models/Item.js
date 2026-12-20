import mongoose from 'mongoose';

export const CATEGORIES = ['Electronics', 'ID & Cards', 'Books', 'Clothing', 'Keys', 'Other'];

// Allows for clients whose local date is ahead of the server's UTC time.
const MAX_TIMEZONE_OFFSET_MS = 14 * 60 * 60 * 1000;

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, required: [true, 'Type is required'], enum: ['lost', 'found'] },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 80 },
    description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 1000 },
    category: { type: String, required: [true, 'Category is required'], enum: CATEGORIES },
    location: { type: String, required: [true, 'Location is required'], trim: true, maxlength: 100 },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      validate: {
        validator: (value) => value.getTime() <= Date.now() + MAX_TIMEZONE_OFFSET_MS,
        message: 'Date cannot be in the future',
      },
    },
    status: { type: String, enum: ['open', 'returned'], default: 'open' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Item', itemSchema);
