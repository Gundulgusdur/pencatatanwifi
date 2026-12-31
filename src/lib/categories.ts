/**
 * Daftar kategori keuangan.
 *
 * Kategori sengaja dibuat tetap (bukan input bebas) supaya rekap per kategori
 * konsisten dan tidak pecah karena salah ketik. Keterangan detail tetap bisa
 * ditulis bebas di kolom `description`.
 */

export type TransactionType = "income" | "expense";

export const INCOME_CATEGORIES = [
  "Instalasi",
  "Add-on",
  "Denda",
  "Lain-lain",
] as const;

export const EXPENSE_CATEGORIES = [
  "Bandwidth / Uplink",
  "Listrik",
  "Gaji",
  "Perawatan",
  "Perangkat",
  "Lain-lain",
] as const;

/** Label panjang untuk ditampilkan di UI. */
export const TYPE_LABEL: Record<TransactionType, string> = {
  income: "Pemasukan",
  expense: "Pengeluaran",
};

/** Kategori sesuai jenis transaksi. */
export function categoriesFor(type: TransactionType): readonly string[] {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}
