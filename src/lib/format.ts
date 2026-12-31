/**
 * Helper format yang dipakai di banyak halaman.
 * Dikumpulkan di sini supaya tidak ada duplikasi `toLocaleString` tersebar.
 */

/** 150000 → "150.000" */
export function formatRupiah(value: number): string {
  return Number(value).toLocaleString("id-ID");
}

/** 150000 → "Rp 150.000" */
export function formatRupiahWithPrefix(value: number): string {
  return `Rp ${formatRupiah(value)}`;
}

/** Date → "2026-11" (periode tagihan / filter bulan). */
export function toPeriod(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** Date → "2026-11-13" untuk nilai input type="date". */
export function toDateInput(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Normalisasi nomor WhatsApp ke format `628xxx` (PRD §3.2).
 * "0812-3456-7890" / "+62 812..." / "812..." → "62812...".
 */
export function normalizeWaNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}
