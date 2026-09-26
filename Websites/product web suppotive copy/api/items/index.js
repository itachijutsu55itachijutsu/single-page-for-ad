import { connectDB } from "../_lib/db.js";
import Item from "../_lib/models/Item.js";

const MAX_IMAGE_CHARS = 4 * 1024 * 1024; // ~4MB of base64 text, stays under
// Vercel's default request body limit and MongoDB's 16MB document limit.

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  if (req.method === "GET") {
    const items = await Item.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.status(200).json({ items });
  }

  if (req.method === "POST") {
    const { name, image } = req.body || {};

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Name is required." });
    }
    if (!image || typeof image !== "string" || !image.startsWith("data:image/")) {
      return res.status(400).json({ error: "A valid image is required." });
    }
    if (image.length > MAX_IMAGE_CHARS) {
      return res.status(413).json({ error: "Image is too large." });
    }

    const item = await Item.create({ name: name.trim(), image });
    return res.status(201).json({ item });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}
