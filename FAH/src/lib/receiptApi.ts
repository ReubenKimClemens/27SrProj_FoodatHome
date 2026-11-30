import { CATEGORIES } from "./categories";
import { fromUsDateString } from "./dates";
import { getTextFromImage } from "./mockApi";
import { parseReceipt, type ParsedReceipt, type ReceiptItem } from "./receiptParser";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

type ServerItem = Pick<ReceiptItem, "itemName" | "quantity" | "unit" | "price" | "category">;

type ServerResponse = {
  receipt: { storeName: string; date: string; total: number | null; items: ServerItem[] };
  needsReview: boolean;
};

export type ScanImage = { uri: string; base64?: string | null; mimeType?: string | null };

export type ScanResult = {
  receipt: ParsedReceipt;
  needsReview: boolean;
};

export async function scanReceipt(image: ScanImage): Promise<ScanResult> {
  if (!API_URL) {
    const text = await getTextFromImage(image.uri);
    return { receipt: parseReceipt(text), needsReview: false };
  }

  if (!image.base64) throw new Error("Could not read that photo. Please try again.");

  let res: Response;
  try {
    res = await fetch(`${API_URL}/parse-receipt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageBase64: image.base64,
        mediaType: image.mimeType ?? "image/jpeg",
      }),
    });
  } catch {
    throw new Error("Can't reach the receipt scanner. Check your connection.");
  }
  if (!res.ok) throw new Error("Could not read the receipt. Please try again.");

  const data = (await res.json()) as ServerResponse;
  if (data.receipt.items.length === 0) {
    throw new Error("We couldn't find a receipt in that photo. Try again with better lighting.");
  }

  const stamp = Date.now();
  const items: ReceiptItem[] = data.receipt.items.map((it, i) => {
    const quantity = it.quantity > 0 ? it.quantity : 1;
    return {
      id: stamp + i,
      itemName: it.itemName,
      quantity,
      // The server sends the printed line price; the app stores the price of one
      price: Math.round((it.price / quantity) * 100) / 100,
      category: CATEGORIES.find((c) => c === it.category) ?? "Misc",
      unit: it.unit ?? "",
      date: "",
      note: "",
    };
  });

  return {
    receipt: {
      storeName: data.receipt.storeName,
      date: fromUsDateString(data.receipt.date),
      total: data.receipt.total,
      items,
    },
    needsReview: data.needsReview,
  };
}