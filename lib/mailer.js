// E-posta gönderimi. Harici paket yok: servislerin HTTP API'si fetch ile çağrılır.
// Ortam değişkenleri (canlıda):
//   MAIL_PROVIDER = resend | postmark | brevo      (boşsa e-posta gönderilmez, yalnızca admin > E-posta kutusu'na yazılır)
//   MAIL_API_KEY  = servisin anahtarı
//   MAIL_FROM     = "Vizyon Pelle <siparis@vizyonpelle.com>"  (alan adının SPF/DKIM kayıtları serviste doğrulanmış olmalı)
const P = (process.env.MAIL_PROVIDER || '').toLowerCase();
const KEY = process.env.MAIL_API_KEY || '';
const FROM = process.env.MAIL_FROM || 'Vizyon Pelle <info@vizyonpelle.example>';
export const mailLive = !!(P && KEY);
export const mailInfo = () => ({ provider: mailLive ? P : '', from: mailLive ? FROM : '' });

const fromParts = () => { const m = /^(.*)<(.+)>$/.exec(FROM); return m ? { name: m[1].trim(), email: m[2].trim() } : { name: '', email: FROM }; };
const text = (html) => html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|tr|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\n{3,}/g, '\n\n').trim();

// Markalı e-posta şablonu: tablo tabanlı, satır içi stiller (e-posta istemcileri harici CSS okumaz).
export function layout(body, { site = '', footer = '' } = {}) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f4efe8">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4efe8;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fbf8f3;border:1px solid #e6dccd">
<tr><td style="padding:34px 36px 18px;text-align:center;border-bottom:1px solid #e6dccd"><div style="font-family:Georgia,'Times New Roman',serif;letter-spacing:.32em;font-size:22px;color:#1a120d">VİZYON PELLE</div></td></tr>
<tr><td style="padding:30px 36px 34px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.65;color:#2a201a">${body}</td></tr>
<tr><td style="padding:18px 36px 26px;border-top:1px solid #e6dccd;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#8a7c6e;text-align:center">${footer}${site ? `<br><a href="${site}" style="color:#8a6a3c">${site.replace(/^https?:\/\//, '')}</a>` : ''}</td></tr>
</table></td></tr></table></body></html>`;
}

// files: [{ name, content (base64), type }] — yedek e-postası gibi ekler için
export async function deliver(to, subject, html, files = []) {
  if (!mailLive) return 'yerel';
  const f = fromParts();
  let url, headers = { 'Content-Type': 'application/json', Accept: 'application/json' }, body;
  if (P === 'resend') { url = 'https://api.resend.com/emails'; headers.Authorization = `Bearer ${KEY}`; body = { from: FROM, to: [to], subject, html, text: text(html), ...(files.length ? { attachments: files.map((f) => ({ filename: f.name, content: f.content })) } : {}) }; }
  else if (P === 'postmark') { url = 'https://api.postmarkapp.com/email'; headers['X-Postmark-Server-Token'] = KEY; body = { From: FROM, To: to, Subject: subject, HtmlBody: html, TextBody: text(html), MessageStream: 'outbound', ...(files.length ? { Attachments: files.map((f) => ({ Name: f.name, Content: f.content, ContentType: f.type || 'application/octet-stream' })) } : {}) }; }
  else if (P === 'brevo') { url = 'https://api.brevo.com/v3/smtp/email'; headers['api-key'] = KEY; body = { sender: { name: f.name || 'Vizyon Pelle', email: f.email }, to: [{ email: to }], subject, htmlContent: html, textContent: text(html), ...(files.length ? { attachment: files.map((f) => ({ name: f.name, content: f.content })) } : {}) }; }
  else return 'hata: bilinmeyen MAIL_PROVIDER';
  try {
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(files.length ? 60000 : 15000) });
    return r.ok ? 'gönderildi' : `hata: ${r.status}`;
  } catch (e) { return `hata: ${e.name === 'TimeoutError' ? 'zaman aşımı' : 'bağlantı'}`; }
}
