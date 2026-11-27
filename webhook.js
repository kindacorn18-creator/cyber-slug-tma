// Vercel Serverless Function: POST /api/webhook
// 1. Menyetujui otomatis pre_checkout_query agar pembayaran Telegram Stars sukses
// 2. Membalas perintah /start dengan tombol langsung buka game Mini App
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, status: 'Cyber Slug Bot Webhook Ready' });
  }

  const botToken = process.env.BOT_TOKEN;
  const appUrl = process.env.APP_URL || `https://${req.headers.host}`;
  if (!botToken) {
    return res.status(200).json({ ok: false, error: 'BOT_TOKEN missing' });
  }

  const update = req.body || {};

  try {
    // Wajib jawab pre_checkout_query dalam < 10 detik agar pembayaran Stars berhasil
    if (update.pre_checkout_query) {
      await fetch(`https://api.telegram.org/bot${botToken}/answerPreCheckoutQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pre_checkout_query_id: update.pre_checkout_query.id,
          ok: true
        })
      });
    }

    // Balas /start dengan tombol Play Mini App
    if (update.message && update.message.text && update.message.text.startsWith('/start')) {
      const chatId = update.message.chat.id;
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: '🚀 Selamat datang di *Cyber Slug: Hyper Squad!*\n\n20 Episode Misi, 6 Hero, 10 Senjata Unik & Boss seru menantimu. Klik tombol di bawah untuk langsung main!',
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [[
              { text: '🎮 Main Sekarang!', web_app: { url: appUrl } }
            ]]
          }
        })
      });
    }
  } catch (err) {
    console.error('Webhook error:', err);
  }

  return res.status(200).json({ ok: true });
}
