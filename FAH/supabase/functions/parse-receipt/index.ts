import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import { corsHeaders } from "@supabase/supabase-js/cors";

// The key comes from the ANTHROPIC_API_KEY secret in Supabase.
// Supabase drops a request after 150 seconds, so one retry has to fit inside that.
const client = new Anthropic({ timeout: 60_000, maxRetries: 1 });

const MODEL = Deno.env.get("CLAUDE_MODEL") ?? "claude-sonnet-5-5";
const MAX_IMAGE_CHARS = 10_000_000;

// Same 12 categories as the app (src/lib/categories.ts)
const CATEGORIES = [
  "Produce",
  "Protein",
  "Wheat",
  "Dairy",
  "Drinks",
  "Snacks",
  "Pantry",
  "Sauces",
  "Spices",
  "Leftover",
  "Frozen",
  "Misc",
];

const RECEIPT_TOOL = {
  name: "record_receipt" as const,
  description: "Record the data read from a photo of a store receipt.",
  // Strict makes Claude's answer match this schema exactly
  strict: true,
  input_schema: {
    type: "object" as const,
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
            quantity: { type: "number", description: "How many were bought, at least 1. Weight for items sold by weight." },
            unit: { type: "string", description: "Unit printed for the quantity, like lb, oz or gal. Empty string if none." },
            price: { type: "number", description: "Printed LINE price for the whole quantity, not the unit price." },
            category: { type: "string", enum: CATEGORIES },
          },
          required: ["itemName", "quantity", "unit", "price", "category"],
          additionalProperties: false,
        },
      },
    },
    required: ["storeName", "date", "subtotal", "tax", "total", "items"],
    additionalProperties: false,
  },
};

const SYSTEM_PROMPT = `You read photos of store receipts and record them with the record_receipt tool.
Rules:
- Always respond by calling the record_receipt tool exactly once. Never reply with plain text.
- Only include purchased items in "items". Never include subtotal, tax, total, tip, change, or payment lines (VISA, CASH, TEND, etc.).
- If a line shows a quantity (for example "2 x LARGE EGGS 12CT 5.96"), quantity is 2 and price is the printed line price 5.96.
- Coupons and discounts are their own item with a NEGATIVE price.
- Never guess. If an item or number is unreadable, leave that item out (or use null for subtotal/tax/total).
- If the image is not a receipt, return empty strings, null numbers, and an empty items array.
- Category guide: Protein = meat, fish, eggs, tofu. Wheat = bread, pasta, tortillas, cereal. Pantry = rice, beans, canned and dry goods. Sauces = condiments and dressings. Leftover = prepared or ready-to-eat meals. Frozen = anything sold frozen. Misc = non-food.`;

type ReceiptInput = {
  storeName: string;
  date: string;
  subtotal: number | null;
  tax: number | null;
  total: number | null;
  items: { itemName: string; quantity: number; unit: string; price: number; category: string }[];
};

type MediaType = "image/jpeg" | "image/png" | "image/gif" | "image/webp";

const round2 = (n: number) => Math.round(n * 100) / 100;

// The phone's image picker can compress a PNG to JPEG but still label it PNG,
// and Claude rejects a mismatch, so read the real type from the file's first bytes
function detectMediaType(base64: string): MediaType {
  if (base64.startsWith("iVBORw0KGgo")) return "image/png";
  if (base64.startsWith("R0lGOD")) return "image/gif";
  if (base64.startsWith("UklGR")) return "image/webp";
  return "image/jpeg";
}

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

// Supabase's own check lets the public app key through, and that key can be read
// out of the app, so make sure a real signed-in user is asking
async function isSignedIn(req: Request): Promise<boolean> {
  const token = req.headers.get("Authorization")?.replace(/^Bearer /i, "");
  const apiKey = req.headers.get("apikey");
  if (!token || !apiKey) return false;
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, apiKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  return !error && !!data.user;
}

async function readReceipt(imageBase64: string) {
  const response = await client.messages.create({
    model: MODEL,
    // Also covers Claude's thinking, so leave room for long receipts
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    tools: [RECEIPT_TOOL],
    tool_choice: { type: "auto" },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: detectMediaType(imageBase64), data: imageBase64 },
          },
          { type: "text", text: "Extract this receipt." },
        ],
      },
    ],
  });

  if (response.stop_reason === "max_tokens") return null;
  const block = response.content.find((b) => b.type === "tool_use");
  if (!block) throw new Error(`No receipt in Claude's answer (${response.stop_reason})`);
  return block.input as ReceiptInput;
}

Deno.serve(async (req) => {
  // Browsers ask first; only the web preview needs this
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (!(await isSignedIn(req))) return reply({ error: "Please log in to scan a receipt." }, 401);

    const { imageBase64 } = await req.json().catch(() => ({}));
    if (typeof imageBase64 !== "string" || !imageBase64) {
      return reply({ error: "Could not read that photo. Please try again." }, 400);
    }
    if (imageBase64.length > MAX_IMAGE_CHARS) return reply({ error: "That photo is too large." }, 413);

    const r = await readReceipt(imageBase64);
    if (!r) return reply({ error: "That receipt is too long to read in one photo. Try it in two parts." }, 422);

    const itemsSum = round2(r.items.reduce((sum, i) => sum + i.price, 0));
    const needsReview = r.subtotal != null ? Math.abs(itemsSum - r.subtotal) > 0.05 : r.total == null;

    return reply({
      receipt: { storeName: r.storeName, date: r.date, total: r.total, items: r.items },
      needsReview,
    });
  } catch (err) {
    console.error("parse-receipt failed:", err);
    return reply({ error: "Could not read the receipt. Please try again." }, 500);
  }
});
