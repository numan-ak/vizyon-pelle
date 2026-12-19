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
// Koyu espresso başlıkta altın VP monogramı, fildişi gövde, altın ince çizgiler ve Vizyon Pelle imzası (dile göre).
const SIGN = {
  tr: { regards: 'Saygılarımızla,', team: 'İstanbul atölyesi', wa: 'WhatsApp', visit: 'Butiğimiz', tag: 'KÜRK &amp; DERİ ATÖLYESİ · İSTANBUL' },
  en: { regards: 'With warm regards,', team: 'Istanbul atelier', wa: 'WhatsApp', visit: 'Boutique', tag: 'FUR &amp; LEATHER ATELIER · ISTANBUL' },
  hr: { regards: 'Srdačan pozdrav,', team: 'Atelje u Istanbulu', wa: 'WhatsApp', visit: 'Butik', tag: 'ATELJE KRZNA I KOŽE · ISTANBUL' },
  ro: { regards: 'Cu stimă,', team: 'Atelierul din Istanbul', wa: 'WhatsApp', visit: 'Boutique', tag: 'ATELIER DE BLĂNURI ȘI PIELE · ISTANBUL' },
};
const e = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function layout(body, { site = '', footer = '', lang = 'tr', store = {} } = {}) {
  const L = SIGN[lang] || SIGN.tr, base = (site || '').replace(/\/$/, ''), host = base.replace(/^https?:\/\//, '');
  const serif = "Georgia,'Times New Roman',Times,serif", sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const gold = '#a8834a', ink = '#1d1611', mute = '#857766', line = '#e4d8c6';
  const phone = store.phone || '', wa = (store.whatsapp || '').replace(/[^\d]/g, ''), ig = store.instagram || '';
  const adr = String(store.address || '').split(',').map((x) => x.trim()).filter((x) => x && !/^(türkiye|turkey|turkiye)$/i.test(x));
  const adrTxt = adr.length > 2 ? `${adr.slice(0, 2).join(', ')}<br>${adr.slice(2).join(' · ')}` : adr.join(', ');
  const a = (href, txt) => `<a href="${e(href)}" style="color:${ink};text-decoration:none;white-space:nowrap;border-bottom:1px solid ${line}">${txt}</a>`;
  const contact = [phone && a(`tel:${phone.replace(/\s+/g, '')}`, e(phone)), wa && a(`https://wa.me/${wa}`, L.wa), ig && a(`https://instagram.com/${ig}`, `@${e(ig)}`)].filter(Boolean).join(`<span style="color:${gold};padding:0 10px">·</span>`);
  return `<!doctype html><html lang="${e(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Vizyon Pelle</title><style>@media (max-width:520px){.px{padding-left:26px!important;padding-right:26px!important}.hd{padding-top:32px!important}}</style></head>
<body style="margin:0;padding:0;background:#efe8dd;-webkit-text-size-adjust:100%">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efe8dd"><tr><td align="center" style="padding:36px 12px 40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-collapse:collapse">
<tr><td class="hd" align="center" bgcolor="#14100d" style="background:#14100d;padding:40px 24px 30px">
${base ? `<a href="${e(base)}" style="text-decoration:none"><img src="${e(base)}/assets/mail-mark.png" width="64" height="64" alt="VP" style="display:block;border:0;width:64px;height:64px;margin:0 auto 18px"></a>` : ''}
<div style="font-family:${serif};font-size:21px;letter-spacing:.42em;color:#efe4cf;padding-left:.42em">VİZYON PELLE</div>
<div style="font-family:${sans};font-size:9.5px;letter-spacing:.34em;color:${gold};margin-top:12px;padding-left:.34em">${L.tag}</div>
</td></tr>
<tr><td height="3" bgcolor="${gold}" style="background:linear-gradient(90deg,#6f5530,#d8bb84,#6f5530);background-color:${gold};height:3px;line-height:3px;font-size:0">&nbsp;</td></tr>
<tr><td class="px" bgcolor="#fbf8f3" style="background:#fbf8f3;padding:46px 48px 14px;font-family:${sans};font-size:15px;line-height:1.75;color:#2c231c">${body}</td></tr>
<tr><td class="px" bgcolor="#fbf8f3" style="background:#fbf8f3;padding:18px 48px 44px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-top:1px solid ${gold};width:44px;font-size:0;line-height:0">&nbsp;</td></tr></table>
<div style="font-family:${serif};font-style:italic;font-size:16px;color:${mute};margin-top:20px">${L.regards}</div>
<div style="font-family:${serif};font-size:20px;letter-spacing:.16em;color:${ink};margin-top:8px">Vizyon Pelle</div>
<div style="font-family:${sans};font-size:10px;letter-spacing:.26em;text-transform:uppercase;color:${gold};margin-top:6px">${e(L.team)}</div>
${contact ? `<div style="font-family:${sans};font-size:13px;line-height:1.7;color:${ink};margin-top:18px">${contact}</div>` : ''}
${adrTxt ? `<div style="font-family:${sans};font-size:12.5px;line-height:1.65;color:${mute};margin-top:10px">${adrTxt}</div>` : ''}
</td></tr>
<tr><td align="center" bgcolor="#14100d" style="background:#14100d;padding:26px 30px 28px;font-family:${sans};font-size:11px;line-height:1.8;color:#9c8f7f">
${host ? `<a href="${e(base)}" style="font-family:${serif};font-size:13px;letter-spacing:.22em;color:#efe4cf;text-decoration:none">${e(host.toUpperCase())}</a><br>` : ''}
${footer ? `<span style="letter-spacing:.04em">${footer}</span>` : ''}
</td></tr>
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
