import { getSettings } from "./settings";

export type TelegramResult = { ok: boolean; message: string };

/**
 * Kirim pesan teks ke chat Telegram memakai Bot API.
 * Token & Chat ID diambil dari halaman Pengaturan. Tidak pernah melempar error
 * agar alur pembayaran tetap berhasil walau Telegram sedang bermasalah.
 */
export async function sendTelegramMessage(text: string): Promise<TelegramResult> {
  const settings = await getSettings();
  const token = settings.telegramBotToken.trim();
  const chatId = settings.telegramChatId.trim();

  if (!token || !chatId) {
    return {
      ok: false,
      message: "Bot Token / Chat ID Telegram belum diatur di Pengaturan.",
    };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10000),
    });

    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; description?: string }
      | null;

    if (!res.ok || (data && data.ok === false)) {
      return {
        ok: false,
        message: data?.description || `Telegram menolak permintaan (HTTP ${res.status}).`,
      };
    }

    return { ok: true, message: "Pesan Telegram terkirim." };
  } catch (err) {
    return {
      ok: false,
      message: `Gagal menghubungi Telegram: ${
        err instanceof Error ? err.message : "kesalahan jaringan"
      }`,
    };
  }
}
