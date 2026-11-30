import { FunctionsFetchError, FunctionsHttpError } from "@supabase/supabase-js";

import { CATEGORIES } from "./categories";
import { fromUsDateString } from "./dates";
import type { ParsedReceipt, ReceiptItem } from "./receiptParser";
import { supabase } from "./supabase";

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

// The function explains what went wrong, like a receipt that's too long
async function scanError(error: unknown): Promise<string> {
  if (error instanceof FunctionsFetchError) return "Can't reach the receipt scanner. Check your connection.";
  if (error instanceof FunctionsHttpError) {
    const body = await error.context.json().catch(() => null);
    if (typeof body?.error === "string") return body.error;
  }
  return "Could not read the receipt. Please try again.";
}

export async function scanReceipt(image: ScanImage): Promise<ScanResult> {
  if (!image.base64) throw new Error("Could not read that photo. Please try again.");

  const { data, error } = await supabase.functions.invoke<ServerResponse>("parse-receipt", {
    body: { imageBase64: image.base64 },
  });
  if (error || !data) throw new Error(await scanError(error));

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