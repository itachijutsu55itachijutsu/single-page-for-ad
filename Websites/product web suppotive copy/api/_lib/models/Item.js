import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60,
  },
  image: {
    // Stored as a base64 data URL, e.g. "data:image/jpeg;base64,...."
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Reuse the compiled model across warm serverless invocations.
export default mongoose.models.Item || mongoose.model("Item", ItemSchema);
