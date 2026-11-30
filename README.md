# Vizyon Pelle

[![Node](https://img.shields.io/badge/node-%E2%89%A522.13-16110e?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-0-8a6534?style=flat-square)](package.json)
[![License](https://img.shields.io/badge/license-All%20rights%20reserved-c9a464?style=flat-square)](LICENSE)

> *pelle* (İt.): deri, post. A fur and leather atelier in Beyazıt, Istanbul, and its digital boutique.

**A luxury e-commerce site that feels like walking into the boutique: spin the rack, watch the chandelier light the piece, touch the fur.**

The site is built for an Istanbul atelier that hand-makes full-pelt fox, mink and sable pieces and ships them insured worldwide. It has no framework and no npm packages: a Node.js server with the built-in SQLite, a hand-written single-page storefront, and Canvas 2D for every visual effect. It runs in four languages and four currencies, and comes with a full admin panel the owner runs from a phone.

▶ **Preview:** [vizyon-pelle-production.up.railway.app](https://vizyon-pelle-production.up.railway.app/) · vizyonpelle.com *(coming soon)* · 📷 [@vizyonpellefur](https://www.instagram.com/vizyonpellefur/) · 💬 [WhatsApp](https://wa.me/905458853472)

<img src="docs/media/kapak.jpg" alt="Storefront in light and dark mode" width="100%">

> 🇹🇷 **Türkçe özet:** Vizyon Pelle, Beyazıt'taki kürk ve deri atölyesinin dijital butiği. Ziyaretçi bir ürün listesinde gezinmez; loş bir salonda askıları çevirir, avizenin ışığında parçayı inceler, kürke dokunur. Hiçbir harici paket kullanılmadı: Node.js, yerleşik SQLite ve Canvas. Mağaza Türkçe, İngilizce, Hırvatça ve Romence; fiyatlar TRY, EUR, USD ve RON. Yönetim paneli telefonda bir iOS uygulaması gibi çalışır.

---

## Why

Luxury fur is bought on feel and light, and a grid of thumbnails shows neither. The storefront is staged as a dark salon with a lit rack instead.

| | |
|---|---|
| <img src="docs/media/intro.gif" alt="Intro: a fox tail writes the logo in fur" width="100%"> | **The logo is written in fur.** A fox tail writes "VİZYON PELLE" strand by strand while the site loads. The tail moves with real loading progress (fonts, images, `load`), so the intro doubles as the loading screen. |
| <img src="docs/media/aski-avize.gif" alt="Rotating rack and chandelier" width="100%"> | **The rack turns and the light follows.** Drag the 3D rack and the chandelier goes dark and the pieces dim. Release it and the front piece settles, the chandelier lights up, the coat brightens on the same curve, and a contact shadow falls under its hem. |
| <img src="docs/media/salon.jpg" alt="Fur salon with spotlight rack" width="100%"> | **Every salon is a stage.** Fur, leather, accessories and new season each get a dark atelier rail with a travelling spotlight. Touching a piece puts the light on it. |
| <img src="docs/media/tema-yilbasi.gif" alt="New Year theme" width="100%"> | **The site dresses for the occasion.** New Year, Valentine's, Mother's Day and Black Friday switch on from the admin, either by hand or on a schedule. Each brings ornaments on the chandelier, a light chain on the rack, falling snow or hearts, theme colours, a welcome screen, a gift edit and a linked campaign. |
| <img src="docs/media/404-altin-toz.gif" alt="404 made of gold dust" width="100%"> | **Even the 404 is touchable.** Thousands of gold particles spell "404"; brush them and they scatter, let go and they spring back. The footer logo is a faceted, diamond-white canvas with a passing light sweep. |

<img src="docs/media/temalar.jpg" alt="New Year, Valentine's and Black Friday themes" width="100%">

## Features

| Feature | Description |
|---|---|
| **Storefront** | Rotating 3D rack, salons, product pages with colour variants, size chart and "find my size", back-in-stock alerts, quick buy, bag and checkout |
| **Touch the fur** | Canvas fur simulation for fox, mink and sable that you stroke with the mouse or a finger |
| **Four languages** | Türkçe, English, Hrvatski, Română. Per-language URLs (`/tr`, `/en`, `/hr`, `/ro`), hreflang and sitemap |
| **Four currencies** | TRY, EUR, USD, RON. Rates refresh from the Turkish and European central banks every 3 hours, with a guard against sudden jumps |
| **Occasion themes** | Four themes with manual or scheduled activation, a linked campaign, a gift edit, ribbons on product cards and free gift wrapping with a card note |
| **Sound** | Optional and off by default. Synthesised in Web Audio with no audio files; soft sine tones that respect iOS audio unlock and interruptions |
| **Mobile first** | Designed per screen: bottom sheets with swipe to close, 44 px tap targets, safe-area insets, no iOS zoom on inputs |
| **Admin panel** | Products with quick edit and bulk actions, colour variants, multi-salon placement, per-salon ordering, orders, customers, campaigns and coupons, withdrawals, stock alerts, mail outbox |
| **Photo pipeline** | Automatic background removal (Photoroom or remove.bg), normalisation to a fixed 4:5 transparent canvas, built-in image editor |
| **Translation** | Turkish copy is translated to English, Croatian and Romanian with Claude (fur terminology glossary) or DeepL |
| **EU consumer law** | Tax-inclusive prices, 14-day withdrawal with a withdrawal button, DDP shipping |

## How it works

```
 Browser                                   Server (Node.js ≥ 22.13)
 ┌───────────────────────────┐             ┌────────────────────────────────┐
 │ store.js   SPA router     │  JSON API   │ server.js   routes, auth, SEO  │
 │ fur.js     Canvas effects │ ◄─────────► │ lib/db.js   node:sqlite (WAL)  │
 │ sound.js   Web Audio      │             │ lib/rates   TCMB + ECB rates   │
 │ admin.js   iOS-style panel│             │ lib/cutout  Photoroom/remove.bg│
 └───────────────────────────┘             │ lib/translate  Claude / DeepL  │
                                           │ lib/mailer  Resend/Postmark/…  │
                                           └────────────────────────────────┘
```

| Decision | Why |
|---|---|
| Zero dependencies | Nothing to install, audit or update; `npm start` runs on a bare Node install and the attack surface stays small |
| `node:sqlite` | A single-file database with WAL; backup means copying one folder |
| Vanilla SPA, no framework | Full control over animation timing and bundle size; every page is a plain function |
| Canvas 2D for fur, dust and diamonds | Thousands of strands or particles in one draw call per colour bucket; frame-rate caps and pause when off-screen keep it at 60 fps |
| Server-rendered meta and JSON-LD | Each page gets its own title, description and structured data for search engines without server-side rendering the whole UI |
| Web Audio synthesis | No audio files to download; every sound is generated on demand and only after the visitor turns sound on |
| `prefers-reduced-motion` everywhere | Every animation has a still fallback |

## Admin panel

A professional sidebar layout on desktop and an iOS-style app on phones, with a tab bar, push navigation and edge-swipe back.

<img src="docs/media/admin.jpg" alt="Admin: products" width="100%">

<img src="docs/media/admin-mobil.jpg" alt="Admin on a phone" width="60%">

## On a phone

<img src="docs/media/mobil.jpg" alt="Mobile: rack, menu, product" width="74%"> <img src="docs/media/mobil.gif" alt="Mobile in use" width="24%">

<img src="docs/media/urun.jpg" alt="Product page" width="100%">

## Quick start

```bash
npm start
# Store:  http://localhost:3000/
# Admin:  http://localhost:3000/admin   (set a password on first visit)
```

No `npm install` step: the project has no dependencies. Demo products are seeded on first run.

<details>
<summary>Optional services (.env)</summary>

Copy `.env.example` to `.env` and fill in what you need:

| Key | Purpose |
|---|---|
| `PHOTOROOM_API_KEY` / `REMOVEBG_API_KEY` | Automatic product photo cut-outs |
| `ANTHROPIC_API_KEY` / `DEEPL_API_KEY` | Automatic translation of product copy |
| `MAIL_PROVIDER`, `MAIL_API_KEY`, `MAIL_FROM` | Order and notification e-mail (Resend, Postmark or Brevo) |
| `SITE_URL` | Canonical URLs, sitemap, HSTS and secure cookies in production |

Without keys the site still runs: e-mails go to the admin outbox and photos are used as uploaded.
</details>

Full setup guide (Turkish): [docs/KURULUM.md](docs/KURULUM.md)

## Limitations

- Payments run in demo mode until the iyzico or PayTR integration goes live.
- Legal texts are drafts awaiting legal review.
- Fonts load from Google Fonts for now; self-hosting them is planned for EU privacy.
- Product photos, prices and orders in the screenshots are sample data.

## Roadmap

- [x] Storefront, salons, product pages, checkout
- [x] Admin panel (desktop and iOS-style mobile)
- [x] Occasion themes, gift wrapping, campaigns
- [x] Four languages, four currencies, automatic rates
- [ ] Payment provider (iyzico / PayTR, 3-D Secure, EUR collection)
- [ ] Self-hosted fonts
- [ ] Made-to-measure order flow and video fitting appointments
- [ ] Wishlist and gift cards

## Author

**Numan AK**<br>
Co-founder and e-commerce tech manager, Vizyon Pelle · Computer Engineering, Sakarya University<br>
[GitHub](https://github.com/numanak-b221210105) · [LinkedIn](https://www.linkedin.com/in/numan-ak-b93555210)

**The boutique:** Ordu Caddesi, Marmara Çarşısı No: 11/45, Beyazıt, Istanbul · [Instagram](https://www.instagram.com/vizyonpellefur/) · [WhatsApp +90 545 885 34 72](https://wa.me/905458853472)

© 2026 Vizyon Pelle. All rights reserved. Code, design, images and brand may not be copied or reused without written permission. See [LICENSE](LICENSE).

---
