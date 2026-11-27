// Vercel Serverless Function: POST /api/create-invoice
// Membuat link pembayaran Telegram Stars (XTR) untuk Paket VIP Cyber Slug
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    return res.status(500).json({ error: 'BOT_TOKEN belum diset di Environment Variables Vercel' });
  }

  const { userId = 'guest', stars = 100 } = req.body || {};
  const amount = Math.max(1, Math.min(10000, Number(stars) || 100));

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/createInvoiceLink`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Paket VIP Cyber Slug Squad',
        description: '+1.000 Koin + Bebas Tunggu Iklan Permanen di Cyber Slug: Hyper Squad!',
        payload: `vip_pack_${userId}_${Date.now()}`,
        provider_token: '', // WAJIB string kosong untuk Telegram Stars (XTR)
        currency: 'XTR',
        prices: [{ label: 'Paket VIP Squad', amount }]
      })
    });

    const data = await tgRes.json();
    if (!data.ok) {
      return res.status(400).json({ error: data.description || 'Gagal membuat invoice Telegram' });
    }

    return res.status(200).json({ invoiceUrl: data.result });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}
