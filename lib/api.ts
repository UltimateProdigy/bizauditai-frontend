const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Demo user ID — replace with real auth (NextAuth, Clerk, etc.)
export const DEMO_USER_ID = "demo-user-bizaudit-001";

// ── Types ──────────────────────────────────────────────────
export interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface AuditedReceipt {
  merchantName: string;
  date: string;
  currency: string;
  items: ReceiptItem[];
  statedSubtotal: number;
  statedTax: number;
  statedTotal: number;
  calculatedTotal: number;
  auditPassed: boolean;
  auditNotes: string;
}

export interface SavedReceipt {
  id: string;
  merchantName: string;
  date: string;
  statedTotal: number;
  calculatedTotal: number;
  auditPassed: boolean;
  auditNotes: string | null;
  imageUrl: string | null;
  items: ReceiptItem[];
  createdAt: string;
}

export interface ReceiptStats {
  totalSpent: number;
  failedAudits: number;
  monthlySpend: number;
  total: number;
}

// ── API Calls ──────────────────────────────────────────────

/** Send image to backend → Gemini audit */
export async function auditReceipt(
  file: File
): Promise<{ data: AuditedReceipt; imageBase64: string }> {
  const formData = new FormData();
  formData.append("receipt", file);

  const res = await fetch(`${BASE_URL}/api/audit`, {
    method: "POST",
    body: formData,
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Audit failed. Please try again.");
  return json;
}

/** Persist audited receipt to database */
export async function saveReceipt(
  auditData: AuditedReceipt,
  imageBase64: string
): Promise<SavedReceipt> {
  const res = await fetch(`${BASE_URL}/api/receipts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      auditData,
      imageBase64,
      userId: DEMO_USER_ID,
    }),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to save receipt.");
  return json.receipt;
}

/** Load all receipts + stats for the demo user */
export async function fetchReceipts(): Promise<{
  receipts: SavedReceipt[];
  stats: ReceiptStats;
}> {
  const res = await fetch(
    `${BASE_URL}/api/receipts?userId=${DEMO_USER_ID}`
  );
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to fetch receipts.");
  return json;
}

/** Delete a single receipt */
export async function deleteReceipt(id: string): Promise<void> {
  await fetch(`${BASE_URL}/api/receipts/${id}`, { method: "DELETE" });
}

/** Export all receipts as a CSV file (client-side) */
export function exportToCSV(receipts: SavedReceipt[]): void {
  const headers = [
    "Merchant",
    "Date",
    "Stated Total (NGN)",
    "Calculated Total (NGN)",
    "Audit Passed",
    "Discrepancy (NGN)",
    "Notes",
  ];

  const rows = receipts.map((r) => [
    `"${r.merchantName.replace(/"/g, "'")}"`,
    new Date(r.date).toLocaleDateString("en-NG"),
    r.statedTotal.toFixed(2),
    r.calculatedTotal.toFixed(2),
    r.auditPassed ? "YES" : "NO",
    Math.abs(r.statedTotal - r.calculatedTotal).toFixed(2),
    `"${(r.auditNotes || "").replace(/"/g, "'")}"`,
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bizaudit-export-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Format number as NGN currency */
export function fmt(n: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(n);
}
