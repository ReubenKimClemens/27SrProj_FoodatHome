import "dotenv/config";
import cors from "cors";
import express from "express";
import Anthropic from "@anthropic-ai/sdk";


const client = new Anthropic();

const MODEL = process.env.CLAUDE_MODEL ?? "claude-sonnet-5-5"; 
const PORT = process.env.PORT ?? 3000;


const CATEGORIES = [
  "Produce",
  "Dairy",
  "Protein",
  "Drinks",
  "Spices",
  "Dry Goods",
  "Condiments",
  "Leftovers",
  "Other",
];

const RECEIPT_TOOL = {
  name: "record_receipt",
  description: "Record the data read from a photo of a store receipt.",
  input_schema: {
    type: "object",
    properties: {
      storeName: { type: "string", description: "Store name, e.g. Walmart. Empty string if not visible." },
      date: { type: "string", description: "Purchase date as MM/DD/YYYY. Empty string if not visible." },
      subtotal: { type: ["number", "null"], description: "Printed subtotal, or null." },
      tax: { type: ["number", "null"], description: "Total printed tax, or null." },
      total: { type: ["number", "null"], description: "Printed final total, or null if unreadable." },
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            itemName: { type: "string", description: "Item name as printed (fix only obvious misreads)." },
            quantity: { type: "integer", minimum: 1 },
            price: { type: "number", description: "Printed LINE price for the whole quantity, not the unit price." },
            category: { type: "string", enum: CATEGORIES },
          },
          required: ["itemName", "quantity", "price", "category"],
        },
      },
    },
    required: ["storeName", "date", "subtotal", "tax", "total", "items"],
  },
};

const SYSTEM_PROMPT = `You read photos of store receipts and record them with the record_receipt tool.
Rules:
- Always respond by calling the record_receipt tool exactly once. Never reply with plain text.
- Only include purchased items in "items". Never include subtotal, tax, total, tip, change, or payment lines (VISA, CASH, TEND, etc.).
- If a line shows a quantity (for example "2 x LARGE EGGS 12CT 5.96"), quantity is 2 and price is the printed line price 5.96.
- Coupons and discounts are their own item with a NEGATIVE price.
- Never guess. If an item or number is unreadable, leave that item out (or use null for subtotal/tax/total).
- If the image is not a receipt, return empty strings, null numbers, and an empty items array.`;

const round2 = (n) => Math.round(n * 100) / 100;

// The phone's image picker can compress a PNG to JPEG but still label it PNG,
// and Claude rejects a mismatch, so read the real type from the file's first bytes
function detectMediaType(base64, fallback) {
  if (base64.startsWith("/9j/")) return "image/jpeg";
  if (base64.startsWith("iVBORw0KGgo")) return "image/png";
  if (base64.startsWith("R0lGOD")) return "image/gif";
  if (base64.startsWith("UklGR")) return "image/webp";
  return fallback;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "15mb" })); 

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/parse-receipt", async (req, res) => {
  try {
    const { imageBase64, mediaType = "image/jpeg" } = req.body ?? {};
    if (!imageBase64) return res.status(400).json({ error: "imageBase64 is required" });

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      tools: [RECEIPT_TOOL],
      tool_choice: { type: "auto" },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: detectMediaType(imageBase64, mediaType), data: imageBase64 },
            },
            { type: "text", text: "Extract this receipt." },
          ],
        },
      ],
    });

    const block = response.content.find((b) => b.type === "tool_use");
    if (!block) throw new Error("Model returned no tool output");
    const r = block.input;


    const itemsSum = round2(r.items.reduce((sum, i) => sum + i.price, 0));
    const needsReview =
      r.subtotal != null ? Math.abs(itemsSum - r.subtotal) > 0.05 : r.total == null;

    res.json({
      receipt: { storeName: r.storeName, date: r.date, total: r.total, items: r.items },
      needsReview,
    });
  } catch (err) {
    console.error("parse-receipt failed:", err);
    res.status(500).json({ error: "Could not read the receipt." });
  }
});


app.listen(PORT, "0.0.0.0", () => console.log(`Receipt server on http://localhost:${PORT}`));