import { prisma } from "./prisma";

/**
 * Pengaturan aplikasi (tabel `settings`, key-value).
 * Nilai default dipakai bila baris belum ada di database.
 */
export const DEFAULT_SETTINGS = {
  businessName: "PencatatanWiFi",
  businessAddress: "",
  receiptFooter: "Terima kasih sudah berlangganan.",
  receiptWidth: "58",
  taxEnabled: "0",
  taxPercent: "11",
  waTemplateReminder:
    "Halo {nama}, ini pengingat tagihan internet periode {periode} sebesar Rp {nominal}. Jatuh tempo tanggal {jatuh_tempo}. Mohon segera melakukan pembayaran. Terima kasih — {bisnis}",
  waTemplateReceipt:
    "*Struk Pembayaran {bisnis}*\n\nPelanggan: {nama}\nPaket: {paket}\nPeriode: {periode}\nTotal: Rp {nominal}\nStatus: LUNAS\nTanggal: {tanggal}\n\nTerima kasih.",
  telegramBotToken: "",
  telegramChatId: "",
} as const;

export type AppSettingsKey = keyof typeof DEFAULT_SETTINGS;
export type AppSettings = Record<AppSettingsKey, string>;

export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as AppSettingsKey[];

export async function getSettings(): Promise<AppSettings> {
  const rows = await prisma.setting.findMany();
  const saved = new Map(rows.map((r) => [r.key, r.value]));
  const result = { ...DEFAULT_SETTINGS } as AppSettings;
  for (const key of SETTING_KEYS) {
    const value = saved.get(key);
    if (value !== undefined) result[key] = value;
  }
  return result;
}

export async function saveSettings(values: Partial<AppSettings>) {
  const entries = Object.entries(values).filter(([key]) =>
    (SETTING_KEYS as string[]).includes(key)
  );

  for (const [key, value] of entries) {
    const text = String(value ?? "");
    await prisma.setting.upsert({
      where: { key },
      update: { value: text },
      create: { key, value: text },
    });
  }
}
