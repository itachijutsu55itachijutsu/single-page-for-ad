import { connectDB } from "../_lib/db.js";
import Item from "../_lib/models/Item.js";

export default async function handler(req, res) {
  const { id } = req.query;

  try {
    await connectDB();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  if (req.method === "DELETE") {
    const deleted = await Item.findByIdAndDelete(id).catch(() => null);
    if (!deleted) {
      return res.status(404).json({ error: "Item not found." });
    }
    return res.status(200).json({ ok: true });
  }

  if (req.method === "GET") {
    const item = await Item.findById(id).lean().catch(() => null);
    if (!item) {
      return res.status(404).json({ error: "Item not found." });
    }
    return res.status(200).json({ item });
  }

  res.setHeader("Allow", ["GET", "DELETE"]);
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}
