// Ülke listeleri ve kargo bölgeleri. Ülke adları tarayıcıda Intl.DisplayNames ile her dilde üretilir; burada yalnızca ISO kodları var.
export const ALL = ('AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ ' +
  'DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ ' +
  'OM PA PE PF PG PH PK PL PM PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
  'UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW').split(' ');
// Avrupa Birliği (27 üye): ithalat KDV'si ve gümrük fiyata dahil (DDP).
export const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
// AB dışındaki Avrupa: ayrı kargo bölgesi, vergiler kapıda (DAP).
export const EUROPE = 'AD AL BA BY CH FO GB GG GI IM IS JE LI MC MD ME MK NO RS SM UA VA XK'.split(' ');
// Gönderim yapılmayan ülkelerin varsayılanı: kuryelerin ve kart ödemesinin çalışmadığı yerler. Admin > Kargo'dan değişir.
export const DEFAULT_BLOCKED = ['KP', 'IR', 'SY', 'CU'];
// AB ithalat KDV oranları (bilgi amaçlı, DDP'de fiyata dahil).
export const VAT = { AT: 20, BE: 21, BG: 20, HR: 25, CY: 19, CZ: 21, DK: 25, EE: 24, FI: 25.5, FR: 20, DE: 19, GR: 24, HU: 27, IE: 23, IT: 22, LV: 21, LT: 21, LU: 17, MT: 18, NL: 21, PL: 23, PT: 23, RO: 21, SK: 23, SI: 22, ES: 21, SE: 25 };

export const zoneOf = (cc) => (cc === 'TR' ? 'TR' : EU.includes(cc) ? 'EU' : EUROPE.includes(cc) ? 'EUROPE' : 'WORLD');
export const dutyOf = (cc) => (zoneOf(cc) === 'TR' || zoneOf(cc) === 'EU' ? 'DDP' : 'DAP');
export const ZONES = ['TR', 'EU', 'EUROPE', 'WORLD'];
export const DEFAULT_ZONES = {
  TR: { fee: 0, free: 0, days: '1–3' },
  EU: { fee: 45, free: 1500, days: '3–6' },
  EUROPE: { fee: 65, free: 2000, days: '4–8' },
  WORLD: { fee: 95, free: 3000, days: '5–10' },
};
