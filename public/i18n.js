// Mağaza metinleri: English, Hrvatski, Română. Yayından önce anadili bu dillerde olan biri kontrol etmeli.
window.VP_LANGS = { en: { name: 'English', locale: 'en-IE', cur: 'EUR' }, hr: { name: 'Hrvatski', locale: 'hr-HR', cur: 'EUR' }, ro: { name: 'Română', locale: 'ro-RO', cur: 'RON' } };

window.VP_SALONS = {
  mink: { en: ['Mink Salon', 'Full-pelt mink coats and jackets under warm light.'], hr: ['Salon nerca', 'Bunde i jakne od cijelih krzna nerca, pod toplim svjetlom.'], ro: ['Salonul de nurcă', 'Paltoane și jachete din nurcă integrală, în lumină caldă.'] },
  leather: { en: ['Leather Gallery', 'Lamb nappa and suede, with fur-collared styles.'], hr: ['Galerija kože', 'Janjeća nappa i brušena koža, modeli s krznenim ovratnikom.'], ro: ['Galeria de piele', 'Piele nappa de miel și velur, modele cu guler de blană.'] },
  accessories: { en: ['Accessories', 'Fur hats, stoles and fur-trimmed bags.'], hr: ['Modni dodaci', 'Krznene kape, etole i torbe s krznom.'], ro: ['Accesorii', 'Căciuli de blană, etole și genți cu detalii de blană.'] },
  new: { en: ['New Season', 'The newest pieces from the atelier.'], hr: ['Nova sezona', 'Najnoviji komadi iz ateljea.'], ro: ['Sezon nou', 'Cele mai noi piese din atelier.'] },
};
window.VP_TYPES = { coat: { en: 'Coat', hr: 'Bunda', ro: 'Palton' }, jacket: { en: 'Jacket', hr: 'Jakna', ro: 'Jachetă' }, vest: { en: 'Vest', hr: 'Prsluk', ro: 'Vestă' }, stole: { en: 'Stole', hr: 'Etola', ro: 'Etolă' }, hat: { en: 'Hat', hr: 'Kapa', ro: 'Căciulă' }, bag: { en: 'Bag', hr: 'Torba', ro: 'Geantă' } };
window.VP_COUNTRIES = { HR: { en: 'Croatia', hr: 'Hrvatska', ro: 'Croația' }, RO: { en: 'Romania', hr: 'Rumunjska', ro: 'România' }, AT: { en: 'Austria', hr: 'Austrija', ro: 'Austria' }, DE: { en: 'Germany', hr: 'Njemačka', ro: 'Germania' }, SI: { en: 'Slovenia', hr: 'Slovenija', ro: 'Slovenia' }, HU: { en: 'Hungary', hr: 'Mađarska', ro: 'Ungaria' }, IT: { en: 'Italy', hr: 'Italija', ro: 'Italia' }, BG: { en: 'Bulgaria', hr: 'Bugarska', ro: 'Bulgaria' }, GR: { en: 'Greece', hr: 'Grčka', ro: 'Grecia' }, TR: { en: 'Türkiye', hr: 'Turska', ro: 'Turcia' }, FR: { en: 'France', hr: 'Francuska', ro: 'Franța' }, NL: { en: 'Netherlands', hr: 'Nizozemska', ro: 'Țările de Jos' }, BE: { en: 'Belgium', hr: 'Belgija', ro: 'Belgia' }, PL: { en: 'Poland', hr: 'Poljska', ro: 'Polonia' }, CZ: { en: 'Czechia', hr: 'Češka', ro: 'Cehia' }, SK: { en: 'Slovakia', hr: 'Slovačka', ro: 'Slovacia' }, ES: { en: 'Spain', hr: 'Španjolska', ro: 'Spania' } };
window.VP_VAT = { HR: 25, RO: 21, AT: 20, DE: 19, SI: 22, HU: 27, IT: 22, BG: 20, GR: 24, FR: 20, NL: 21, BE: 21, PL: 23, CZ: 21, SK: 23, ES: 21 };

window.VP_UI = {
  visitH: { en: 'Find the boutique', hr: 'Pronađite butik', ro: 'Găsiți boutique-ul' },
  visitP: { en: 'In the heart of the old city, between Laleli and the Grand Bazaar.', hr: 'U srcu starog grada, između Lalelija i Velikog bazara.', ro: 'În inima orașului vechi, între Laleli și Marele Bazar.' },
  step1: { en: 'Take the T1 tram to the Beyazıt–Kapalıçarşı stop.', hr: 'Tramvajem T1 dođite do stanice Beyazıt–Kapalıçarşı.', ro: 'Luați tramvaiul T1 până la stația Beyazıt–Kapalıçarşı.' },
  step2: { en: 'Cross to the south side of Ordu Caddesi, opposite the university gate.', hr: 'Prijeđite na južnu stranu ulice Ordu Caddesi, nasuprot ulazu u sveučilište.', ro: 'Traversați pe partea de sud a străzii Ordu Caddesi, vizavi de poarta universității.' },
  step3: { en: 'Walk a few steps towards Laleli to Marmara Çarşısı, No: 11/45.', hr: 'Prošećite nekoliko koraka prema Laleliju do Marmara Çarşısı, br. 11/45.', ro: 'Mergeți câțiva pași spre Laleli, până la Marmara Çarşısı, nr. 11/45.' },
  mapGB: { en: 'Grand Bazaar', hr: 'Veliki bazar', ro: 'Marele Bazar' },
  mapUni: { en: 'Istanbul University', hr: 'Sveučilište', ro: 'Universitatea' },
  mapMosque: { en: 'Beyazıt Mosque', hr: 'Džamija Beyazıt', ro: 'Moscheea Beyazıt' },
  mapAlt: { en: 'Map: Vizyon Pelle is on the south side of Ordu Caddesi in Marmara Çarşısı, a short walk from the Beyazıt–Kapalıçarşı tram stop, opposite Istanbul University and Beyazıt Mosque.', hr: 'Karta: Vizyon Pelle nalazi se na južnoj strani ulice Ordu Caddesi u Marmara Çarşısı, nekoliko koraka od tramvajske stanice Beyazıt–Kapalıçarşı, nasuprot Sveučilištu u Istanbulu i džamiji Beyazıt.', ro: 'Hartă: Vizyon Pelle se află pe partea de sud a străzii Ordu Caddesi, în Marmara Çarşısı, la câțiva pași de stația de tramvai Beyazıt–Kapalıçarşı, vizavi de Universitatea din Istanbul și Moscheea Beyazıt.' },
  directions: { en: 'Get directions', hr: 'Upute za dolazak', ro: 'Indicații de orientare' },
  nearTram: { en: 'Next to Beyazıt tram stop and the Grand Bazaar.', hr: 'Uz tramvajsku stanicu Beyazıt i Veliki bazar.', ro: 'Lângă stația de tramvai Beyazıt și Marele Bazar.' },
  boutique: { en: 'The boutique', hr: 'Butik', ro: 'Boutique-ul' },
  season: { en: 'Collection 2026', hr: 'Kolekcija 2026', ro: 'Colecția 2026' },
  salonsH: { en: 'The salons', hr: 'Saloni', ro: 'Saloanele' },
  prev: { en: 'Previous', hr: 'Prethodno', ro: 'Anterior' },
  next: { en: 'Next', hr: 'Sljedeće', ro: 'Următor' },
  craftQ: { en: 'Each coat is cut, matched and finished by hand.', hr: 'Svaka bunda krojena je, složena i dovršena ručno.', ro: 'Fiecare palton este croit, asortat și finisat manual.' },
  apptH: { en: 'Private appointment', hr: 'Privatni termin', ro: 'Programare privată' },
  apptP: { en: 'See any piece live on a video call with our atelier, or visit us in Istanbul.', hr: 'Pogledajte bilo koji komad uživo u videopozivu s našim atelijerom ili nas posjetite u Istanbulu.', ro: 'Vedeți orice piesă în direct, printr-un apel video cu atelierul nostru, sau vizitați-ne la Istanbul.' },
  apptCta: { en: 'Book on WhatsApp', hr: 'Rezervirajte na WhatsAppu', ro: 'Programați-vă pe WhatsApp' },
  scroll: { en: 'Scroll', hr: 'Pomaknite', ro: 'Derulați' },
  announce1: { en: 'Complimentary insured shipping to Croatia, Romania and across Europe', hr: 'Besplatna osigurana dostava u Hrvatsku, Rumunjsku i cijelu Europu', ro: 'Livrare asigurată gratuită în România, Croația și în toată Europa' },
  announce2: { en: 'Import duties and VAT included: nothing to pay on delivery', hr: 'Carina i PDV uključeni: pri dostavi ništa ne doplaćujete', ro: 'Taxe vamale și TVA incluse: nimic de plătit la livrare' },
  announce3: { en: 'Made to measure in our Istanbul atelier', hr: 'Šivano po mjeri u našem atelijeru u Istanbulu', ro: 'Realizat la comandă în atelierul nostru din Istanbul' },
  menu: { en: 'Menu', hr: 'Izbornik', ro: 'Meniu' },
  shopAll: { en: 'Shop all', hr: 'Sva kolekcija', ro: 'Toată colecția' },
  heroT: { en: 'The Istanbul Atelier', hr: 'Atelje u Istanbulu', ro: 'Atelierul din Istanbul' },
  heroP: { en: 'Full-pelt mink, fox and lamb leather, cut and finished by hand in Istanbul.', hr: 'Nerc, lisica i janjeća koža, krojeni i dovršeni ručno u Istanbulu.', ro: 'Nurcă, vulpe și piele de miel, croite și finisate manual la Istanbul.' },
  heroCta: { en: 'Discover the collection', hr: 'Otkrijte kolekciju', ro: 'Descoperiți colecția' },
  heroCta2: { en: 'Step into the atelier', hr: 'Uđite u atelijer', ro: 'Intrați în atelier' },
  trust1t: { en: 'Insured delivery', hr: 'Osigurana dostava', ro: 'Livrare asigurată' },
  trust1p: { en: 'Signed for and tracked to your door.', hr: 'Uz potpis i praćenje do vaših vrata.', ro: 'Cu semnătură și urmărire până la ușă.' },
  trust2t: { en: 'Duties included', hr: 'Carina uključena', ro: 'Taxe incluse' },
  trust2p: { en: 'No customs charges on delivery in the EU.', hr: 'Bez carinskih troškova pri dostavi u EU.', ro: 'Fără taxe vamale la livrarea în UE.' },
  trust2tb: { en: 'Secure payment', hr: 'Sigurno plaćanje', ro: 'Plată securizată' },
  trust2pb: { en: 'Card payment with 3D Secure.', hr: 'Plaćanje karticom uz 3D Secure.', ro: 'Plată cu cardul, cu 3D Secure.' },
  trust3t: { en: '14-day returns', hr: '14 dana za povrat', ro: 'Retur în 14 zile' },
  trust3p: { en: 'Withdraw online, no reason needed.', hr: 'Odustanak online, bez navođenja razloga.', ro: 'Retragere online, fără motiv.' },
  trust4t: { en: 'Personal advice', hr: 'Osobni savjet', ro: 'Consultanță personală' },
  trust4p: { en: 'Sizing and care on WhatsApp or video call.', hr: 'Veličine i njega putem WhatsAppa ili videopoziva.', ro: 'Mărimi și îngrijire pe WhatsApp sau apel video.' },
  featured: { en: 'Selected pieces', hr: 'Izdvojeni komadi', ro: 'Piese selectate' },
  viewAll: { en: 'View all', hr: 'Pogledaj sve', ro: 'Vezi toate' },
  atelierP: { en: 'Walk the rails as you would in our Istanbul boutique. Choose a salon and tap a piece.', hr: 'Prošećite uz vješalice kao u našem butiku u Istanbulu. Odaberite salon i dodirnite komad.', ro: 'Plimbați-vă printre umerașe ca în boutique-ul nostru din Istanbul. Alegeți un salon și atingeți o piesă.' },
  materialsH: { en: 'Our materials', hr: 'Naši materijali', ro: 'Materialele noastre' },
  mat_mink_t: { en: 'Mink', hr: 'Nerc', ro: 'Nurcă' },
  mat_mink_p: { en: 'Light, dense and silky. Every coat is matched pelt by pelt for an even colour and fall.', hr: 'Lagan, gust i svilenkast. Svaka bunda slaže se krzno po krzno za ujednačenu boju i pad.', ro: 'Ușoară, densă și mătăsoasă. Fiecare palton este asortat blană cu blană, pentru o culoare și o cădere uniforme.' },
  mat_fox_t: { en: 'Fox', hr: 'Lisica', ro: 'Vulpe' },
  mat_fox_p: { en: 'Long, voluminous hair with a natural sheen, for stoles, collars and statement vests.', hr: 'Duga, voluminozna dlaka prirodnog sjaja, za etole, ovratnike i upečatljive prsluke.', ro: 'Fir lung și voluminos, cu luciu natural, pentru etole, gulere și veste de efect.' },
  mat_leather_t: { en: 'Lamb leather', hr: 'Janjeća koža', ro: 'Piele de miel' },
  mat_leather_p: { en: 'Supple nappa and suede that soften with wear, often finished with a fur collar.', hr: 'Mekana nappa i brušena koža koje nošenjem postaju još mekše, često s krznenim ovratnikom.', ro: 'Nappa și velur suple, care devin mai moi cu purtarea, adesea finisate cu guler de blană.' },
  shopNow: { en: 'Discover', hr: 'Pogledajte', ro: 'Descoperiți' },
  allPieces: { en: 'All pieces', hr: 'Svi komadi', ro: 'Toate piesele' },
  filterAll: { en: 'All', hr: 'Sve', ro: 'Toate' },
  sort: { en: 'Sort', hr: 'Poredaj', ro: 'Sortare' },
  sortFeat: { en: 'Featured', hr: 'Izdvojeno', ro: 'Recomandate' },
  sortLow: { en: 'Price: low to high', hr: 'Cijena: od niže prema višoj', ro: 'Preț crescător' },
  sortHigh: { en: 'Price: high to low', hr: 'Cijena: od više prema nižoj', ro: 'Preț descrescător' },
  sortNew: { en: 'Newest', hr: 'Najnovije', ro: 'Cele mai noi' },
  pieces: { en: '{n} pieces', hr: 'Komada: {n}', ro: '{n} piese' },
  service: { en: 'Client service', hr: 'Služba za klijente', ro: 'Serviciu clienți' },
  legalH: { en: 'Legal', hr: 'Pravne informacije', ro: 'Informații legale' },
  skip: { en: 'Skip to content', hr: 'Preskoči na sadržaj', ro: 'Salt la conținut' },
  introP: { en: 'Fur and leather atelier. Welcome to the private fitting.', hr: 'Atelijer krzna i kože. Dobro došli na privatnu probu.', ro: 'Atelier de blănuri și piele. Bun venit la proba privată.' },
  enter: { en: 'Enter the boutique', hr: 'Uđite u butik', ro: 'Intrați în boutique' },
  bag: { en: 'Bag', hr: 'Košarica', ro: 'Coș' },
  toLight: { en: 'Light mode', hr: 'Svijetli način', ro: 'Mod luminos' },
  toDark: { en: 'Dark mode', hr: 'Tamni način', ro: 'Mod întunecat' },
  language: { en: 'Language', hr: 'Jezik', ro: 'Limba' },
  currency: { en: 'Currency', hr: 'Valuta', ro: 'Moneda' },
  salons: { en: 'Salons', hr: 'Saloni', ro: 'Saloane' },
  hint: { en: 'Tap a piece to see it under the light.', hr: 'Dodirnite komad i pogledajte ga pod svjetlom.', ro: 'Atingeți o piesă pentru a o vedea în lumină.' },
  search: { en: 'Search the collection', hr: 'Pretražite kolekciju', ro: 'Căutați în colecție' },
  searchPh: { en: 'Mink, leather, stole…', hr: 'Nerc, koža, etola…', ro: 'Nurcă, piele, etolă…' },
  noMatch: { en: 'No pieces match your search.', hr: 'Nijedan komad ne odgovara pretrazi.', ro: 'Nicio piesă nu corespunde căutării.' },
  emptySalon: { en: 'No pieces in this salon yet.', hr: 'U ovom salonu još nema komada.', ro: 'Încă nu există piese în acest salon.' },
  storyH: { en: 'Every piece is finished in our atelier to your measurements.', hr: 'Svaki komad dovršavamo u atelijeru, po vašim mjerama.', ro: 'Fiecare piesă este finisată în atelier, pe măsurile dumneavoastră.' },
  storyP: { en: 'Pelts are chosen one by one and matched by colour and direction of the hair. Have the model you like made to your size, with the collar and length you want. After delivery, we look after its care.', hr: 'Krzna biramo jedno po jedno i slažemo ih po boji i smjeru dlake. Model koji vam se sviđa možemo sašiti po vašoj mjeri, s ovratnikom i duljinom po želji. I nakon isporuke brinemo se o njegovu održavanju.', ro: 'Blănurile sunt alese una câte una și potrivite după culoare și direcția firului. Modelul preferat poate fi realizat pe măsura dumneavoastră, cu gulerul și lungimea dorite. Și după livrare ne ocupăm de întreținerea lui.' },
  s1t: { en: 'Made to measure', hr: 'Šivanje po mjeri', ro: 'Croitorie la comandă' },
  s1p: { en: 'Fittings and measurements at the atelier or by video call.', hr: 'Proba i uzimanje mjera u atelijeru ili videopozivom.', ro: 'Probe și luarea măsurilor în atelier sau prin apel video.' },
  s2t: { en: 'Care and summer storage', hr: 'Njega i ljetno čuvanje', ro: 'Îngrijire și depozitare de vară' },
  s2p: { en: 'Climate-controlled storage, cleaning and fur care.', hr: 'Čuvanje u klimatiziranom prostoru, čišćenje i njega krzna.', ro: 'Depozitare climatizată, curățare și îngrijirea blănii.' },
  s3t: { en: 'Alterations and restyling', hr: 'Prepravci i novi kroj', ro: 'Ajustări și remodelare' },
  s3p: { en: 'We adapt your old fur to a modern cut.', hr: 'Vaše staro krzno prilagođavamo suvremenom kroju.', ro: 'Adaptăm blana dumneavoastră veche la o croială modernă.' },
  shipLine: { en: 'Insured shipping to Croatia, Romania and across Europe', hr: 'Osigurana dostava u Hrvatsku, Rumunjsku i cijelu Europu', ro: 'Livrare asigurată în România, Croația și în toată Europa' },
  collection: { en: 'The collection', hr: 'Kolekcija', ro: 'Colecția' },
  newTag: { en: 'New', hr: 'Novo', ro: 'Nou' },
  close: { en: 'Close', hr: 'Zatvori', ro: 'Închide' },
  size: { en: 'Size', hr: 'Veličina', ro: 'Mărime' },
  oneSize: { en: 'One size', hr: 'Univerzalna veličina', ro: 'Mărime unică' },
  chooseSize: { en: 'Choose your size', hr: 'Odaberite veličinu', ro: 'Alegeți mărimea' },
  soldOutSize: { en: 'sold out', hr: 'rasprodano', ro: 'epuizat' },
  add: { en: 'Add to bag', hr: 'Dodaj u košaricu', ro: 'Adaugă în coș' },
  added: { en: '{x} added to your bag.', hr: '{x}: dodano u košaricu.', ro: '{x}: adăugat în coș.' },
  stockNo: { en: 'Out of stock', hr: 'Nema na zalihi', ro: 'Stoc epuizat' },
  stockLow: { en: 'Only {n} left in this size', hr: 'U ovoj veličini još samo {n} kom.', ro: 'Doar {n} buc. în această mărime' },
  stockOk: { en: 'In stock, ships in {d} business days', hr: 'Na zalihi, šalje se za {d} radna dana', ro: 'În stoc, expediere în {d} zile lucrătoare' },
  noStock: { en: 'Not enough stock in this size.', hr: 'Nema dovoljno na zalihi u ovoj veličini.', ro: 'Stoc insuficient în această mărime.' },
  ask: { en: 'Questions on sizing, fittings or care? Write to us on WhatsApp:', hr: 'Pitanja o veličini, probi ili njezi? Pišite nam na WhatsApp:', ro: 'Întrebări despre mărime, probă sau îngrijire? Scrieți-ne pe WhatsApp:' },
  details: { en: 'Details', hr: 'Detalji', ro: 'Detalii' },
  material: { en: 'Material', hr: 'Materijal', ro: 'Material' },
  origin: { en: 'Made in', hr: 'Zemlja izrade', ro: 'Fabricat în' },
  care: { en: 'Care', hr: 'Njega', ro: 'Îngrijire' },
  careFur: { en: 'Hang on a wide shoulder hanger and let it breathe in a cloth cover, never plastic. Keep away from heat and perfume. If it gets wet, shake gently and let it dry at room temperature. Professional fur cleaning once a season.', hr: 'Objesite na široku vješalicu i čuvajte u platnenoj navlaci, nikad u plastici. Držite podalje od topline i parfema. Ako se smoči, lagano protresite i ostavite da se osuši na sobnoj temperaturi. Profesionalno čišćenje krzna jednom u sezoni.', ro: 'Păstrați pe un umeraș lat, într-o husă textilă, niciodată din plastic. Feriți de căldură și parfum. Dacă se udă, scuturați ușor și lăsați să se usuce la temperatura camerei. Curățare profesională o dată pe sezon.' },
  careLeather: { en: 'Store on a shaped hanger away from direct sunlight. Wipe with a soft dry cloth and treat with leather conditioner twice a year. Leave stains to a leather specialist.', hr: 'Čuvajte na oblikovanoj vješalici, podalje od izravnog sunca. Brišite mekanom suhom krpom i dvaput godišnje tretirajte sredstvom za njegu kože. Mrlje prepustite stručnjaku za kožu.', ro: 'Păstrați pe un umeraș profilat, ferit de lumina directă a soarelui. Ștergeți cu o lavetă moale și uscată și tratați cu balsam pentru piele de două ori pe an. Petele lăsați-le în grija unui specialist.' },
  sizeGuide: { en: 'Size guide', hr: 'Tablica veličina', ro: 'Ghid de mărimi' },
  sizeGuideP: { en: 'Our sizes follow EU womenswear. Between two sizes, choose the larger one for a coat worn over knitwear.', hr: 'Naše veličine prate EU žensku konfekciju. Ako ste između dvije veličine, za bundu koju nosite preko pletiva odaberite veću.', ro: 'Mărimile noastre urmează standardul UE pentru femei. Între două mărimi, pentru un palton purtat peste tricotaje alegeți mărimea mai mare.' },
  bust: { en: 'Bust (cm)', hr: 'Grudi (cm)', ro: 'Bust (cm)' },
  shippingT: { en: 'Shipping and customs', hr: 'Dostava i carina', ro: 'Livrare și vamă' },
  ddp: { en: 'Free insured shipping from our atelier in Istanbul. Import VAT and customs clearance for EU deliveries are included in the price, so there is nothing more to pay on delivery.', hr: 'Besplatna osigurana dostava iz našeg atelijera u Istanbulu. PDV pri uvozu i carinjenje za isporuke u EU uključeni su u cijenu, pa pri dostavi ništa ne doplaćujete.', ro: 'Livrare asigurată gratuită din atelierul nostru din Istanbul. TVA-ul de import și vămuirea pentru livrările în UE sunt incluse în preț, deci nu plătiți nimic în plus la livrare.' },
  dap: { en: 'Free insured shipping from our atelier in Istanbul. For EU deliveries, the courier collects import VAT ({vat}) on delivery. Our pieces are made in Türkiye and travel with an A.TR certificate under the EU–Türkiye customs union.', hr: 'Besplatna osigurana dostava iz našeg atelijera u Istanbulu. Za isporuke u EU kurir pri dostavi naplaćuje PDV pri uvozu ({vat}). Naši komadi izrađeni su u Turskoj i putuju s potvrdom A.TR u okviru carinske unije EU i Turske.', ro: 'Livrare asigurată gratuită din atelierul nostru din Istanbul. Pentru livrările în UE, curierul încasează TVA-ul de import ({vat}) la livrare. Piesele noastre sunt fabricate în Turcia și călătoresc cu certificat A.TR, în cadrul uniunii vamale UE–Turcia.' },
  returnsT: { en: 'Returns', hr: 'Povrat', ro: 'Returnări' },
  returnsP: { en: '14 days to withdraw from your purchase without giving a reason. Made-to-measure pieces are excluded.', hr: '14 dana za odustanak od kupnje bez navođenja razloga. Komadi šivani po mjeri su isključeni.', ro: '14 zile pentru a vă retrage din achiziție fără a indica motivul. Piesele realizate la comandă sunt excluse.' },
  related: { en: 'You may also like', hr: 'Možda će vam se svidjeti', ro: 'V-ar putea plăcea și' },
  backSalon: { en: 'Back to the salon', hr: 'Natrag u salon', ro: 'Înapoi în salon' },
  zoom: { en: 'Enlarge image', hr: 'Povećaj sliku', ro: 'Mărește imaginea' },
  bagH: { en: 'Your bag', hr: 'Vaša košarica', ro: 'Coșul dumneavoastră' },
  remove: { en: 'Remove', hr: 'Ukloni', ro: 'Elimină' },
  dec: { en: 'Decrease', hr: 'Smanji', ro: 'Scade' },
  inc: { en: 'Increase', hr: 'Povećaj', ro: 'Crește' },
  subtotal: { en: 'Subtotal', hr: 'Međuzbroj', ro: 'Subtotal' },
  checkout: { en: 'Checkout', hr: 'Na plaćanje', ro: 'Finalizează comanda' },
  emptyBag: { en: 'Your bag is empty. Browse the salons and add a piece you love.', hr: 'Vaša je košarica prazna. Prošećite salonima i dodajte komad koji vam se sviđa.', ro: 'Coșul este gol. Explorați saloanele și adăugați piesa preferată.' },
  backShop: { en: 'Back to the salons', hr: 'Natrag u salone', ro: 'Înapoi la saloane' },
  coH: { en: 'Delivery and payment', hr: 'Dostava i plaćanje', ro: 'Livrare și plată' },
  contact: { en: 'Contact', hr: 'Kontakt', ro: 'Contact' },
  delivery: { en: 'Delivery address', hr: 'Adresa dostave', ro: 'Adresa de livrare' },
  fName: { en: 'Full name', hr: 'Ime i prezime', ro: 'Nume și prenume' },
  fEmail: { en: 'E-mail', hr: 'E-pošta', ro: 'E-mail' },
  fPhone: { en: 'Phone (for the courier)', hr: 'Telefon (za kurira)', ro: 'Telefon (pentru curier)' },
  fCountry: { en: 'Country', hr: 'Država', ro: 'Țara' },
  fCity: { en: 'City', hr: 'Grad', ro: 'Oraș' },
  fZip: { en: 'Postcode', hr: 'Poštanski broj', ro: 'Cod poștal' },
  fAddr: { en: 'Street and number', hr: 'Ulica i kućni broj', ro: 'Strada și numărul' },
  fNote: { en: 'Note for the atelier (optional)', hr: 'Napomena za atelijer (neobavezno)', ro: 'Mențiune pentru atelier (opțional)' },
  accept: { en: 'I have read the {terms}, the {privacy} and the {withdrawal} information.', hr: 'Pročitao/la sam {terms}, {privacy} i informacije o {withdrawal}.', ro: 'Am citit {terms}, {privacy} și informațiile despre {withdrawal}.' },
  placeOrder: { en: 'Order with obligation to pay', hr: 'Naruči s obvezom plaćanja', ro: 'Comandă cu obligație de plată' },
  summary: { en: 'Your order', hr: 'Vaša narudžba', ro: 'Comanda dumneavoastră' },
  shippingFree: { en: 'Insured shipping', hr: 'Osigurana dostava', ro: 'Livrare asigurată' },
  free: { en: 'Free', hr: 'Besplatno', ro: 'Gratuit' },
  inclDdp: { en: 'Import VAT and customs clearance included', hr: 'PDV pri uvozu i carinjenje uključeni', ro: 'TVA de import și vămuire incluse' },
  inclDap: { en: 'Import VAT ({vat}) collected by the courier on delivery', hr: 'PDV pri uvozu ({vat}) naplaćuje kurir pri dostavi', ro: 'TVA de import ({vat}) încasat de curier la livrare' },
  total: { en: 'Total', hr: 'Ukupno', ro: 'Total' },
  errFields: { en: 'Please fill in all required fields.', hr: 'Molimo ispunite sva obavezna polja.', ro: 'Vă rugăm să completați toate câmpurile obligatorii.' },
  errStock: { en: 'Sorry, one of the pieces has just sold out in your size. Your bag has been updated.', hr: 'Nažalost, jedan od komada upravo je rasprodan u vašoj veličini. Košarica je ažurirana.', ro: 'Ne pare rău, una dintre piese tocmai s-a epuizat în mărimea dumneavoastră. Coșul a fost actualizat.' },
  errCountry: { en: 'We do not ship to this country yet.', hr: 'U ovu državu još ne dostavljamo.', ro: 'Încă nu livrăm în această țară.' },
  errGeneric: { en: 'Something went wrong. Please try again.', hr: 'Nešto nije u redu. Pokušajte ponovno.', ro: 'A apărut o eroare. Vă rugăm să încercați din nou.' },
  orderH: { en: 'Order {no}', hr: 'Narudžba {no}', ro: 'Comanda {no}' },
  orderThanks: { en: 'Thank you, {name}. A confirmation has been sent to your e-mail.', hr: 'Hvala vam, {name}. Potvrda je poslana na vašu e-poštu.', ro: 'Vă mulțumim, {name}. Confirmarea a fost trimisă pe e-mail.' },
  pay: { en: 'Pay securely', hr: 'Sigurno plaćanje', ro: 'Plătiți în siguranță' },
  payDemo: { en: 'Demo shop: no real payment is taken. Once the payment provider is connected, this button opens your bank\'s 3D Secure page.', hr: 'Demo trgovina: stvarno plaćanje se ne naplaćuje. Kada se poveže pružatelj plaćanja, ovaj gumb otvara 3D Secure stranicu vaše banke.', ro: 'Magazin demo: nu se încasează nicio plată reală. După conectarea procesatorului de plăți, acest buton deschide pagina 3D Secure a băncii.' },
  paid: { en: 'Payment received. Your pieces are being prepared in the atelier.', hr: 'Plaćanje je primljeno. Vaši komadi pripremaju se u atelijeru.', ro: 'Plata a fost primită. Piesele sunt pregătite în atelier.' },
  status: { en: 'Status', hr: 'Status', ro: 'Stare' },
  tracking: { en: 'Tracking', hr: 'Praćenje pošiljke', ro: 'Urmărire' },
  orderNotFound: { en: 'We could not find this order. Please use the link from your confirmation e-mail.', hr: 'Ne možemo pronaći ovu narudžbu. Koristite poveznicu iz e-pošte s potvrdom.', ro: 'Nu am găsit această comandă. Folosiți linkul din e-mailul de confirmare.' },
  st_wait: { en: 'Awaiting payment', hr: 'Čeka se plaćanje', ro: 'În așteptarea plății' },
  st_prep: { en: 'Being prepared', hr: 'U pripremi', ro: 'În pregătire' },
  st_ship: { en: 'Shipped', hr: 'Poslano', ro: 'Expediată' },
  st_done: { en: 'Delivered', hr: 'Isporučeno', ro: 'Livrată' },
  st_ret: { en: 'Return in progress', hr: 'Povrat u tijeku', ro: 'Retur în curs' },
  st_cancel: { en: 'Cancelled', hr: 'Otkazano', ro: 'Anulată' },
  wH: { en: 'Withdraw from contract', hr: 'Odustanak od ugovora', ro: 'Retragere din contract' },
  wIntro: { en: 'You can withdraw from your purchase within 14 days of receiving it, without giving a reason. Fill in the details below, check them, and confirm.', hr: 'Od kupnje možete odustati u roku od 14 dana od primitka, bez navođenja razloga. Ispunite podatke u nastavku, provjerite ih i potvrdite.', ro: 'Vă puteți retrage din achiziție în termen de 14 zile de la primire, fără a indica motivul. Completați datele de mai jos, verificați-le și confirmați.' },
  wOrder: { en: 'Order number (e.g. VP-1047)', hr: 'Broj narudžbe (npr. VP-1047)', ro: 'Numărul comenzii (ex. VP-1047)' },
  wItems: { en: 'Which pieces? (leave empty for the whole order)', hr: 'Koji komadi? (ostavite prazno za cijelu narudžbu)', ro: 'Ce piese? (lăsați gol pentru întreaga comandă)' },
  wMsg: { en: 'Message (optional)', hr: 'Poruka (neobavezno)', ro: 'Mesaj (opțional)' },
  wNext: { en: 'Continue', hr: 'Nastavi', ro: 'Continuă' },
  wReview: { en: 'Please check your withdrawal', hr: 'Provjerite svoj odustanak', ro: 'Verificați retragerea' },
  wConfirm: { en: 'Confirm withdrawal', hr: 'Potvrdite odustanak', ro: 'Confirmați retragerea' },
  wEdit: { en: 'Change details', hr: 'Promijeni podatke', ro: 'Modifică datele' },
  wDone: { en: 'We received your withdrawal on {when} (UTC). A confirmation with its content has been sent to {email}.', hr: 'Vaš odustanak zaprimili smo {when} (UTC). Potvrda s njegovim sadržajem poslana je na {email}.', ro: 'Am primit retragerea dumneavoastră pe {when} (UTC). O confirmare cu conținutul ei a fost trimisă la {email}.' },
  wNotFound: { en: 'We could not find an order with this number and e-mail address.', hr: 'Ne možemo pronaći narudžbu s ovim brojem i adresom e-pošte.', ro: 'Nu am găsit o comandă cu acest număr și această adresă de e-mail.' },
  wholeOrder: { en: 'Whole order', hr: 'Cijela narudžba', ro: 'Întreaga comandă' },
  l_imprint: { en: 'Legal notice', hr: 'Impresum', ro: 'Informații legale' },
  l_terms: { en: 'Terms of sale', hr: 'Uvjeti prodaje', ro: 'Termeni și condiții' },
  l_privacy: { en: 'Privacy policy', hr: 'Pravila privatnosti', ro: 'Politica de confidențialitate' },
  l_withdrawal: { en: 'Right of withdrawal', hr: 'Pravo na odustanak', ro: 'Dreptul de retragere' },
  l_shipping: { en: 'Shipping and customs', hr: 'Dostava i carina', ro: 'Livrare și vamă' },
  l_accessibility: { en: 'Accessibility', hr: 'Pristupačnost', ro: 'Accesibilitate' },
  l_cookies: { en: 'Cookies and storage', hr: 'Kolačići i pohrana', ro: 'Cookie-uri și stocare' },
  withdrawBtn: { en: 'Withdraw from contract here', hr: 'Odustanite od ugovora ovdje', ro: 'Retrageți-vă din contract aici' },
  cookieNote: { en: 'We only use storage the shop needs to work: your bag, language and display mode. No tracking, no advertising cookies.', hr: 'Koristimo samo pohranu potrebnu za rad trgovine: košaricu, jezik i način prikaza. Bez praćenja i oglašivačkih kolačića.', ro: 'Folosim doar stocarea necesară funcționării magazinului: coșul, limba și modul de afișare. Fără urmărire, fără cookie-uri de publicitate.' },
  ok: { en: 'Understood', hr: 'Razumijem', ro: 'Am înțeles' },
  notFound: { en: 'This page does not exist.', hr: 'Ova stranica ne postoji.', ro: 'Această pagină nu există.' },
  required: { en: 'required', hr: 'obavezno', ro: 'obligatoriu' },
  companyPending: { en: '(company details to be added)', hr: '(podaci o tvrtki bit će dodani)', ro: '(datele firmei vor fi adăugate)' },
};

// Yasal sayfalar. Yer tutucular: {legal}, {address}, {email}, {phone}, {tax}, {days}, {incoterm}
window.VP_LEGAL = {
  imprint: {
    en: [['Seller', '{legal}<br>{address}<br>Tax number: {tax}<br>Trade registry (MERSİS): {mersis}'], ['Contact', 'E-mail: {email}<br>Phone and WhatsApp: {phone}'], ['Consumer disputes', 'Please contact us first; we answer every message within two business days. You also keep every right you have under the consumer law of your country of residence.']],
    hr: [['Prodavatelj', '{legal}<br>{address}<br>Porezni broj: {tax}<br>Trgovački registar (MERSİS): {mersis}'], ['Kontakt', 'E-pošta: {email}<br>Telefon i WhatsApp: {phone}'], ['Potrošački sporovi', 'Molimo da nam se prvo obratite; na svaku poruku odgovaramo u roku od dva radna dana. Zadržavate sva prava koja imate prema propisima o zaštiti potrošača u državi u kojoj živite.']],
    ro: [['Vânzător', '{legal}<br>{address}<br>Cod fiscal: {tax}<br>Registrul comerțului (MERSİS): {mersis}'], ['Contact', 'E-mail: {email}<br>Telefon și WhatsApp: {phone}'], ['Litigii cu consumatorii', 'Vă rugăm să ne contactați mai întâi; răspundem fiecărui mesaj în cel mult două zile lucrătoare. Păstrați toate drepturile pe care le aveți conform legislației de protecție a consumatorilor din țara de reședință.']],
  },
  terms: {
    en: [['Scope', 'These terms apply to purchases from the Vizyon Pelle online shop by consumers. The seller is {legal}, {address}.'], ['How the contract is made', 'The pieces in the shop are an invitation to order. By clicking "Order with obligation to pay" you make a binding offer. The contract is concluded when we confirm your order by e-mail.'], ['Prices and payment', 'Prices are shown in euro or Romanian leu and include all taxes we charge. {customs} Payment is by card through a licensed payment provider with 3D Secure.'], ['Delivery', 'We ship insured from Istanbul within {days} business days after payment. Risk passes to you on delivery.'], ['Right of withdrawal', 'You have a 14-day right of withdrawal; see the separate withdrawal information. Pieces made to your measurements are excluded.'], ['Legal guarantee', 'You have the statutory rights for goods that do not conform to the contract, for two years from delivery.'], ['Applicable law', 'Turkish law applies, without removing the protection given to you by the mandatory consumer law of your country of residence.']],
    hr: [['Područje primjene', 'Ovi uvjeti vrijede za kupnju potrošača u internetskoj trgovini Vizyon Pelle. Prodavatelj je {legal}, {address}.'], ['Sklapanje ugovora', 'Komadi u trgovini poziv su na narudžbu. Klikom na „Naruči s obvezom plaćanja” dajete obvezujuću ponudu. Ugovor je sklopljen kada vam narudžbu potvrdimo e-poštom.'], ['Cijene i plaćanje', 'Cijene su iskazane u eurima ili rumunjskim lejima i uključuju sve poreze koje mi naplaćujemo. {customs} Plaća se karticom putem licenciranog pružatelja plaćanja uz 3D Secure.'], ['Dostava', 'Šaljemo osiguranom dostavom iz Istanbula u roku od {days} radnih dana nakon plaćanja. Rizik prelazi na vas pri isporuci.'], ['Pravo na odustanak', 'Imate pravo na odustanak u roku od 14 dana; pogledajte zasebne informacije o odustanku. Komadi šivani po vašim mjerama su isključeni.'], ['Zakonsko jamstvo', 'Za robu koja nije u skladu s ugovorom imate zakonska prava u trajanju od dvije godine od isporuke.'], ['Mjerodavno pravo', 'Primjenjuje se tursko pravo, pri čemu ostaje zaštita koju vam daju obvezni propisi o zaštiti potrošača u državi u kojoj živite.']],
    ro: [['Domeniu de aplicare', 'Acești termeni se aplică achizițiilor efectuate de consumatori în magazinul online Vizyon Pelle. Vânzătorul este {legal}, {address}.'], ['Încheierea contractului', 'Piesele din magazin reprezintă o invitație de a comanda. Prin clic pe „Comandă cu obligație de plată” faceți o ofertă fermă. Contractul se încheie când vă confirmăm comanda prin e-mail.'], ['Prețuri și plată', 'Prețurile sunt afișate în euro sau lei și includ toate taxele percepute de noi. {customs} Plata se face cu cardul, printr-un procesator de plăți autorizat, cu 3D Secure.'], ['Livrare', 'Expediem asigurat din Istanbul în {days} zile lucrătoare de la plată. Riscul se transferă la livrare.'], ['Dreptul de retragere', 'Aveți un drept de retragere de 14 zile; consultați informațiile separate privind retragerea. Piesele realizate pe măsurile dumneavoastră sunt excluse.'], ['Garanția legală', 'Pentru produsele neconforme aveți drepturile prevăzute de lege timp de doi ani de la livrare.'], ['Legea aplicabilă', 'Se aplică legea turcă, fără a înlătura protecția oferită de legislația obligatorie de protecție a consumatorilor din țara de reședință.']],
  },
  privacy: {
    en: [["Who is responsible", "{legal}, {address}. Contact: {email} · {phone}.<br>We process personal data under the EU General Data Protection Regulation (GDPR) and Turkish Law No. 6698 on the Protection of Personal Data (KVKK)."], ["What we process", "Identity and contact: name, e-mail, phone.<br>Delivery and invoicing: address, country, postcode.<br>Orders: the pieces, sizes, amount, payment status and any measurements you give us. Card data is entered only on the payment provider’s page; we never see or store it.<br>Your requests: the e-mail you leave for a back-in-stock alert, withdrawal notices, and messages on WhatsApp, Instagram or e-mail.<br>Technical data: IP address, browser type and time of access, for security.<br>Searches on the site are counted only as search terms, never linked to you. Measurements you enter for the size advisor stay on your device and are not sent to us."], ["Why and on what basis", "Taking, preparing and delivering your order, returns and withdrawals: performance of a contract (GDPR Art. 6(1)(b)).<br>Invoicing, tax, customs and consumer-law duties: legal obligation (Art. 6(1)(c)).<br>Back-in-stock alerts and answering your questions: steps taken at your request (Art. 6(1)(b)).<br>Keeping the site secure and preventing abuse: our legitimate interest (Art. 6(1)(f)).<br>We do not send you marketing messages. If we ever start a newsletter, it will go only to people who sign up for it."], ["Who receives it", "Only as far as needed: the payment provider, the courier, the customs broker, our accountant and, where required, public authorities.<br>Our atelier is in Türkiye, so your data is processed there; this transfer is necessary to perform the contract you ask for (GDPR Art. 49(1)(b)). The site is hosted by a cloud provider, and fonts are served by Google. Google Maps loads only when you press “Show the map”; when you write to us on WhatsApp or Instagram, Meta’s own privacy terms apply."], ["How long", "Order and invoice records are kept for 10 years as tax and commercial law requires. Withdrawal records and correspondence are kept for the limitation period of possible claims. Your back-in-stock e-mail is deleted 30 days after the alert is sent, or earlier when you ask. Technical security data is kept briefly. Data is then deleted or anonymised."], ["Your rights", "You have the right of access, rectification, erasure, restriction, data portability and objection, and the right to complain to the data protection authority in your country. Write to {email} or to {address}; we reply free of charge within one month."], ["Cookies", "We use no advertising cookies. Google Analytics runs only with your consent; see the page on cookies and storage."], ["Updates", "We update this notice when our services change; the current version is always on this page. Last updated: December 2026."]],
    hr: [["Voditelj obrade", "{legal}, {address}. Kontakt: {email} · {phone}.<br>Osobne podatke obrađujemo u skladu s Općom uredbom o zaštiti podataka (GDPR) i turskim Zakonom br. 6698 o zaštiti osobnih podataka (KVKK)."], ["Koje podatke obrađujemo", "Identitet i kontakt: ime i prezime, e-pošta, telefon.<br>Dostava i račun: adresa, država, poštanski broj.<br>Narudžbe: komadi, veličine, iznos, status plaćanja i mjere koje nam date. Podaci o kartici unose se samo na stranici pružatelja plaćanja; mi ih nikad ne vidimo niti pohranjujemo.<br>Vaši zahtjevi: e-pošta za obavijest o ponovnoj dostupnosti, izjave o odustanku te poruke na WhatsAppu, Instagramu ili e-poštom.<br>Tehnički podaci: IP adresa, vrsta preglednika i vrijeme pristupa, radi sigurnosti.<br>Pretraživanja na stranici bilježe se samo kao pojmovi, nikad povezano s vama. Mjere koje unesete za savjetnika veličine ostaju na vašem uređaju."], ["Svrha i pravna osnova", "Primanje, priprema i dostava narudžbe, povrati i odustanci: izvršenje ugovora (čl. 6. st. 1. t. (b) GDPR-a).<br>Računi, porezne, carinske i potrošačke obveze: pravna obveza (t. (c)).<br>Obavijesti o dostupnosti i odgovori na vaša pitanja: radnje na vaš zahtjev (t. (b)).<br>Sigurnost stranice i sprječavanje zlouporabe: legitimni interes (t. (f)).<br>Ne šaljemo vam marketinške poruke."], ["Primatelji", "Samo koliko je potrebno: pružatelj plaćanja, kurir, carinski posrednik, naš računovođa i, kad je propisano, tijela javne vlasti.<br>Naš atelijer nalazi se u Turskoj pa se podaci ondje obrađuju; prijenos je nužan za izvršenje ugovora (čl. 49. st. 1. t. (b) GDPR-a). Stranica se nalazi kod pružatelja usluga u oblaku, a fontove isporučuje Google. Google karte učitavaju se tek kad pritisnete „Prikaži kartu”; kad nam pišete na WhatsAppu ili Instagramu, vrijede Metini uvjeti privatnosti."], ["Koliko dugo", "Zapisi o narudžbama i računi čuvaju se 10 godina, kako propisuju porezni i trgovački propisi. Zapisi o odustanku i prepiska čuvaju se tijekom roka zastare mogućih zahtjeva. E-pošta za obavijest briše se 30 dana nakon slanja obavijesti ili ranije na vaš zahtjev. Podaci se potom brišu ili anonimiziraju."], ["Vaša prava", "Imate pravo na pristup, ispravak, brisanje, ograničenje obrade, prenosivost i prigovor te pravo na pritužbu nadzornom tijelu (u Hrvatskoj AZOP). Pišite na {email} ili na {address}; odgovaramo besplatno u roku od mjesec dana."], ["Kolačići", "Ne koristimo oglašivačke kolačiće. Google Analytics radi samo uz vašu privolu; pogledajte stranicu o kolačićima."], ["Izmjene", "Ovu obavijest ažuriramo kad se naše usluge promijene. Posljednje ažuriranje: prosinac 2026."]],
    ro: [["Operatorul", "{legal}, {address}. Contact: {email} · {phone}.<br>Prelucrăm datele cu caracter personal conform Regulamentului general privind protecția datelor (GDPR) și Legii turce nr. 6698 privind protecția datelor (KVKK)."], ["Ce date prelucrăm", "Identitate și contact: nume, e-mail, telefon.<br>Livrare și facturare: adresă, țară, cod poștal.<br>Comenzi: piesele, mărimile, suma, starea plății și măsurile pe care ni le dați. Datele cardului se introduc doar pe pagina procesatorului de plăți; nu le vedem și nu le stocăm niciodată.<br>Solicitările dvs.: e-mailul lăsat pentru alerta de revenire în stoc, notificările de retragere și mesajele pe WhatsApp, Instagram sau e-mail.<br>Date tehnice: adresa IP, tipul browserului și ora accesului, pentru securitate.<br>Căutările pe site sunt numărate doar ca termeni, niciodată legate de dvs. Măsurile introduse pentru recomandarea de mărime rămân pe dispozitivul dvs."], ["Scop și temei", "Preluarea, pregătirea și livrarea comenzii, retururi și retrageri: executarea contractului (art. 6 alin. (1) lit. (b) GDPR).<br>Facturare, obligații fiscale, vamale și de protecția consumatorului: obligație legală (lit. (c)).<br>Alerte de stoc și răspunsuri la întrebări: demersuri la cererea dvs. (lit. (b)).<br>Securitatea site-ului și prevenirea abuzurilor: interes legitim (lit. (f)).<br>Nu vă trimitem mesaje de marketing."], ["Destinatari", "Doar în măsura necesară: procesatorul de plăți, curierul, comisionarul vamal, contabilul nostru și, când legea o cere, autoritățile publice.<br>Atelierul nostru se află în Turcia, deci datele sunt prelucrate acolo; transferul este necesar pentru executarea contractului (art. 49 alin. (1) lit. (b) GDPR). Site-ul este găzduit de un furnizor cloud, iar fonturile sunt livrate de Google. Google Maps se încarcă doar când apăsați „Arată harta”; când ne scrieți pe WhatsApp sau Instagram, se aplică termenii de confidențialitate Meta."], ["Cât timp", "Evidențele comenzilor și facturile se păstrează 10 ani, conform legislației fiscale și comerciale. Evidențele retragerilor și corespondența se păstrează pe durata termenului de prescripție. E-mailul pentru alerta de stoc se șterge la 30 de zile după trimiterea alertei sau mai devreme, la cererea dvs. Apoi datele sunt șterse sau anonimizate."], ["Drepturile dvs.", "Aveți dreptul de acces, rectificare, ștergere, restricționare, portabilitate și opoziție, precum și dreptul de a depune plângere la autoritatea de supraveghere (în România, ANSPDCP). Scrieți la {email} sau la {address}; răspundem gratuit în termen de o lună."], ["Cookie-uri", "Nu folosim cookie-uri de publicitate. Google Analytics funcționează doar cu consimțământul dvs.; consultați pagina despre cookie-uri."], ["Actualizări", "Actualizăm această notă când serviciile noastre se schimbă. Ultima actualizare: decembrie 2026."]],
  },
  withdrawal: {
    en: [['Your right', 'You may withdraw from this contract within 14 days without giving a reason. The period ends 14 days after the day you, or a person you name other than the courier, receive the last piece.'], ['How to withdraw', 'Use the "Withdraw from contract here" function at the bottom of every page, or send us a clear statement by e-mail to {email}. Sending it before the period ends is enough.'], ['What happens next', 'We refund all payments received from you, including standard delivery costs, within 14 days of receiving your withdrawal, using the same payment method. We may wait until we receive the pieces back or you show proof of sending. Please send the pieces back within 14 days; you bear the direct cost of the return.'], ['Exception', 'There is no right of withdrawal for pieces made to your measurements or personalised for you.'], ['Model withdrawal form', 'To {legal}, {address}, {email}: I hereby withdraw from my contract for the following goods: … / Ordered on: … / Received on: … / Name: … / Address: … / Date: …']],
    hr: [['Vaše pravo', 'Od ovog ugovora možete odustati u roku od 14 dana bez navođenja razloga. Rok istječe 14 dana od dana kada vi, ili osoba koju odredite a nije kurir, primite posljednji komad.'], ['Kako odustati', 'Koristite funkciju „Odustanite od ugovora ovdje” na dnu svake stranice ili nam pošaljite jasnu izjavu e-poštom na {email}. Dovoljno je poslati je prije isteka roka.'], ['Što slijedi', 'Vratit ćemo vam sva primljena plaćanja, uključujući standardne troškove dostave, u roku od 14 dana od primitka odustanka, istim načinom plaćanja. Povrat možemo zadržati dok ne primimo komade ili dok ne dostavite dokaz o slanju. Molimo vratite komade u roku od 14 dana; izravne troškove povrata snosite vi.'], ['Iznimka', 'Pravo na odustanak ne postoji za komade šivane po vašim mjerama ili personalizirane za vas.'], ['Obrazac za odustanak', 'Za {legal}, {address}, {email}: Ovime izjavljujem da odustajem od ugovora o kupnji sljedeće robe: … / Naručeno: … / Primljeno: … / Ime: … / Adresa: … / Datum: …']],
    ro: [['Dreptul dumneavoastră', 'Vă puteți retrage din acest contract în termen de 14 zile fără a indica motivul. Perioada expiră la 14 zile de la data la care dumneavoastră sau o persoană indicată, alta decât curierul, intrați în posesia ultimei piese.'], ['Cum vă retrageți', 'Folosiți funcția „Retrageți-vă din contract aici” din partea de jos a fiecărei pagini sau trimiteți-ne o declarație clară pe e-mail la {email}. Este suficient să o trimiteți înainte de expirarea termenului.'], ['Ce urmează', 'Vă rambursăm toate plățile primite, inclusiv costurile standard de livrare, în termen de 14 zile de la primirea retragerii, prin aceeași metodă de plată. Putem amâna rambursarea până primim piesele înapoi sau până faceți dovada expedierii. Vă rugăm să returnați piesele în 14 zile; costul direct al returului este suportat de dumneavoastră.'], ['Excepție', 'Nu există drept de retragere pentru piesele realizate pe măsurile dumneavoastră sau personalizate.'], ['Formular-tip de retragere', 'Către {legal}, {address}, {email}: Vă informez prin prezenta că mă retrag din contractul de vânzare a următoarelor produse: … / Comandate la: … / Primite la: … / Nume: … / Adresă: … / Data: …']],
  },
  shipping: {
    en: [['Where we ship', 'Croatia, Romania and the other countries listed at checkout. Every parcel is insured and needs a signature on delivery.'], ['How long', 'Pieces in stock leave our atelier within {days} business days after payment. Made-to-measure pieces take three to five weeks.'], ['Customs and VAT', '{customs}'], ['Customs duty', 'Our pieces are made in Türkiye. Under the EU–Türkiye customs union, industrial goods travelling with an A.TR certificate are normally free of customs duty.']],
    hr: [['Kamo dostavljamo', 'Hrvatska, Rumunjska i ostale države navedene pri plaćanju. Svaki paket je osiguran i pri dostavi traži potpis.'], ['Koliko traje', 'Komadi na zalihi napuštaju atelijer u roku od {days} radnih dana nakon plaćanja. Komadi po mjeri izrađuju se tri do pet tjedana.'], ['Carina i PDV', '{customs}'], ['Carina', 'Naši komadi izrađeni su u Turskoj. U okviru carinske unije EU i Turske industrijska roba s potvrdom A.TR u pravilu je oslobođena carine.']],
    ro: [['Unde livrăm', 'România, Croația și celelalte țări afișate la finalizarea comenzii. Fiecare colet este asigurat și se predă pe bază de semnătură.'], ['Cât durează', 'Piesele din stoc pleacă din atelier în {days} zile lucrătoare de la plată. Piesele la comandă necesită trei până la cinci săptămâni.'], ['Vamă și TVA', '{customs}'], ['Taxe vamale', 'Piesele noastre sunt fabricate în Turcia. În cadrul uniunii vamale UE–Turcia, bunurile industriale însoțite de certificat A.TR sunt în mod normal scutite de taxe vamale.']],
  },
  accessibility: {
    en: [['Our aim', 'We want everyone to be able to browse and buy in our shop. We build it to the WCAG 2.1 AA guidelines: it works with a keyboard and screen readers, text has strong contrast, and motion stops if your device asks for reduced motion.'], ['Known limits', 'The illustrated showroom is decorative; every piece is also listed in the collection below it.'], ['Feedback', 'If something does not work for you, write to {email} and we will help you complete your order.']],
    hr: [['Naš cilj', 'Želimo da svatko može pregledavati i kupovati u našoj trgovini. Izrađujemo je prema smjernicama WCAG 2.1 AA: radi s tipkovnicom i čitačima zaslona, tekst ima jak kontrast, a animacije se zaustavljaju ako vaš uređaj traži smanjeno kretanje.'], ['Poznata ograničenja', 'Ilustrirani salon je ukrasni; svaki komad naveden je i u kolekciji ispod njega.'], ['Povratne informacije', 'Ako vam nešto ne radi, pišite na {email} i pomoći ćemo vam dovršiti narudžbu.']],
    ro: [['Obiectivul nostru', 'Ne dorim ca oricine să poată naviga și cumpăra în magazinul nostru. Îl construim conform ghidurilor WCAG 2.1 AA: funcționează cu tastatura și cititoarele de ecran, textul are contrast puternic, iar animațiile se opresc dacă dispozitivul cere mișcare redusă.'], ['Limitări cunoscute', 'Showroom-ul ilustrat este decorativ; fiecare piesă apare și în colecția de dedesubt.'], ['Feedback', 'Dacă ceva nu funcționează, scrieți la {email} și vă ajutăm să finalizați comanda.']],
  },
  cookies: {
    en: [["In short", "We use no advertising cookies and build no profile of you. We keep the preferences the site needs to work in your own browser; these need no consent. Analytics cookies are used only if you allow them."], ["Stored in your browser", "Your bag; your language and currency; light/dark display; your recent searches; the measurements you enter for the size advisor; the e-mail you typed for a back-in-stock alert (so you need not type it again); that you allowed the map and closed the notice. These stay in local storage until you delete them and are not sent to us; your bag is sent only when you place an order."], ["Stored for the session", "That you have seen the welcome screen and what you typed in the checkout form. These are kept in session storage and deleted when you close the tab."], ["Cookies", "We set no cookies for visitors without your consent. Our own cookie is only for staff signing in to the admin area (vp_admin, for security). Your cookie choice is also stored in your browser."], ["Third-party services", "Fonts are loaded from Google Fonts; your IP address is passed to Google in the process, no cookie is set. Google Maps loads only when you press “Show the map”, and from then on Google’s own cookie rules apply. WhatsApp and Instagram links take you to Meta’s sites."], ["Analytics (only with your consent)", "If Google Analytics is enabled, it loads only when you press “Accept” in the cookie notice or choose “Analytics” in the preferences, and it sets cookies starting with _ga. Advertising and personalisation permissions are always off. You can withdraw consent at any time via “Cookie preferences” at the bottom of the page; these cookies are then deleted. Legal basis: your consent (GDPR Art. 6(1)(a))."], ["Cookieless visit counting", "To understand how the site is used, we count how often each page is opened per day and only the name of the site that referred you. No cookies are used, your IP address is not stored and nothing is linked to you."], ["How to delete", "You can delete this site’s data at any time in your browser settings; your bag and preferences are then reset."], ["Changes", "If the tools we use change, we update this page. Last updated: December 2026."]],
    hr: [["Ukratko", "Ne koristimo oglašivačke kolačiće i ne izrađujemo vaš profil. Postavke nužne za rad stranice čuvamo u vašem pregledniku i za njih ne treba privola. Analitički kolačići koriste se samo uz vaše dopuštenje."], ["Pohranjeno u pregledniku", "Vaša košarica; jezik i valuta; svijetli/tamni prikaz; nedavna pretraživanja; mjere za savjetnika veličine; e-pošta za obavijest o dostupnosti; to što ste dopustili kartu i zatvorili obavijest. Ostaje u lokalnoj pohrani dok to ne izbrišete i ne šalje nam se; košarica se šalje tek kad naručite."], ["Pohranjeno tijekom sesije", "To što ste vidjeli zaslon dobrodošlice i ono što ste upisali u obrazac za plaćanje. Briše se kad zatvorite karticu."], ["Kolačići", "Posjetiteljima bez privole ne postavljamo kolačiće. Naš vlastiti kolačić služi samo osoblju pri prijavi u administraciju (vp_admin, sigurnost). Vaš odabir također se čuva u pregledniku."], ["Usluge trećih strana", "Fontovi se učitavaju s Google Fontsa; pritom se vaša IP adresa prosljeđuje Googleu, bez kolačića. Google karte učitavaju se tek kad pritisnete „Prikaži kartu”. Poveznice na WhatsApp i Instagram vode na Metine stranice."], ["Analitika (samo uz privolu)", "Ako je Google Analytics uključen, učitava se tek kad u obavijesti pritisnete „Prihvati” ili u postavkama odaberete „Analitika” te postavlja kolačiće koji počinju s _ga. Dopuštenja za oglašavanje i personalizaciju uvijek su isključena. Privolu možete povući u bilo kojem trenutku putem „Postavke kolačića” na dnu stranice; kolačići se tada brišu."], ["Brojanje posjeta bez kolačića", "Brojimo koliko se puta dnevno otvara svaka stranica i samo naziv stranice s koje ste došli. Bez kolačića, bez pohrane IP adrese i bez povezivanja s vama."], ["Brisanje", "Podatke ove stranice možete u bilo kojem trenutku izbrisati u postavkama preglednika."], ["Izmjene", "Ako se alati koje koristimo promijene, ažurirat ćemo ovu stranicu. Posljednje ažuriranje: prosinac 2026."]],
    ro: [["Pe scurt", "Nu folosim cookie-uri de publicitate și nu vă creăm un profil. Păstrăm în browser preferințele necesare funcționării site-ului, care nu necesită consimțământ. Cookie-urile de analiză se folosesc doar cu permisiunea dvs."], ["Stocate în browser", "Coșul; limba și moneda; afișarea luminoasă/întunecată; căutările recente; măsurile pentru recomandarea de mărime; e-mailul pentru alerta de stoc; faptul că ați permis harta și ați închis nota. Rămân în stocarea locală până le ștergeți și nu ne sunt trimise; coșul este trimis doar când plasați o comandă."], ["Stocate pe durata sesiunii", "Faptul că ați văzut ecranul de bun venit și ce ați scris în formularul de comandă. Se șterg când închideți fila."], ["Cookie-uri", "Nu setăm cookie-uri pentru vizitatori fără consimțământ. Cookie-ul nostru este doar pentru personalul care se autentifică în administrare (vp_admin, securitate). Alegerea dvs. este păstrată tot în browser."], ["Servicii terțe", "Fonturile se încarcă de pe Google Fonts; adresa IP este transmisă către Google, fără cookie-uri. Google Maps se încarcă doar când apăsați „Arată harta”. Linkurile WhatsApp și Instagram duc pe site-urile Meta."], ["Analiză (doar cu consimțământ)", "Dacă Google Analytics este activat, se încarcă doar când apăsați „Accept” în notă sau alegeți „Analiză” în preferințe și setează cookie-uri care încep cu _ga. Permisiunile de publicitate și personalizare sunt mereu dezactivate. Vă puteți retrage consimțământul oricând din „Preferințe cookie” din partea de jos a paginii; cookie-urile sunt atunci șterse."], ["Numărarea vizitelor fără cookie-uri", "Numărăm de câte ori pe zi este deschisă fiecare pagină și doar numele site-ului de pe care ați venit. Fără cookie-uri, fără stocarea adresei IP și fără legătură cu dvs."], ["Ștergere", "Puteți șterge oricând datele acestui site din setările browserului."], ["Modificări", "Dacă instrumentele folosite se schimbă, actualizăm această pagină. Ultima actualizare: decembrie 2026."]],
  },
};

/* ---------- Türkçe (ana dil) ---------- */
window.VP_LANGS = { tr: { name: 'Türkçe', locale: 'tr-TR', cur: 'TRY' }, ...window.VP_LANGS };
(() => {
  const TR = {
    fWa: 'WhatsApp ile yazın', fIg: 'Instagram hesabımız',
    visitH: 'Butiğimizi bulun', visitP: 'Tarihi yarımadanın kalbinde, Laleli ile Kapalıçarşı arasında.',
    step1: 'T1 tramvayıyla Beyazıt–Kapalıçarşı durağında inin.', step2: 'Ordu Caddesi\'nin güney tarafına, üniversite kapısının karşısına geçin.', step3: 'Laleli yönüne birkaç adım yürüyün: Marmara Çarşısı No: 11/45.',
    mapGB: 'Kapalıçarşı', mapUni: 'İstanbul Üniversitesi', mapMosque: 'Beyazıt Camii',
    mapAlt: 'Harita: Vizyon Pelle, Ordu Caddesi\'nin güney tarafında Marmara Çarşısı içinde; Beyazıt–Kapalıçarşı tramvay durağına birkaç adım, İstanbul Üniversitesi ve Beyazıt Camii\'nin karşısında.',
    directions: 'Yol tarifi al', nearTram: 'Beyazıt tramvay durağı ve Kapalıçarşı\'nın yanında.', boutique: 'Butik',
    season: 'Koleksiyon 2026', salonsH: 'Salonlar', prev: 'Önceki', next: 'Sonraki', craftQ: 'Her manto elde kesilir, eşlenir ve elde bitirilir.',
    apptH: 'Özel randevu', apptP: 'Dilediğiniz parçayı atölyemizle görüntülü görüşmede canlı görün ya da İstanbul\'daki butiğimize gelin.', apptCta: 'WhatsApp\'tan randevu alın', scroll: 'Kaydırın',
    announce1: 'Türkiye ve tüm Avrupa\'ya ücretsiz sigortalı kargo', announce2: 'AB teslimatlarında gümrük ve KDV dahil: kapıda ödeme yok', announce3: 'İstanbul atölyemizde ölçüye özel dikim',
    menu: 'Menü', shopAll: 'Tüm koleksiyon', heroT: 'İstanbul Atölyesi', heroP: 'Elde kesilir, elde bitirilir.',
    heroCta: 'Koleksiyonu keşfedin', heroCta2: 'Atölyeye adım atın',
    trust1t: 'Sigortalı teslimat', trust1p: 'İmzalı ve takipli, kapınıza kadar.', trust2t: 'Vergiler dahil', trust2p: 'AB teslimatlarında kapıda gümrük ödemesi yok.', trust2tb: 'Güvenli ödeme', trust2pb: '3D Secure ile kartla ödeme.',
    trust3t: '14 gün iade', trust3p: 'Online cayma, gerekçe gerekmez.', trust4t: 'Kişisel danışmanlık', trust4p: 'WhatsApp ya da görüntülü görüşmeyle beden ve bakım.',
    featured: 'Seçili parçalar', viewAll: 'Tümünü gör', atelierP: 'İstanbul butiğimizde gezer gibi askıların arasında dolaşın. Bir salon seçin, bir parçaya dokunun.',
    materialsH: 'Malzemelerimiz', mat_mink_t: 'Vizon', mat_mink_p: 'Hafif, yoğun ve ipeksi. Her manto, renk ve düşüş birliği için post post eşlenir.',
    mat_fox_t: 'Tilki', mat_fox_p: 'Doğal parlaklıkta uzun, hacimli tüy; etol, yaka ve iddialı yelekler için.', mat_leather_t: 'Kuzu deri', mat_leather_p: 'Giydikçe yumuşayan nappa ve süet; çoğu zaman kürk yakayla tamamlanır.',
    shopNow: 'Keşfedin', allPieces: 'Tüm parçalar', filterAll: 'Tümü', sort: 'Sırala', sortFeat: 'Öne çıkanlar', sortLow: 'Fiyat: düşükten yükseğe', sortHigh: 'Fiyat: yüksekten düşüğe', sortNew: 'En yeniler',
    pieces: '{n} parça', service: 'Müşteri hizmetleri', legalH: 'Yasal', skip: 'İçeriğe geç',
    introP: 'Kürk ve deri atölyesi. Özel provanıza hoş geldiniz.', enter: 'Butiğe girin', bag: 'Sepet', toLight: 'Açık mod', toDark: 'Koyu mod', language: 'Dil', currency: 'Para birimi', salons: 'Salonlar',
    hint: 'Işığın altında görmek için bir parçaya dokunun.', search: 'Koleksiyonda ara', searchPh: 'Vizon, deri, etol…', noMatch: 'Aramanızla eşleşen parça yok.', emptySalon: 'Bu salonda henüz parça yok.',
    storyH: 'Her parça atölyemizde, sizin ölçünüze göre son halini alır.', storyP: 'Postlar tek tek seçilir; renk ve tüy yönüne göre eşlenir. Beğendiğiniz modeli kendi ölçünüzde, istediğiniz yaka ve boyda diktirebilirsiniz. Teslimattan sonra da bakımını biz üstleniriz.',
    s1t: 'Ölçüye özel dikim', s1p: 'Atölyede ya da görüntülü görüşmeyle prova ve ölçü.', s2t: 'Bakım ve yaz saklama', s2p: 'İklimlendirilmiş saklama, temizlik ve kürk bakımı.', s3t: 'Tadilat ve yeniden model', s3p: 'Eski kürkünüzü bugünün kesimine uyarlıyoruz.',
    shipLine: 'Türkiye ve tüm Avrupa\'ya sigortalı kargo', collection: 'Koleksiyon', newTag: 'Yeni', close: 'Kapat',
    size: 'Beden', oneSize: 'Tek beden', chooseSize: 'Bedeninizi seçin', soldOutSize: 'tükendi', add: 'Sepete ekle', added: '{x} sepete eklendi.',
    stockNo: 'Tükendi', stockLow: 'Bu bedende son {n} adet', stockOk: 'Stokta, {d} iş gününde kargoda', noStock: 'Bu bedende yeterli stok yok.',
    ask: 'Beden, prova ya da bakım için WhatsApp\'tan yazın:', details: 'Detaylar', material: 'Malzeme', origin: 'Üretim yeri', care: 'Bakım',
    careFur: 'Geniş omuzlu askıda, plastik değil kumaş kılıfta havalanarak saklayın. Isıdan ve parfümden uzak tutun. Islanırsa hafifçe silkeleyip oda sıcaklığında kurutun. Sezonda bir kez profesyonel kürk temizliği yaptırın.',
    careLeather: 'Kalıplı askıda, doğrudan güneş almayan yerde saklayın. Yumuşak kuru bezle silin, yılda iki kez deri bakım kremi uygulayın. Lekeleri bir deri uzmanına bırakın.',
    sizeGuide: 'Beden tablosu', sizeGuideP: 'Bedenlerimiz AB kadın ölçülerine göredir. İki beden arasında kalırsanız, triko üzerine giyilecek mantoda büyük bedeni seçin.', bust: 'Göğüs (cm)',
    shippingT: 'Kargo ve gümrük',
    ddp: 'İstanbul atölyemizden ücretsiz sigortalı kargo. AB teslimatlarında ithalat KDV\'si ve gümrük işlemleri fiyata dahildir; kapıda ek ödeme yapmazsınız.',
    dap: 'İstanbul atölyemizden ücretsiz sigortalı kargo. AB teslimatlarında ithalat KDV\'sini ({vat}) kurye teslimatta tahsil eder. Ürünlerimiz Türkiye\'de üretilir ve AB–Türkiye gümrük birliği kapsamında A.TR belgesiyle gönderilir.',
    returnsT: 'İade', returnsP: 'Satın aldığınız üründen 14 gün içinde gerekçe göstermeden cayabilirsiniz. Ölçüye özel dikilen ürünler hariçtir.',
    related: 'Bunları da beğenebilirsiniz', backSalon: 'Salona dön', zoom: 'Görseli büyüt', bagH: 'Sepetiniz', remove: 'Kaldır', dec: 'Azalt', inc: 'Artır', subtotal: 'Ara toplam', checkout: 'Ödemeye geç',
    emptyBag: 'Sepetiniz boş. Salonları gezip beğendiğiniz parçayı ekleyin.', backShop: 'Salonlara dön', coH: 'Teslimat ve ödeme', contact: 'İletişim', delivery: 'Teslimat adresi',
    fName: 'Ad soyad', fEmail: 'E-posta', fPhone: 'Telefon (kurye için)', fCountry: 'Ülke', fCity: 'Şehir', fZip: 'Posta kodu', fAddr: 'Sokak ve numara', fNote: 'Atölyeye not (isteğe bağlı)',
    accept: '{terms}, {privacy} ve {withdrawal} bilgilerini okudum.', placeOrder: 'Ödeme yükümlülüğü ile sipariş ver', summary: 'Siparişiniz', shippingFree: 'Sigortalı kargo', free: 'Ücretsiz',
    inclDdp: 'İthalat KDV\'si ve gümrük işlemleri dahil', inclDap: 'İthalat KDV\'si ({vat}) teslimatta kuryeye ödenir', total: 'Toplam',
    errFields: 'Lütfen zorunlu alanların hepsini doldurun.', errStock: 'Üzgünüz, parçalardan biri bedeninizde az önce tükendi. Sepetiniz güncellendi.', errCountry: 'Bu ülkeye henüz gönderim yapmıyoruz.', errGeneric: 'Bir sorun oluştu. Lütfen tekrar deneyin.',
    orderH: 'Sipariş {no}', orderThanks: 'Teşekkürler {name}. Onay e-postanıza gönderildi.', pay: 'Güvenle öde',
    payDemo: 'Demo mağaza: gerçek ödeme alınmaz. Ödeme kuruluşu bağlandığında bu buton bankanızın 3D Secure sayfasını açar.', paid: 'Ödeme alındı. Parçalarınız atölyede hazırlanıyor.',
    status: 'Durum', tracking: 'Kargo takip', orderNotFound: 'Bu siparişi bulamadık. Lütfen onay e-postanızdaki bağlantıyı kullanın.',
    st_wait: 'Ödeme bekleniyor', st_prep: 'Hazırlanıyor', st_ship: 'Kargoda', st_done: 'Teslim edildi', st_ret: 'İade sürecinde', st_cancel: 'İptal edildi',
    wH: 'Sözleşmeden cayma', wIntro: 'Satın aldığınız üründen, teslim aldığınız günden itibaren 14 gün içinde gerekçe göstermeden cayabilirsiniz. Bilgileri doldurun, kontrol edin ve onaylayın.',
    wOrder: 'Sipariş numarası (ör. VP-1047)', wItems: 'Hangi parçalar? (tüm sipariş için boş bırakın)', wMsg: 'Mesaj (isteğe bağlı)', wNext: 'Devam', wReview: 'Cayma bildiriminizi kontrol edin',
    wConfirm: 'Caymayı onayla', wEdit: 'Bilgileri değiştir', wDone: 'Cayma bildiriminizi {when} (UTC) tarihinde aldık. İçeriğini gösteren onay {email} adresine gönderildi.',
    wNotFound: 'Bu numara ve e-posta adresiyle bir sipariş bulamadık.', wholeOrder: 'Tüm sipariş',
    l_imprint: 'Künye', l_terms: 'Mesafeli satış sözleşmesi', l_privacy: 'Gizlilik ve KVKK', l_withdrawal: 'Cayma hakkı', l_shipping: 'Kargo ve gümrük', l_accessibility: 'Erişilebilirlik', l_cookies: 'Çerezler ve depolama',
    withdrawBtn: 'Sözleşmeden buradan cayın', cookieNote: 'Yalnızca mağazanın çalışması için gereken depolamayı kullanırız: sepetiniz, diliniz ve görünüm modunuz. Takip ya da reklam çerezi yok.',
    ok: 'Anladım', notFound: 'Bu sayfa bulunamadı.', required: 'zorunlu', companyPending: '(şirket bilgileri eklenecek)',
  };
  const U = window.VP_UI;
  U.fWa = { en: 'Message us on WhatsApp', hr: 'Pišite nam na WhatsApp', ro: 'Scrieți-ne pe WhatsApp' };
  U.fIg = { en: 'Our Instagram', hr: 'Naš Instagram', ro: 'Instagramul nostru' };
  for (const k in TR) (U[k] ||= {}).tr = TR[k];

  const SAL = { mink: ['Vizon Salonu', 'Tam post vizon mantolar ve ceketler, sıcak ışık altında.'], leather: ['Deri Galerisi', 'Kuzu nappa ve süet; kürk yakalı modeller.'], accessories: ['Aksesuarlar', 'Kürk kalpaklar, etoller ve kürk detaylı çantalar.'], new: ['Yeni Sezon', 'Atölyeden en yeni parçalar.'] };
  for (const k in SAL) window.VP_SALONS[k].tr = SAL[k];
  const TY = { coat: 'Manto', jacket: 'Ceket', vest: 'Yelek', stole: 'Etol', hat: 'Kalpak', bag: 'Çanta' };
  for (const k in TY) window.VP_TYPES[k].tr = TY[k];
  const CO = { HR: 'Hırvatistan', RO: 'Romanya', AT: 'Avusturya', DE: 'Almanya', SI: 'Slovenya', HU: 'Macaristan', IT: 'İtalya', BG: 'Bulgaristan', GR: 'Yunanistan', TR: 'Türkiye', FR: 'Fransa', NL: 'Hollanda', BE: 'Belçika', PL: 'Polonya', CZ: 'Çekya', SK: 'Slovakya', ES: 'İspanya' };
  for (const k in CO) window.VP_COUNTRIES[k].tr = CO[k];

  // Yasal sayfalar (Türkçe): 6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği, KVKK.
  const LG = window.VP_LEGAL;
  LG.imprint.tr = [['Satıcı', '{legal}<br>{address}<br>Vergi no: {tax}<br>MERSİS no: {mersis}'], ['İletişim', 'E-posta: {email}<br>Telefon ve WhatsApp: {phone}'], ['Tüketici başvuruları', 'Lütfen önce bize yazın; her mesaja iki iş günü içinde dönüyoruz. Türkiye\'deki tüketiciler parasal sınırlar dahilinde Tüketici Hakem Heyeti\'ne veya Tüketici Mahkemesi\'ne başvurabilir.']];
  LG.terms.tr = [['Taraflar ve konu', 'Bu sözleşme, {legal} ({address}) ile Vizyon Pelle internet mağazasından alışveriş yapan tüketici arasında, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği\'ne uygun olarak kurulur.'], ['Sözleşmenin kurulması', 'Mağazadaki ürünler sipariş davetidir. "Ödeme yükümlülüğü ile sipariş ver" butonuna bastığınızda bağlayıcı teklif vermiş olursunuz; siparişinizi e-postayla onayladığımızda sözleşme kurulur.'], ['Fiyat ve ödeme', 'Fiyatlar Türk lirası, euro veya Romen leyi olarak gösterilir ve tüm vergiler dahildir. {customs} Ödeme, lisanslı bir ödeme kuruluşu üzerinden 3D Secure ile kartla yapılır.'], ['Teslimat', 'Ödemeden sonra {days} iş günü içinde İstanbul\'dan sigortalı olarak kargoya veririz. Yasal teslim süresi en fazla 30 gündür.'], ['Cayma hakkı', '14 günlük cayma hakkınız vardır; ayrıntılar cayma hakkı sayfasındadır. Ölçünüze göre dikilen ürünler cayma hakkının dışındadır.'], ['Ayıplı mal', 'Ayıplı ürünlerde 6502 sayılı Kanun\'daki seçimlik haklarınız (bedel iadesi, indirim, ücretsiz onarım, ayıpsız misliyle değişim) saklıdır; yasal garanti süresi teslimden itibaren iki yıldır.'], ['Uygulanacak hukuk', 'Türk hukuku uygulanır. Yurt dışında yaşayan tüketicilerin kendi ülkelerinin emredici tüketici hukukundan doğan hakları saklıdır.']];
  LG.privacy.tr = [["Veri sorumlusu", "{legal}, {address}. İletişim: {email} · {phone}.<br>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu’nun (KVKK) 10. maddesi ve Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca hazırlanmıştır. Avrupa Birliği’ndeki müşterilerimiz için ayrıca Genel Veri Koruma Tüzüğü (GDPR) uygulanır."], ["Hangi verileri işliyoruz", "Kimlik ve iletişim: ad soyad, e-posta, telefon.<br>Teslimat ve fatura: adres, ülke, posta kodu.<br>Sipariş: aldığınız ürünler, bedenler, tutar, ödeme durumu ve varsa ölçü bilgileriniz. Kart bilgileriniz yalnızca ödeme kuruluşunun sayfasına girilir; biz hiçbir zaman görmeyiz ve saklamayız.<br>Talepleriniz: stok bildirimi için verdiğiniz e-posta, cayma bildirimi, WhatsApp, Instagram ve e-posta yazışmaları.<br>Teknik veriler: güvenlik için IP adresi, tarayıcı türü ve erişim zamanı.<br>Site içi aramalar kimliğinizle ilişkilendirilmeden, yalnızca aranan kelime olarak sayılır. Beden önerisi için girdiğiniz ölçüler cihazınızda kalır, bize gönderilmez."], ["Amaçlar ve hukuki sebepler", "Siparişinizin alınması, hazırlanması, teslimi, iade ve cayma işlemleri: sözleşmenin kurulması ve ifası (KVKK m. 5/2-c).<br>Fatura, vergi, gümrük ve tüketici mevzuatından doğan yükümlülükler: kanuni yükümlülük (m. 5/2-ç).<br>Stok bildirimi ve sorularınızın yanıtlanması: talebiniz üzerine, sözleşme öncesi ilişki (m. 5/2-c).<br>Sitenin güvenliği ve kötüye kullanımın önlenmesi: meşru menfaatimiz (m. 5/2-f).<br>Olası uyuşmazlıklarda hakların korunması: bir hakkın tesisi, kullanılması veya korunması (m. 5/2-e).<br>Size tanıtım veya kampanya iletisi göndermiyoruz. İleride bülten başlatırsak yalnızca ayrıca onay verenlere göndeririz."], ["Nasıl topluyoruz", "Sitedeki sipariş, stok bildirimi ve cayma formları, WhatsApp, Instagram ve e-posta yazışmaları ile butiğimizdeki görüşmeler aracılığıyla, elektronik ortamda ve kısmen otomatik yollarla."], ["Kimlere aktarıyoruz", "Yalnızca amaç için gerekli olduğu ölçüde: ödeme kuruluşu, kargo firması, gümrük müşaviri, mali müşavirimiz ve talep hâlinde yetkili kamu kurumları.<br>Yurt dışına aktarım: Avrupa’ya yapılan teslimatlarda kargo ve gümrük işlemleri için alıcı ülkedeki kuruluşlar; sitemizi barındıran bulut sunucu sağlayıcısı; yazı tiplerini sunan Google. Bu aktarımlar KVKK m. 9’da öngörülen şartlara uygun olarak yapılır. Google Haritalar yalnızca “Haritayı göster” düğmesine bastığınızda yüklenir; WhatsApp veya Instagram üzerinden bize yazdığınızda Meta’nın kendi gizlilik koşulları geçerlidir."], ["Ne kadar saklıyoruz", "Sipariş ve fatura kayıtları vergi ve ticaret mevzuatı gereği 10 yıl saklanır. Cayma kayıtları ve yazışmalar olası uyuşmazlıklar için zamanaşımı süresince tutulur. Stok bildirimi e-postanız bildirim gönderildikten 30 gün sonra ya da talebiniz üzerine silinir. Güvenlik amaçlı teknik veriler kısa süre tutulur. Süresi dolan veriler silinir, yok edilir veya anonim hâle getirilir."], ["Haklarınız", "KVKK m. 11 uyarınca; verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi isteme, işlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme, yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini, şartları oluştuğunda silinmesini veya yok edilmesini ve bu işlemlerin aktarılan kişilere bildirilmesini isteme, münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme ve kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme haklarına sahipsiniz."], ["Nasıl başvurabilirsiniz", "Başvurunuzu kimliğinizi doğrulayabileceğimiz bilgilerle birlikte {email} adresine e-postayla ya da {address} adresine yazılı olarak iletebilirsiniz. Başvurunuzu en geç 30 gün içinde ücretsiz olarak sonuçlandırırız. Yanıtımızı yeterli bulmazsanız Kişisel Verileri Koruma Kurulu’na şikâyette bulunabilirsiniz."], ["Çerezler", "Reklam çerezi kullanmıyoruz. Google Analytics yalnızca açık rızanızla çalışır; ayrıntılar Çerezler ve depolama sayfasındadır."], ["Güncelleme", "Bu metni hizmetlerimiz değiştikçe güncelleriz; güncel hâli her zaman bu sayfadadır. Son güncelleme: Aralık 2026."]];
  LG.withdrawal.tr = [['Cayma hakkınız', 'Ürünü teslim aldığınız günden itibaren 14 gün içinde gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilirsiniz.'], ['Nasıl cayılır', 'Her sayfanın altındaki "Sözleşmeden buradan cayın" bağlantısını kullanın ya da {email} adresine açık bir bildirim gönderin. Bildirimi süre bitmeden göndermeniz yeterlidir.'], ['Sonrası', 'Cayma bildiriminiz bize ulaştıktan sonra 14 gün içinde, teslimat bedeli dahil tüm ödemenizi aldığınız ödeme yöntemiyle iade ederiz. Ürünü de 10 gün içinde geri göndermeniz gerekir.'], ['İstisna', 'Ölçünüze göre dikilen veya size özel hazırlanan ürünlerde cayma hakkı yoktur.'], ['Cayma formu', '{legal}, {address}, {email} adresine: Aşağıdaki ürünlere ilişkin sözleşmeden cayıyorum: … / Sipariş tarihi: … / Teslim tarihi: … / Ad soyad: … / Adres: … / Tarih: …']];
  LG.shipping.tr = [['Gönderim yaptığımız yerler', 'Türkiye, Hırvatistan, Romanya ve ödeme sayfasında listelenen diğer ülkeler. Her paket sigortalıdır ve imza karşılığı teslim edilir.'], ['Süre', 'Stoktaki ürünler ödemeden sonra {days} iş günü içinde atölyemizden çıkar. Ölçüye özel ürünler üç ila beş hafta sürer.'], ['Gümrük ve KDV', '{customs}'], ['Gümrük vergisi', 'Ürünlerimiz Türkiye\'de üretilir. AB–Türkiye gümrük birliği kapsamında A.TR belgesiyle giden sanayi ürünleri normalde gümrük vergisinden muaftır.']];
  LG.accessibility.tr = [['Hedefimiz', 'Herkesin mağazamızda gezinip alışveriş yapabilmesini istiyoruz. Siteyi WCAG 2.1 AA yönergelerine göre hazırlıyoruz: klavye ve ekran okuyucuyla çalışır, metinlerin kontrastı yüksektir, cihazınız hareketin azaltılmasını isterse animasyonlar durur.'], ['Bilinen sınırlar', 'Çizimli showroom süs amaçlıdır; her parça aşağıdaki koleksiyonda da listelenir.'], ['Geri bildirim', 'Bir şey sizin için çalışmıyorsa {email} adresine yazın, siparişinizi tamamlamanıza yardımcı olalım.']];
  LG.cookies.tr = [["Kısaca", "Reklam çerezi kullanmıyoruz ve hakkınızda profil çıkarmıyoruz. Sitenin çalışması için zorunlu olan tercihleri kendi tarayıcınızda saklarız; bunlar için onay gerekmez. Analiz çerezleri ise yalnızca siz izin verirseniz kullanılır."], ["Tarayıcınızda saklananlar", "Sepetiniz; seçtiğiniz dil ve para birimi; açık/koyu görünüm; son aramalarınız; beden önerisi için girdiğiniz ölçüler; stok bildirimi için yazdığınız e-posta (formu yeniden doldurmamanız için); haritayı açmaya izin verdiğiniz ve bilgilendirme bandını kapattığınız. Bunlar yerel depolamada (localStorage) siz silene kadar kalır ve bize gönderilmez. Sepetiniz yalnızca sipariş verdiğinizde iletilir."], ["Oturum boyunca saklananlar", "Karşılama ekranını gördüğünüz ve ödeme formuna yazdıklarınız. Bunlar oturum depolamasında tutulur ve sekmeyi kapattığınızda silinir."], ["Çerez", "İzniniz olmadan ziyaretçilere çerez yerleştirmiyoruz. Kendi çerezimiz yalnızca yönetim paneline giriş yapan personel içindir (vp_admin, güvenlik amaçlı). Çerez tercihiniz de tarayıcınızda saklanır."], ["Üçüncü taraf hizmetler", "Yazı tipleri Google Fonts sunucularından yüklenir; bu sırada IP adresiniz Google’a iletilir, çerez yerleştirilmez. Google Haritalar yalnızca “Haritayı göster” düğmesine bastığınızda yüklenir ve o andan itibaren Google’ın kendi çerez kuralları geçerli olur. WhatsApp ve Instagram bağlantılarına tıkladığınızda Meta’nın sitesine geçersiniz."], ["Analiz (yalnızca izninizle)", "Google Analytics etkinse, yalnızca çerez bandında “Kabul et” derseniz ya da tercihlerden “Analiz”i seçerseniz yüklenir ve _ga ile başlayan çerezleri yerleştirir. Reklam ve kişiselleştirme izinleri her zaman kapalıdır. İzninizi sayfanın altındaki “Çerez tercihleri” bağlantısından istediğiniz an geri çekebilirsiniz; bu durumda bu çerezler silinir. Hukuki sebep: açık rızanız (KVKK m. 5/1)."], ["Çerezsiz ziyaret sayımı", "Sitenin nasıl kullanıldığını anlamak için hangi sayfanın günde kaç kez açıldığını ve sizi yönlendiren sitenin yalnızca adını sayarız. Bunun için çerez kullanılmaz; IP adresiniz kaydedilmez ve hiçbir veri kimliğinizle ilişkilendirilmez."], ["Nasıl silinir", "Tarayıcınızın ayarlarından bu siteye ait verileri istediğiniz zaman silebilirsiniz. Bu durumda sepetiniz ve tercihleriniz sıfırlanır."], ["Değişiklik", "Kullandığımız araçlar değişirse bu sayfayı güncelleriz. Son güncelleme: Aralık 2026."]];
})();

/* v6: Instagram galerisi, 404 sahnesi */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('igEb', 'Instagram', 'Instagram', 'Instagram', 'Instagram');
  add('igH', 'Atölyeden kareler', 'From the atelier', 'Iz atelijera', 'Din atelier');
  add('igP', 'Yeni gelen postlar, provalar ve vitrinden anlar. Bir kareye dokunun, parçayı görün.', 'New pelts, fittings and moments from the window. Tap a picture to see the piece.', 'Nova krzna, probe i trenuci iz izloga. Dodirnite fotografiju i pogledajte komad.', 'Blănuri noi, probe și momente din vitrină. Atingeți o imagine pentru a vedea piesa.');
  add('igFollow', 'Instagram\'da takip edin', 'Follow us on Instagram', 'Pratite nas na Instagramu', 'Urmăriți-ne pe Instagram');
  add('igOpen', 'Instagram\'da aç', 'Open on Instagram', 'Otvori na Instagramu', 'Deschide pe Instagram');
  add('nfT', 'Bu askı boş kalmış.', 'This hanger is empty.', 'Ova vješalica je prazna.', 'Acest umeraș este gol.');
  add('nfP', 'Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Koleksiyon sizi bekliyor.', 'The page you were looking for may have moved, or never existed. The collection is waiting for you.', 'Stranica koju tražite možda je premještena ili nikada nije postojala. Kolekcija vas čeka.', 'Pagina pe care o căutați a fost mutată sau nu a existat niciodată. Colecția vă așteaptă.');
  add('nfHome', 'Ana sayfa', 'Home', 'Početna', 'Acasă');
  add('nfShop', 'Koleksiyonu görün', 'See the collection', 'Pogledajte kolekciju', 'Vedeți colecția');
})();

/* v7: okşanabilir kürk */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('flEb', 'Doku', 'Texture', 'Tekstura', 'Textură');
  add('flH', 'Kürkü okşayın', 'Stroke the fur', 'Pomilujte krzno', 'Mângâiați blana');
  add('flP', 'İmleci ya da parmağınızı gezdirin: tüyler elinizin yönüne yatar, ışıkta parlar ve yavaşça yerine döner. Her postun tüy boyu ve rengi farklıdır.', 'Move your cursor or finger across it: the hairs follow your hand, catch the light and slowly settle back. Every pelt has its own length and colour.', 'Pomaknite pokazivač ili prst: dlake prate vašu ruku, hvataju svjetlo i polako se vraćaju. Svako krzno ima svoju duljinu i boju.', 'Mișcați cursorul sau degetul: firele urmează mâna, prind lumina și revin încet. Fiecare blană are lungimea și culoarea ei.');
  add('flHint', 'Dokunun ve kaydırın', 'Touch and stroke', 'Dodirnite i pomilujte', 'Atingeți și mângâiați');
  add('fl_redfox', 'Kızıl tilki', 'Red fox', 'Crvena lisica', 'Vulpe roșie');
  add('fl_silverfox', 'Gümüş tilki', 'Silver fox', 'Srebrna lisica', 'Vulpe argintie');
  add('fl_mink', 'Vizon', 'Mink', 'Nerc', 'Nurcă');
  add('fl_sable', 'Samur', 'Sable', 'Samur', 'Zibelină');
})();

/* v8: kaydırmalı hikâye (postan mantoya) */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('taleEb', 'Atölyeden', 'From the atelier', 'Iz atelijera', 'Din atelier');
  add('taleH', 'Bir manto nasıl doğar', 'How a coat is born', 'Kako nastaje bunda', 'Cum se naște o haină');
  add('tale1t', 'Post seçimi', 'Choosing the pelt', 'Odabir krzna', 'Alegerea blănii');
  add('tale1p', 'Her post tüy yoğunluğu, rengi ve parlaklığına göre tek tek elde seçilir.', 'Every pelt is chosen by hand for density, colour and lustre.', 'Svako krzno ručno biramo prema gustoći, boji i sjaju.', 'Fiecare blană este aleasă manual după densitate, culoare și luciu.');
  add('tale2t', 'Kesim', 'Cutting', 'Krojenje', 'Croirea');
  add('tale2p', 'Post ince şeritlere kesilir; bu teknik tüyün akışını bozmadan boy kazandırır.', 'The pelt is cut into fine strips, gaining length without breaking the flow of the fur.', 'Krzno se reže na tanke trake koje daju duljinu bez prekida toka dlake.', 'Blana este tăiată în fâșii fine, care câștigă lungime fără a rupe curgerea firului.');
  add('tale3t', 'Dikiş', 'Sewing', 'Šivanje', 'Coaserea');
  add('tale3p', 'Şeritler milimetrik hesapla yeniden dizilir ve tek tek elde dikilir.', 'The strips are set out again to the millimetre and sewn one by one by hand.', 'Trake se slažu do milimetra i šivaju ručno, jedna po jedna.', 'Fâșiile sunt reașezate la milimetru și cusute de mână, una câte una.');
  add('tale4t', 'Manto', 'The coat', 'Bunda', 'Haina');
  add('tale4p', 'Haftalar süren işçiliğin sonunda, yalnızca size ait bir parça.', 'After weeks of handwork, a piece that is yours alone.', 'Nakon tjedana ručnog rada, komad samo za vas.', 'După săptămâni de lucru manual, o piesă doar a dumneavoastră.');
})();

/* v9: Google Haritalar sekmesi */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('mapTabDraw', 'Yol tarifi çizimi', 'Walking map', 'Karta puta', 'Hartă pietonală');
  add('mapTabGoogle', 'Google Haritalar', 'Google Maps', 'Google karte', 'Google Maps');
  add('mapNote', 'Harita Google tarafından sağlanır.', 'Map provided by Google.', 'Kartu pruža Google.', 'Hartă furnizată de Google.');
})();

/* v10: harita izni */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('mapConsent', 'Haritayı göstermek için Google\'a bağlanılır. Bir kez onaylamanız yeterli.', 'Showing the map connects to Google. You only need to agree once.', 'Prikaz karte povezuje se s Googleom. Dovoljno je jednom potvrditi.', 'Afișarea hărții se conectează la Google. Este suficient să confirmați o singură dată.');
  add('mapLoad', 'Haritayı göster', 'Show the map', 'Prikaži kartu', 'Arată harta');
})();

/* v11: 360° vitrin */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('vitrinEb', 'Vitrin · 2026', 'Showcase · 2026', 'Izlog · 2026', 'Vitrină · 2026');
  add('vitrinH', 'Seçkimiz', 'Our selection', 'Naš izbor', 'Selecția noastră');
  add('vitrinP', 'Atölyemizin bu sezon en çok sevdiğimiz parçaları. Askıyı çevirin, öne gelen parçayı inceleyin.', 'The pieces we love most this season. Turn the rail and take a closer look at the one in front.', 'Komadi koje ove sezone najviše volimo. Okrenite vješalicu i pogledajte komad sprijeda.', 'Piesele pe care le iubim cel mai mult în acest sezon. Rotiți umerașele și priviți piesa din față.');
  add('vitrinCta', 'İncele', 'View piece', 'Pogledaj', 'Vezi piesa');
  add('dragHint', 'Sürükleyerek çevirin', 'Drag to turn', 'Povucite za okretanje', 'Trageți pentru a roti');
})();

/* v13: dünya geneli kargo, kampanya ve kupon, beden önerisi, stok bildirimi, ses, USD */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  // kargo ve gümrük (eski "ücretsiz kargo" metinlerinin yerine)
  add('announce1', 'Tüm dünyaya sigortalı, imzalı teslimat', 'Insured, signed-for delivery worldwide', 'Osigurana dostava uz potpis u cijeli svijet', 'Livrare asigurată, cu semnătură, în toată lumea');
  add('announce2', 'Türkiye ve AB teslimatlarında vergiler dahil: kapıda ödeme yok', 'Türkiye and EU deliveries: duties and VAT included, nothing to pay on delivery', 'Isporuke u Tursku i EU: carina i PDV uključeni, pri dostavi ništa ne doplaćujete', 'Livrări în Turcia și UE: taxe și TVA incluse, nimic de plată la livrare');
  add('annFree', '{amount} üzeri siparişlerde ücretsiz kargo', 'Free shipping on orders over {amount}', 'Besplatna dostava za narudžbe iznad {amount}', 'Livrare gratuită pentru comenzi peste {amount}');
  add('annFreeAll', 'Ücretsiz sigortalı kargo', 'Free insured shipping', 'Besplatna osigurana dostava', 'Livrare asigurată gratuită');
  add('annSale', '{title}: seçili parçalarda %{pct} indirim', '{title}: {pct}% off selected pieces', '{title}: {pct}% popusta na odabrane komade', '{title}: {pct}% reducere la piese selectate');
  add('saleDefault', 'Sezon indirimi', 'Seasonal sale', 'Sezonsko sniženje', 'Reduceri de sezon');
  add('trust1t', 'Dünyaya teslimat', 'Worldwide delivery', 'Dostava u cijeli svijet', 'Livrare în toată lumea');
  add('trust1p', 'Sigortalı, takipli ve imza karşılığı.', 'Insured, tracked and signed for.', 'Osigurano, s praćenjem i uz potpis.', 'Asigurat, urmărit și cu semnătură.');
  add('trust2p', 'Türkiye ve AB teslimatlarında kapıda vergi ödemesi yok.', 'No duties to pay on delivery in Türkiye and the EU.', 'Bez carinskih troškova pri dostavi u Tursku i EU.', 'Fără taxe la livrare în Turcia și UE.');
  add('shipLine', 'Tüm dünyaya sigortalı kargo', 'Insured shipping worldwide', 'Osigurana dostava u cijeli svijet', 'Livrare asigurată în toată lumea');
  add('shipTR', 'Türkiye içi sigortalı kargo, imza karşılığı teslim. Fiyatlara KDV dahildir.', 'Insured domestic shipping within Türkiye, signed for on delivery. Prices include VAT.', 'Osigurana dostava unutar Turske, uz potpis. Cijene uključuju PDV.', 'Livrare asigurată în Turcia, cu semnătură. Prețurile includ TVA.');
  add('ddp', 'İstanbul atölyemizden sigortalı kargo. AB teslimatlarında ithalat KDV\'si ve gümrük işlemleri fiyata dahildir; kapıda ek ödeme yapmazsınız.', 'Insured shipping from our atelier in Istanbul. For EU deliveries, import VAT and customs clearance are included in the price, so there is nothing more to pay on delivery.', 'Osigurana dostava iz našeg atelijera u Istanbulu. Za isporuke u EU, PDV pri uvozu i carinjenje uključeni su u cijenu, pa pri dostavi ništa ne doplaćujete.', 'Livrare asigurată din atelierul nostru din Istanbul. Pentru livrările în UE, TVA-ul de import și vămuirea sunt incluse în preț, deci nu plătiți nimic în plus la livrare.');
  add('dap', 'İstanbul atölyemizden sigortalı kargo. Türkiye ve AB dışındaki ülkelerde gümrük vergisi ve ithalat vergileri fiyata dahil değildir; ülkenizin kurallarına göre teslimatta kuryeye ödenir.', 'Insured shipping from our atelier in Istanbul. Outside Türkiye and the EU, customs duties and import taxes are not included in the price; the courier collects them on delivery according to your country\'s rules.', 'Osigurana dostava iz našeg atelijera u Istanbulu. Izvan Turske i EU carina i uvozni porezi nisu uključeni u cijenu; kurir ih naplaćuje pri dostavi prema propisima vaše zemlje.', 'Livrare asigurată din atelierul nostru din Istanbul. În afara Turciei și a UE, taxele vamale și de import nu sunt incluse în preț; curierul le încasează la livrare conform regulilor țării dumneavoastră.');
  add('shipAll', 'Tüm dünyaya sigortalı, imzalı teslimat. Türkiye ve AB\'de vergiler fiyata dahildir; diğer ülkelerde gümrük ve ithalat vergileri teslimatta ödenir.', 'Insured, signed-for delivery worldwide. In Türkiye and the EU all duties are included; elsewhere, customs duties and import taxes are paid on delivery.', 'Osigurana dostava uz potpis u cijeli svijet. U Turskoj i EU sve pristojbe su uključene; drugdje se carina i uvozni porezi plaćaju pri dostavi.', 'Livrare asigurată, cu semnătură, în toată lumea. În Turcia și UE toate taxele sunt incluse; în alte țări, taxele vamale și de import se plătesc la livrare.');
  add('inclDap', 'Gümrük ve ithalat vergileri teslimatta kuryeye ödenir', 'Customs duties and import taxes are paid to the courier on delivery', 'Carina i uvozni porezi plaćaju se kuriru pri dostavi', 'Taxele vamale și de import se plătesc curierului la livrare');
  add('inclTr', 'KDV dahil', 'VAT included', 'PDV uključen', 'TVA inclus');
  add('shipCost', 'Kargo', 'Shipping', 'Dostava', 'Livrare');
  add('shipToGo', 'Ücretsiz kargoya {amount} kaldı', '{amount} away from free shipping', 'Još {amount} do besplatne dostave', 'Mai aveți {amount} până la livrarea gratuită');
  add('shipFreeOk', 'Kargonuz ücretsiz', 'Your shipping is free', 'Vaša dostava je besplatna', 'Livrarea este gratuită');
  add('shipFreeOver', '{amount} üzeri ücretsiz', 'free over {amount}', 'besplatno iznad {amount}', 'gratuit peste {amount}');
  add('shipEta', 'Atölyeden çıktıktan sonra {d} iş günü', '{d} business days after it leaves the atelier', '{d} radnih dana nakon izlaska iz atelijera', '{d} zile lucrătoare după ce pleacă din atelier');
  add('shipZones', 'Kargo ücretleri', 'Shipping rates', 'Cijene dostave', 'Tarife de livrare');
  add('zTR', 'Türkiye', 'Türkiye', 'Turska', 'Turcia');
  add('zEU', 'Avrupa Birliği', 'European Union', 'Europska unija', 'Uniunea Europeană');
  add('zEUROPE', 'Avrupa (AB dışı)', 'Europe (outside the EU)', 'Europa (izvan EU)', 'Europa (în afara UE)');
  add('zWORLD', 'Dünyanın geri kalanı', 'Rest of the world', 'Ostatak svijeta', 'Restul lumii');
  add('dutyIn', 'vergiler dahil', 'duties included', 'pristojbe uključene', 'taxe incluse');
  add('dutyOut', 'vergiler kapıda', 'duties on delivery', 'pristojbe pri dostavi', 'taxe la livrare');
  add('errCountry', 'Bu ülkeye şu an gönderim yapamıyoruz. WhatsApp\'tan yazın, birlikte çözüm bulalım.', 'We cannot ship to this country at the moment. Write to us on WhatsApp and we will find a way.', 'Trenutačno ne možemo slati u ovu državu. Javite nam se na WhatsApp i pronaći ćemo rješenje.', 'Momentan nu putem livra în această țară. Scrieți-ne pe WhatsApp și găsim o soluție.');
  // indirim ve kupon
  add('discount', 'İndirim', 'Discount', 'Popust', 'Reducere');
  add('freeShip', 'Ücretsiz kargo', 'Free shipping', 'Besplatna dostava', 'Livrare gratuită');
  add('until', 'son gün', 'valid until', 'vrijedi do', 'valabil până la');
  add('couponH', 'İndirim kodu', 'Discount code', 'Kod za popust', 'Cod de reducere');
  add('couponApply', 'Uygula', 'Apply', 'Primijeni', 'Aplică');
  add('couponRemove', 'Kaldır', 'Remove', 'Ukloni', 'Elimină');
  add('couponOk', '{code} uygulandı', '{code} applied', '{code} primijenjen', '{code} aplicat');
  add('coupon_invalid', 'Bu kod geçerli değil.', 'This code is not valid.', 'Ovaj kod nije važeći.', 'Acest cod nu este valabil.');
  add('coupon_expired', 'Bu kodun süresi doldu.', 'This code has expired.', 'Ovaj kod je istekao.', 'Acest cod a expirat.');
  add('coupon_not_started', 'Bu kod henüz geçerli değil.', 'This code is not active yet.', 'Ovaj kod još nije aktivan.', 'Acest cod nu este încă activ.');
  add('coupon_used_up', 'Bu kodun kullanım hakkı doldu.', 'This code has been fully redeemed.', 'Ovaj kod je iskorišten.', 'Acest cod a fost folosit integral.');
  add('coupon_email', 'Bu kod başka bir e-posta adresine tanımlı.', 'This code belongs to a different email address.', 'Ovaj kod pripada drugoj adresi e-pošte.', 'Acest cod aparține altei adrese de e-mail.');
  add('coupon_need_email', 'Bu kod kişiye özel. Önce e-posta adresinizi yazın.', 'This is a personal code. Please enter your email address first.', 'Ovo je osobni kod. Najprije upišite adresu e-pošte.', 'Acesta este un cod personal. Introduceți mai întâi adresa de e-mail.');
  add('coupon_used', 'Bu kodu daha önce kullandınız.', 'You have already used this code.', 'Ovaj kod ste već iskoristili.', 'Ați folosit deja acest cod.');
  add('coupon_first', 'Bu kod yalnızca ilk siparişte geçerli.', 'This code is for first orders only.', 'Ovaj kod vrijedi samo za prvu narudžbu.', 'Acest cod este valabil doar pentru prima comandă.');
  add('coupon_min', 'Bu kod {min} ve üzeri siparişlerde geçerli.', 'This code applies to orders of {min} or more.', 'Ovaj kod vrijedi za narudžbe od {min} naviše.', 'Acest cod se aplică comenzilor de minimum {min}.');
  add('coupon_scope', 'Bu kod sepetinizdeki parçalarda geçerli değil (indirimli parçalar hariç tutulmuş olabilir).', 'This code does not apply to the pieces in your bag (sale pieces may be excluded).', 'Ovaj kod ne vrijedi za komade u košarici (sniženi komadi mogu biti isključeni).', 'Acest cod nu se aplică pieselor din coș (piesele reduse pot fi excluse).');
  add('rate_limited', 'Çok fazla deneme yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.', 'Too many attempts. Please try again in a few minutes.', 'Previše pokušaja. Pokušajte ponovno za nekoliko minuta.', 'Prea multe încercări. Încercați din nou peste câteva minute.');
  add('salePct', '%{pct} indirim', '{pct}% off', '{pct}% popusta', '{pct}% reducere');
  add('saleEnds', 'Kampanya {date} tarihinde biter', 'Offer ends {date}', 'Ponuda vrijedi do {date}', 'Oferta se încheie pe {date}');
  add('wasPrice', 'Önceki fiyat', 'Previous price', 'Prethodna cijena', 'Preț anterior');
  // beden tablosu ve öneri
  add('sizeChartH', 'Beden tablosu', 'Size guide', 'Tablica veličina', 'Ghid de mărimi');
  add('sizeChartP', 'Ölçüler santimetre ve kilogramdır. Kürk ve deri, kazak üzerine giyilecek şekilde kalıplanır.', 'Measurements are in centimetres and kilograms. Fur and leather are cut to be worn over knitwear.', 'Mjere su u centimetrima i kilogramima. Krzno i koža krojeni su za nošenje preko pletiva.', 'Măsurile sunt în centimetri și kilograme. Blana și pielea sunt croite pentru a fi purtate peste tricotaje.');
  add('sizeFind', 'Bedenimi bul', 'Find my size', 'Pronađi moju veličinu', 'Găsește-mi mărimea');
  add('sizeFindP', 'Boyunuzu ve kilonuzu yazın; göğüs ve bel ölçüsü öneriyi daha da kesinleştirir.', 'Enter your height and weight; bust and waist make the suggestion even more precise.', 'Upišite visinu i težinu; grudi i struk čine prijedlog još preciznijim.', 'Introduceți înălțimea și greutatea; bustul și talia fac recomandarea și mai precisă.');
  add('height', 'Boy (cm)', 'Height (cm)', 'Visina (cm)', 'Înălțime (cm)');
  add('weight', 'Kilo (kg)', 'Weight (kg)', 'Težina (kg)', 'Greutate (kg)');
  add('bust', 'Göğüs (cm)', 'Bust (cm)', 'Grudi (cm)', 'Bust (cm)');
  add('waist', 'Bel (cm)', 'Waist (cm)', 'Struk (cm)', 'Talie (cm)');
  add('hips', 'Kalça (cm)', 'Hips (cm)', 'Bokovi (cm)', 'Șold (cm)');
  add('optional', 'isteğe bağlı', 'optional', 'neobavezno', 'opțional');
  add('fitPref', 'Nasıl giymeyi seversiniz?', 'How do you like it to fit?', 'Kako volite da pristaje?', 'Cum vă place să vină?');
  add('fitSnug', 'Vücuda oturan', 'Close-fitting', 'Pripijeno', 'Pe corp');
  add('fitReg', 'Standart', 'Regular', 'Standardno', 'Standard');
  add('fitLoose', 'Rahat, kat üstüne', 'Relaxed, over layers', 'Opušteno, preko slojeva', 'Lejer, peste straturi');
  add('sizeRec', 'Size önerimiz: {size}', 'Our suggestion: {size}', 'Naš prijedlog: {size}', 'Recomandarea noastră: {size}');
  add('sizeRecPick', '{size} bedenini seç', 'Choose size {size}', 'Odaberi veličinu {size}', 'Alege mărimea {size}');
  add('sizeRecFor', 'Size önerilen', 'Suggested for you', 'Preporučeno za vas', 'Recomandată pentru dvs.');
  add('sizeWhyMatch', 'Ölçüleriniz bu bedenin aralığında.', 'Your measurements fall within this size.', 'Vaše mjere odgovaraju ovoj veličini.', 'Măsurile dvs. se încadrează în această mărime.');
  add('sizeWhyBetween', 'İki beden arasındasınız; {type} kat üstüne rahat giyilsin diye büyük olanı öneriyoruz.', 'You are between two sizes; we suggest the larger so the {type} sits comfortably over layers.', 'Između ste dvije veličine; predlažemo veću kako bi {type} udobno pristajao preko slojeva.', 'Sunteți între două mărimi; recomandăm mărimea mai mare ca {type} să vină comod peste straturi.');
  add('sizeWhyFit', 'Kalıp tercihinize göre bir beden kaydırdık.', 'We adjusted by one size for your fit preference.', 'Prilagodili smo za jednu veličinu prema vašem izboru kroja.', 'Am ajustat cu o mărime după preferința dvs.');
  add('sizeOut', '{size} bedeni şu an tükendi; aşağıdan gelince haber verebiliriz.', 'Size {size} is sold out right now; we can let you know when it is back.', 'Veličina {size} trenutno je rasprodana; možemo vas obavijestiti kad se vrati.', 'Mărimea {size} este epuizată acum; vă putem anunța când revine.');
  add('sizeNotHere', 'Bu parça {size} bedeninde üretilmiyor. Ölçüye özel dikim için WhatsApp\'tan yazın.', 'This piece is not made in size {size}. Write to us on WhatsApp for made-to-measure.', 'Ovaj komad ne izrađuje se u veličini {size}. Za izradu po mjeri javite nam se na WhatsApp.', 'Această piesă nu se produce în mărimea {size}. Pentru croială la comandă scrieți-ne pe WhatsApp.');
  add('sizeLocal', 'Ölçüleriniz yalnızca bu cihazda saklanır, bize gönderilmez.', 'Your measurements stay on this device and are never sent to us.', 'Vaše mjere ostaju na ovom uređaju i ne šalju nam se.', 'Măsurile rămân pe acest dispozitiv și nu ne sunt trimise.');
  add('sizeNeed', 'Lütfen boy ve kilonuzu yazın.', 'Please enter your height and weight.', 'Upišite visinu i težinu.', 'Introduceți înălțimea și greutatea.');
  add('measH', 'Nasıl ölçülür?', 'How to measure', 'Kako izmjeriti', 'Cum se măsoară');
  add('measBust', 'Göğüs: göğsün en dolgun yerinden, mezura yere paralel.', 'Bust: around the fullest part, tape parallel to the floor.', 'Grudi: oko najpunijeg dijela, metar paralelno s podom.', 'Bust: în jurul celei mai pline părți, metrul paralel cu podeaua.');
  add('measWaist', 'Bel: belin en ince yerinden, rahat nefesle.', 'Waist: around the narrowest part, breathing normally.', 'Struk: oko najužeg dijela, uz normalno disanje.', 'Talie: în jurul celei mai înguste părți, respirând normal.');
  add('measHips', 'Kalça: kalçanın en geniş yerinden.', 'Hips: around the widest part.', 'Bokovi: oko najšireg dijela.', 'Șold: în jurul celei mai late părți.');
  add('euSize', 'EU', 'EU', 'EU', 'EU');
  add('trSize', 'TR', 'TR', 'TR', 'TR');
  // gelince haber ver
  add('notifyH', 'Bu beden şu an tükendi', 'This size is sold out', 'Ova veličina je rasprodana', 'Această mărime este epuizată');
  add('notifyP', 'Stoğa geldiğinde size bir kez e-posta gönderelim.', 'We will email you once when it is back in stock.', 'Poslat ćemo vam jednu poruku kad se vrati na zalihu.', 'Vă trimitem un singur e-mail când revine în stoc.');
  add('notifyBtn', 'Gelince haber ver', 'Notify me', 'Obavijesti me', 'Anunțați-mă');
  add('notifyOk', 'Tamam. {size} bedeni gelince {email} adresine yazacağız.', 'Done. We will write to {email} when size {size} is back.', 'Gotovo. Javit ćemo se na {email} kad se veličina {size} vrati.', 'Gata. Vă scriem la {email} când revine mărimea {size}.');
  add('notifyBad', 'Lütfen geçerli bir e-posta adresi yazın.', 'Please enter a valid email address.', 'Upišite valjanu adresu e-pošte.', 'Introduceți o adresă de e-mail validă.');
  add('soldOutShort', 'tükendi', 'sold out', 'rasprodano', 'epuizat');
  add('inBag', 'Sepette', 'In your bag', 'U košarici', 'În coș');
  add('zoomHintT', 'Yakınlaştırmak için iki kez dokunun', 'Double-tap to zoom', 'Dvaput dodirnite za uvećanje', 'Atingeți de două ori pentru a mări');
  add('zoomHintC', 'Yakınlaştırmak için tıklayın', 'Click to zoom', 'Kliknite za uvećanje', 'Faceți clic pentru a mări');
  add('homeH1', 'Vizyon Pelle — İstanbul kürk mağazası', 'Vizyon Pelle — fur boutique in Istanbul', 'Vizyon Pelle — butik krzna u Istanbulu', 'Vizyon Pelle — magazin de blănuri din Istanbul');
  add('hoursH', 'Çalışma saatleri', 'Opening hours', 'Radno vrijeme', 'Program');
  add('hWk', 'Pzt–Cum', 'Mon–Fri', 'Pon–Pet', 'Lun–Vin');
  add('hWe', 'Cmt–Paz', 'Sat–Sun', 'Sub–Ned', 'Sâm–Dum');
  add('hClosed', 'Kapalı', 'Closed', 'Zatvoreno', 'Închis');
  add('toTop', 'Yukarı çık', 'Back to top', 'Na vrh', 'Sus');
  add('fTag', 'Kürk ve deri atölyesi · İstanbul', 'Fur & leather atelier · Istanbul', 'Atelje krzna i kože · Istanbul', 'Atelier de blană și piele · Istanbul');
  add('priceAsk', 'Fiyat için sorun', 'Price on request', 'Cijena na upit', 'Preț la cerere');
  add('inquire', 'WhatsApp\'tan bilgi alın', 'Ask on WhatsApp', 'Pitajte na WhatsAppu', 'Întrebați pe WhatsApp');
  add('inquireMsg', 'Merhaba, {name} hakkında bilgi almak istiyorum.', 'Hello, I would like to know more about {name}.', 'Pozdrav, zanima me više o: {name}.', 'Bună ziua, aș dori mai multe informații despre {name}.');
  add('seeBoutique', 'Butikte görün', 'See it in the boutique', 'Pogledajte u butiku', 'Vedeți-o în boutique');
  add('showNote', 'Parçalarımızı butiğimizde deneyebilir, beden ve fiyat için WhatsApp\'tan yazabilirsiniz.', 'You can try our pieces in the boutique; write to us on WhatsApp about sizes and prices.', 'Naše komade možete isprobati u butiku; za veličine i cijene pišite nam na WhatsApp.', 'Puteți proba piesele în boutique; pentru mărimi și prețuri scrieți-ne pe WhatsApp.');
  add('fRights', 'Tüm hakları saklıdır.', 'All rights reserved.', 'Sva prava pridržana.', 'Toate drepturile rezervate.');
  add('sizesAvail', 'Bedenler', 'Sizes', 'Veličine', 'Mărimi');
  add('shSee', 'Bu parçayı yakından görün', 'See this piece up close', 'Pogledajte ovaj komad izbliza', 'Vedeți piesa de aproape');
  add('shVideo', 'Görüntülü prova', 'Video fitting', 'Video proba', 'Probă video');
  add('shVideoMsg', 'Merhaba, {name} için görüntülü prova randevusu almak istiyorum.', 'Hello, I would like to book a video fitting for {name}.', 'Pozdrav, želim dogovoriti video probu za: {name}.', 'Bună ziua, aș dori o programare pentru o probă video: {name}.');
  add('showNoteP', 'Fiyat, beden ve teslim süresi için bize WhatsApp\'tan yazın; parçayı butiğimizde de deneyebilirsiniz.', 'Write to us on WhatsApp for price, size and lead time; you can also try the piece in our boutique.', 'Za cijenu, veličinu i rok pišite nam na WhatsApp; komad možete isprobati i u butiku.', 'Pentru preț, mărime și termen scrieți-ne pe WhatsApp; puteți proba piesa și în boutique.');
  add('annShow', 'Atölye sergisi · Parçalarımızı İstanbul butiğimizde ve görüntülü provada görün', 'Atelier exhibition · See our pieces in our Istanbul boutique or on a video fitting', 'Izložba atelijera · Pogledajte komade u butiku u Istanbulu ili na video probi', 'Expoziția atelierului · Vedeți piesele în boutique-ul din Istanbul sau la o probă video');
  add('shT1', 'İstanbul atölyesi', 'Istanbul atelier', 'Atelje u Istanbulu', 'Atelier în Istanbul');
  add('shP1', 'Her parça atölyemizde elde kesilip dikilir.', 'Every piece is hand cut and sewn in our atelier.', 'Svaki komad ručno se kroji i šije u našem atelijeru.', 'Fiecare piesă este croită și cusută manual în atelierul nostru.');
  add('shT2', 'Görüntülü prova', 'Video fitting', 'Video proba', 'Probă video');
  add('shP2', 'Dilediğiniz parçayı canlı görüntülü görüşmede görün.', 'See any piece live on a video call.', 'Pogledajte bilo koji komad uživo na video pozivu.', 'Vedeți orice piesă live, într-un apel video.');
  add('shT3', 'Ölçünüze özel', 'Made to measure', 'Po mjeri', 'Pe măsură');
  add('shP3', 'Beden ve kalıp size göre uyarlanır.', 'Size and fit are tailored to you.', 'Veličina i kroj prilagođavaju se vama.', 'Mărimea și croiul se adaptează după dvs.');
  add('shT4', 'Butikte randevu', 'Boutique appointment', 'Termin u butiku', 'Programare în boutique');
  add('shP4', 'Kapalıçarşı\'nın yanında, size ayrılmış zamanda.', 'Next to the Grand Bazaar, at a time reserved for you.', 'Pored Velikog bazara, u vremenu rezerviranom za vas.', 'Lângă Marele Bazar, la o oră rezervată pentru dvs.');
  add('ckH', 'Gizliliğinize saygı duyuyoruz', 'We respect your privacy', 'Poštujemo vašu privatnost', 'Respectăm confidențialitatea dvs.');
  add('ckP', 'Sitenin çalışması için gereken depolamaya ek olarak, izin verirseniz ziyaretleri anlamak için Google Analytics kullanırız. Reklam çerezi kullanmıyoruz.', 'Besides the storage the site needs to work, with your permission we use Google Analytics to understand visits. We use no advertising cookies.', 'Osim pohrane nužne za rad stranice, uz vaše dopuštenje koristimo Google Analytics za razumijevanje posjeta. Ne koristimo oglašivačke kolačiće.', 'Pe lângă stocarea necesară funcționării site-ului, cu permisiunea dvs. folosim Google Analytics pentru a înțelege vizitele. Nu folosim cookie-uri de publicitate.');
  add('ckNec', 'Zorunlu', 'Strictly necessary', 'Nužni', 'Strict necesare');
  add('ckNecP', 'Sepet, dil, para birimi ve görünüm tercihi. Kapatılamaz.', 'Bag, language, currency and display. Always on.', 'Košarica, jezik, valuta i prikaz. Uvijek uključeno.', 'Coș, limbă, monedă și afișare. Mereu active.');
  add('ckAna', 'Analiz', 'Analytics', 'Analitika', 'Analiză');
  add('ckAnaP', 'Google Analytics: hangi sayfaların ziyaret edildiğini anonim olarak ölçer.', 'Google Analytics: measures which pages are visited, in aggregate.', 'Google Analytics: zbirno mjeri koje se stranice posjećuju.', 'Google Analytics: măsoară agregat ce pagini sunt vizitate.');
  add('ckReject', 'Reddet', 'Reject', 'Odbij', 'Refuz');
  add('ckAccept', 'Kabul et', 'Accept', 'Prihvati', 'Accept');
  add('ckPrefs', 'Çerez tercihleri', 'Cookie preferences', 'Postavke kolačića', 'Preferințe cookie');
  add('ckSave', 'Seçimi kaydet', 'Save choice', 'Spremi odabir', 'Salvează alegerea');
  add('srCount', '{n} parça', '{n} pieces', '{n} kom.', '{n} piese');
  add('faqH', 'Sık sorulan sorular', 'Frequently asked questions', 'Česta pitanja', 'Întrebări frecvente');
  add('faqShort', 'SSS', 'FAQ', 'Pitanja', 'Întrebări');
  add('faqP', 'Aradığınız cevap burada yoksa WhatsApp’tan yazın; genellikle aynı gün dönüyoruz.', 'If your answer is not here, write to us on WhatsApp; we usually reply the same day.', 'Ako ovdje nema odgovora, pišite nam na WhatsApp; obično odgovaramo istog dana.', 'Dacă nu găsiți răspunsul aici, scrieți-ne pe WhatsApp; de obicei răspundem în aceeași zi.');
  add('faqAsk', 'WhatsApp’tan sorun', 'Ask on WhatsApp', 'Pitajte na WhatsAppu', 'Întrebați pe WhatsApp');
  add('notifyHAll', 'Bu parça şu an tükendi', 'This piece is currently sold out', 'Ovaj je komad trenutno rasprodan', 'Această piesă este momentan epuizată');
  add('notifyOkAll', 'Teşekkürler! Parça stoğa gelince {email} adresine yazacağız.', 'Thank you! We will write to {email} when the piece is back in stock.', 'Hvala! Pisat ćemo na {email} kad komad ponovno bude dostupan.', 'Mulțumim! Vă scriem la {email} când piesa revine în stoc.');
  add('a2s1t', 'Randevunuzu alın', 'Book your appointment', 'Dogovorite termin', 'Faceți o programare');
  add('a2s1p', 'WhatsApp’tan size uygun gün ve saati yazın.', 'Write to us on WhatsApp with a day and time that suit you.', 'Napišite nam na WhatsApp dan i vrijeme koji vam odgovaraju.', 'Scrieți-ne pe WhatsApp ziua și ora potrivite.');
  add('a2s2t', 'Butikte ya da görüntülü prova', 'In the boutique or on video', 'U butiku ili na videu', 'În boutique sau video');
  add('a2s2p', 'Parçaları İstanbul’da deneyin ya da canlı görüntülü görüşmede görün.', 'Try the pieces in Istanbul or see them live on a video call.', 'Isprobajte komade u Istanbulu ili ih pogledajte uživo na video pozivu.', 'Probați piesele la Istanbul sau vedeți-le live într-un apel video.');
  add('a2s3t', 'Ölçünüze göre hazırlansın', 'Made to your measure', 'Izrađeno po vašoj mjeri', 'Realizată pe măsura dvs.');
  add('a2s3p', 'Beden ve kalıbı birlikte belirleyelim, teslimatı biz planlayalım.', 'We settle size and fit together, and we plan the delivery.', 'Zajedno odredimo veličinu i kroj, a dostavu planiramo mi.', 'Stabilim împreună mărimea și croiul, iar noi planificăm livrarea.');
  add('customH', 'Ölçünüze özel dikilir', 'Made to your measurements', 'Šiva se po vašim mjerama', 'Croit pe măsurile dvs.');
  add('customShort', 'Ölçüye özel', 'Made to measure', 'Po mjeri', 'Pe măsură');
  add('leadDays', 'Yaklaşık {d} günde hazırlanır', 'Ready in about {d} days', 'Gotovo za otprilike {d} dana', 'Gata în aproximativ {d} zile');
  add('customP', 'Bu parça siparişinizden sonra atölyemizde sizin için kesilip dikilir. Ölçülerinizi ödeme sayfasında yazabilir ya da görüntülü prova randevusu isteyebilirsiniz.', 'This piece is cut and sewn for you in our atelier after you order. You can add your measurements at checkout or ask for a video fitting.', 'Ovaj se komad nakon narudžbe kroji i šiva za vas u našem atelijeru. Mjere možete upisati pri plaćanju ili zatražiti probu putem videa.', 'Această piesă este croită și cusută pentru dvs. în atelierul nostru după comandă. Vă puteți scrie măsurile la finalizarea comenzii sau puteți cere o probă video.');
  add('customAck', 'Ölçüme/isteğime göre özel üretilen ürünlerde cayma hakkının bulunmadığını kabul ediyorum (Mesafeli Sözleşmeler Yönetmeliği md. 15).', 'I understand that items made to my measurements or specifications cannot be returned under the right of withdrawal (EU Directive 2011/83, Art. 16(c)).', 'Razumijem da se za proizvode izrađene po mojim mjerama ili zahtjevima ne primjenjuje pravo na jednostrani raskid (Direktiva EU 2011/83, čl. 16.(c)).', 'Înțeleg că pentru produsele realizate după măsurile sau specificațiile mele nu se aplică dreptul de retragere (Directiva UE 2011/83, art. 16 lit. c).');
  add('measureH', 'Ölçüleriniz ve notunuz', 'Your measurements and notes', 'Vaše mjere i napomene', 'Măsurile și notele dvs.');
  add('measurePh', 'Boy, göğüs, bel, kalça, kol boyu (cm) — ya da “görüntülü prova istiyorum”', 'Height, chest, waist, hips, sleeve (cm) — or “I would like a video fitting”', 'Visina, prsa, struk, bokovi, rukav (cm) — ili „želim probu putem videa”', 'Înălțime, bust, talie, șolduri, mânecă (cm) — sau „aș dori o probă video”');
  add('customNeed', 'Ölçüye özel parça için onay kutusunu işaretleyin.', 'Please tick the box for the made-to-measure piece.', 'Označite okvir za komad po mjeri.', 'Bifați căsuța pentru piesa pe măsură.');
  add('apptLive', 'Canlı görüntülü prova', 'Live video fitting', 'Proba uživo putem videa', 'Probă live prin video');
  add('salonAll', 'Salonun tümü', 'The whole salon', 'Cijeli salon', 'Tot salonul');
  add('langSwipe', 'Kaydırarak dil seçin', 'Swipe to choose a language', 'Povucite za odabir jezika', 'Glisați pentru a alege limba');
  add('undo', 'Geri al', 'Undo', 'Poništi', 'Anulează');
  add('removedX', '{x} sepetten çıkarıldı.', '{x} was removed from your bag.', '{x} uklonjen je iz košarice.', '{x} a fost scos din coș.');
  add('bagSuggest', 'Size önerilerimiz', 'You may like', 'Možda će vam se svidjeti', 'V-ar putea plăcea');
  add('srPh', 'Vizon manto, tilki, deri ceket…', 'Mink coat, fox, leather jacket…', 'Bunda od nerca, lisica, kožna jakna…', 'Palton de nurcă, vulpe, jachetă de piele…');
  add('srPopular', 'Sık arananlar', 'Popular searches', 'Često traženo', 'Căutări populare');
  add('srRecent', 'Son aramalarınız', 'Your recent searches', 'Vaša nedavna pretraživanja', 'Căutările dvs. recente');
  add('srClear', 'Temizle', 'Clear', 'Očisti', 'Șterge');
  add('srPieces', 'Parçalar', 'Pieces', 'Komadi', 'Piese');
  add('srAll', 'Tüm sonuçları gör ({n})', 'See all results ({n})', 'Prikaži sve rezultate ({n})', 'Vezi toate rezultatele ({n})');
  add('srNone', '“{q}” için sonuç bulamadık', 'No results for “{q}”', 'Nema rezultata za „{q}”', 'Niciun rezultat pentru „{q}”');
  add('srNoneP', 'Farklı bir kelime deneyin ya da WhatsApp\'tan bize sorun; atölyede olmayan parçayı da sizin için hazırlayabiliriz.', 'Try another word or ask us on WhatsApp; we can also make a piece that is not in the atelier.', 'Pokušajte drugu riječ ili nas pitajte na WhatsAppu; možemo izraditi i komad kojeg nema u atelijeru.', 'Încercați alt cuvânt sau întrebați-ne pe WhatsApp; putem realiza și o piesă care nu este în atelier.');
  add('srDym', 'Bunu mu demek istediniz:', 'Did you mean:', 'Jeste li mislili:', 'Ați vrut să spuneți:');
  add('addedH', 'Sepete eklendi', 'Added to your bag', 'Dodano u košaricu', 'Adăugat în coș');
  add('goBag', 'Sepete git', 'View bag', 'Pogledaj košaricu', 'Vezi coșul');
  add('keepShop', 'Alışverişe devam', 'Keep shopping', 'Nastavi kupovati', 'Continuă cumpărăturile');
  add('nextHero', 'Sonraki: {name}', 'Next: {name}', 'Sljedeće: {name}', 'Următorul: {name}');
  add('prevHero', 'Önceki: {name}', 'Previous: {name}', 'Prethodno: {name}', 'Anteriorul: {name}');

  // para birimi: USD
  window.VP_LANGS.en.cur = 'EUR';

  // yasal metinler: dünya geneli kargo, USD, kupon ve stok bildirimi
  const LG = window.VP_LEGAL;
  const S0 = { tr: ['Gönderim yaptığımız yerler', 'Türkiye\'den dünyanın hemen her ülkesine gönderim yapıyoruz; gönderilebilen ülkeler ödeme sayfasında listelenir. Her paket sigortalıdır ve imza karşılığı teslim edilir.'], en: ['Where we ship', 'We ship from Türkiye to almost every country in the world; the countries we can deliver to are listed at checkout. Every parcel is insured and needs a signature on delivery.'], hr: ['Kamo dostavljamo', 'Iz Turske dostavljamo u gotovo sve zemlje svijeta; države u koje možemo dostaviti navedene su pri plaćanju. Svaki paket je osiguran i pri dostavi traži potpis.'], ro: ['Unde livrăm', 'Livrăm din Turcia în aproape toate țările lumii; țările în care putem livra sunt afișate la finalizarea comenzii. Fiecare colet este asigurat și se predă pe bază de semnătură.'] };
  const S1 = { tr: ['Kargo ücreti', '{shiptable}'], en: ['Shipping rates', '{shiptable}'], hr: ['Cijene dostave', '{shiptable}'], ro: ['Tarife de livrare', '{shiptable}'] };
  const S2 = { tr: ['Gümrük ve vergiler', 'Türkiye ve Avrupa Birliği teslimatlarında tüm vergiler fiyata dahildir; kapıda ödeme yapmazsınız. Diğer ülkelerde gümrük vergisi ve ithalat vergileri fiyata dahil değildir, ülkenizin kurallarına göre kurye tarafından teslimatta tahsil edilir. Bazı ülkeler kürk ürünlerinin ithalatını veya satışını kısıtlar; sipariş vermeden önce kendi ülkenizin kurallarını kontrol etmenizi rica ederiz.'], en: ['Customs and taxes', 'For deliveries to Türkiye and the European Union all taxes are included in the price and nothing is due on delivery. In other countries, customs duties and import taxes are not included; the courier collects them on delivery according to your country\'s rules. Some countries restrict the import or sale of fur; please check your local rules before ordering.'], hr: ['Carina i porezi', 'Za isporuke u Tursku i Europsku uniju svi porezi uključeni su u cijenu i pri dostavi ništa ne plaćate. U drugim zemljama carina i uvozni porezi nisu uključeni; kurir ih naplaćuje pri dostavi prema propisima vaše zemlje. Neke zemlje ograničavaju uvoz ili prodaju krzna; prije narudžbe provjerite lokalne propise.'], ro: ['Vamă și taxe', 'Pentru livrările în Turcia și Uniunea Europeană toate taxele sunt incluse în preț și nu plătiți nimic la livrare. În alte țări, taxele vamale și de import nu sunt incluse; curierul le încasează la livrare conform regulilor țării dumneavoastră. Unele țări restricționează importul sau vânzarea blănurilor; vă rugăm să verificați regulile locale înainte de a comanda.'] };
  for (const l of ['tr', 'en', 'hr', 'ro']) { const a = LG.shipping[l]; if (!a) continue; a[0] = S0[l]; a.splice(1, 0, S1[l]); a[3] = S2[l]; }
  const T2 = { tr: 'Fiyatlar Türk lirası, euro, Romen leyi veya ABD doları olarak gösterilir. Türkiye ve AB teslimatlarında tüm vergiler dahildir; diğer ülkelerde gümrük ve ithalat vergileri teslimatta ödenir. Kargo ücreti ülkenize göre ödeme sayfasında, siparişten önce gösterilir. İndirim kodları ve kampanyalar kendi koşullarıyla geçerlidir ve birleştirilmez. Ödeme, lisanslı bir ödeme kuruluşu üzerinden 3D Secure ile kartla yapılır.', en: 'Prices are shown in Turkish lira, euro, Romanian leu or US dollars. For Türkiye and the EU all taxes are included; elsewhere customs duties and import taxes are paid on delivery. The shipping cost for your country is shown at checkout before you order. Discount codes and promotions apply under their own conditions and cannot be combined. Payment is made by card with 3D Secure through a licensed payment institution.', hr: 'Cijene su prikazane u turskim lirama, eurima, rumunjskim lejima ili američkim dolarima. Za Tursku i EU svi porezi su uključeni; drugdje se carina i uvozni porezi plaćaju pri dostavi. Trošak dostave za vašu zemlju prikazuje se pri plaćanju prije narudžbe. Kodovi za popust i promocije vrijede pod vlastitim uvjetima i ne mogu se kombinirati. Plaća se karticom uz 3D Secure putem licencirane platne institucije.', ro: 'Prețurile sunt afișate în lire turcești, euro, lei sau dolari americani. Pentru Turcia și UE toate taxele sunt incluse; în alte țări taxele vamale și de import se plătesc la livrare. Costul livrării pentru țara dumneavoastră este afișat la finalizarea comenzii, înainte de plasare. Codurile de reducere și promoțiile se aplică în condițiile proprii și nu se cumulează. Plata se face cu cardul, cu 3D Secure, printr-o instituție de plată autorizată.' };
  for (const l of ['tr', 'en', 'hr', 'ro']) { const a = LG.terms[l]; if (a && a[2]) a[2] = [a[2][0], T2[l]]; }
  const P = { tr: ['Stok bildirimi ve kuponlar', '"Gelince haber ver" talebinde yalnızca e-posta adresinizi, istediğiniz ürünü ve bedeni saklarız; bildirimi bir kez gönderir, 30 gün sonra sileriz. Size özel kupon tanımlandığında kupon kodu e-posta adresinize bağlanır. Beden önerisi için yazdığınız ölçüler yalnızca kendi cihazınızda kalır.'], en: ['Stock alerts and coupons', 'For a "Notify me" request we store only your email address, the piece and the size; we send the notice once and delete it 30 days later. Personal coupons are linked to your email address. Measurements you enter for a size suggestion stay on your own device.'], hr: ['Obavijesti o zalihi i kuponi', 'Za zahtjev „Obavijesti me” čuvamo samo vašu adresu e-pošte, komad i veličinu; obavijest šaljemo jednom i brišemo je nakon 30 dana. Osobni kuponi vezani su uz vašu adresu e-pošte. Mjere koje upišete za prijedlog veličine ostaju na vašem uređaju.'], ro: ['Alerte de stoc și cupoane', 'Pentru o cerere „Anunțați-mă” păstrăm doar adresa de e-mail, piesa și mărimea; trimitem notificarea o singură dată și o ștergem după 30 de zile. Cupoanele personale sunt legate de adresa de e-mail. Măsurile introduse pentru recomandarea mărimii rămân pe dispozitivul dumneavoastră.'] };
  for (const l of ['tr', 'en', 'hr', 'ro']) { const a = LG.privacy[l]; if (a) a.splice(a.length - 1, 0, P[l]); }
})();

/* v18: "Vizon Salonu" artık tüm kürkleri kapsar: Kürk Salonu (adres aynı: /salon/mink) */
(() => {
  const S = window.VP_SALONS.mink;
  S.tr = ['Kürk Salonu', 'Tilki, vizon ve samur; tam post ceketler ve mantolar.'];
  S.en = ['Fur Salon', 'Fox, mink and sable: full-pelt jackets and coats.'];
  S.hr = ['Salon krzna', 'Lisica, nerc i samur: jakne i bunde od cijelih krzna.'];
  S.ro = ['Salonul de blănuri', 'Vulpe, nurcă și samur: jachete și paltoane din blană integrală.'];
})();

/* v20 */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('taleSkip', 'Hikâyeyi atla', 'Skip the story', 'Preskoči priču', 'Săriți povestea');
  add('mapZoom', 'Haritayı büyüt', 'Enlarge map', 'Povećaj kartu', 'Mărește harta');
})();

/* v27 renk seçenekleri */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('colorL', 'Renk', 'Colour', 'Boja', 'Culoare');
  add('nColors', '{n} renk', '{n} colours', '{n} boje', '{n} culori');
})();

/* v29 hızlı satın alma */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('buyNow', 'Satın al', 'Buy now', 'Kupi', 'Cumpără');
  add('inspect', 'Ürünü incele', 'View the piece', 'Pogledaj komad', 'Vezi piesa');
  add('fullDetails', 'Tüm ayrıntılar', 'Full details', 'Svi detalji', 'Toate detaliile');
  add('giftWrap', 'Hediye paketi', 'Gift wrapping', 'Poklon-pakiranje', 'Ambalaj cadou');
  add('giftWrapL', 'Hediye paketi olsun (ücretsiz)', 'Gift wrap it (complimentary)', 'Zapakiraj kao poklon (besplatno)', 'Ambalaj cadou (gratuit)');
  add('giftNote', 'Kart notu (isteğe bağlı)', 'Card message (optional)', 'Poruka na čestitki (neobavezno)', 'Mesaj pe felicitare (opțional)');
  add('giftNoteP', 'Atölyemizde el yazısıyla karta yazılır', 'Handwritten on a card in our atelier', 'Rukom ispisano na čestitki u našem atelijeru', 'Scris de mână pe o felicitare în atelierul nostru');
  add('giftHint', 'Ücretsiz hediye paketi ve el yazısı kart', 'Complimentary gift wrapping and a handwritten card', 'Besplatno poklon-pakiranje i rukom pisana čestitka', 'Ambalaj cadou gratuit și felicitare scrisă de mână');
  add('occLeft', 'Bitişe {t}', 'Ends in {t}', 'Završava za {t}', 'Se încheie în {t}');
  add('dShort', 'g', 'd', 'd', 'z');
  add('nfHint', 'Dokunun, altın tozu savrulsun', 'Touch to scatter the gold dust', 'Dodirnite i raspršite zlatnu prašinu', 'Atingeți pentru a risipi praful de aur');
  add('occName_xmas', 'Yılbaşı', 'Holidays', 'Blagdani', 'Sărbători');
  add('occName_valentine', 'Sevgililer Günü', 'Valentine\'s Day', 'Valentinovo', 'Ziua Îndrăgostiților');
  add('occName_mother', 'Anneler Günü', 'Mother\'s Day', 'Majčin dan', 'Ziua Mamei');
  add('occName_bf', 'Efsane Cuma', 'Black Friday', 'Black Friday', 'Black Friday');
  add('occStrip_xmas', 'Yılbaşı hediye seçkisi', 'The holiday gift edit', 'Blagdanski pokloni', 'Cadouri de sărbători');
  add('occStrip_valentine', 'Sevgiliye hediye', 'Gifts for your love', 'Pokloni za voljenu osobu', 'Cadouri pentru persoana iubită');
  add('occStrip_mother', 'Anneye hediye', 'Gifts for Mother', 'Pokloni za majku', 'Cadouri pentru mama');
  add('occStrip_bf', 'Efsane Cuma fırsatları', 'Black Friday picks', 'Black Friday ponude', 'Oferte Black Friday');
  add('occStripP', 'Atölyemizin bu güne özel seçtiği parçalar', 'Pieces our atelier chose for the occasion', 'Komadi koje je naš atelijer odabrao za ovu priliku', 'Piese alese de atelierul nostru pentru această ocazie');
  add('occRib', 'Hediye önerisi', 'Gift idea', 'Ideja za poklon', 'Idee de cadou');
  add('occRib_bf', 'Efsane fiyat', 'Black Friday', 'Black Friday', 'Black Friday');
  add('occHello_xmas', 'Mutlu yıllar', 'Happy holidays', 'Sretni blagdani', 'Sărbători fericite');
  add('occHello_valentine', 'Sevgiyle', 'With love', 'S ljubavlju', 'Cu drag');
  add('occHello_mother', 'Anneler Günü kutlu olsun', 'Happy Mother\'s Day', 'Sretan Majčin dan', 'Ziua Mamei fericită');
  add('occHello_bf', 'Efsane Cuma başladı', 'Black Friday is here', 'Black Friday je tu', 'Black Friday a început');
  add('hShort', 'sa', 'h', 'h', 'h');
  add('mShort', 'dk', 'm', 'min', 'min');
})();

/* Sık sorulan sorular (SSS): 4 dil. shop: true olanlar yalnızca e-ticaret modunda gösterilir. {days} = kargo süresi */
window.VP_FAQ = {"tr": [{"k": "made", "shop": false, "q": "Parçalarınız nerede üretiliyor?", "a": "Tüm parçalar İstanbul’daki atölyemizde kesilir ve dikilir. Kürk ve deri seçiminden astara kadar her aşama ustalarımızın elinden geçer."}, {"k": "custom", "shop": false, "q": "Ölçüme özel dikim yapıyor musunuz? Ne kadar sürer?", "a": "Evet. Ürün sayfasında “Ölçünüze özel dikilir” yazan parçaları ölçülerinize göre hazırlıyoruz; üretim genellikle üç ila beş hafta sürer. Ölçülerinizi siparişte yazabilir ya da WhatsApp’tan bizimle birlikte alabilirsiniz."}, {"k": "size", "shop": false, "q": "Bedenimi nasıl bulurum?", "a": "Ürün sayfasındaki “Beden tablosu · Bedenimi bul” aracına boyunuzu, kilonuzu ve isterseniz göğüs ve bel ölçünüzü yazın; size en uygun bedeni önerir. Mantolar kat üstüne giyildiği için iki beden arasında kalırsanız büyüğünü öneririz. Emin olamazsanız WhatsApp’tan yazın."}, {"k": "see", "shop": false, "q": "Parçayı satın almadan önce görebilir miyim?", "a": "Elbette. Kapalıçarşı’nın yanındaki butiğimize randevuyla gelebilir ya da WhatsApp üzerinden görüntülü prova isteyebilirsiniz; parçayı canlı olarak, ışıkta ve üzerinde gösteririz."}, {"k": "ship", "shop": false, "q": "Nereye gönderiyorsunuz, teslimat ne kadar sürer?", "a": "Türkiye’den dünyanın hemen her ülkesine gönderiyoruz. Stoktaki parçalar {days} iş günü içinde atölyemizden çıkar. Her paket sigortalıdır, takip edilir ve imza karşılığı teslim edilir."}, {"k": "duty", "shop": false, "q": "Gümrük vergisi ya da KDV öder miyim?", "a": "Türkiye ve Avrupa Birliği teslimatlarında tüm vergiler fiyata dahildir; kapıda ödeme yapmazsınız. Diğer ülkelerde gümrük ve ithalat vergileri ülkenizin kurallarına göre teslimatta kuryeye ödenir."}, {"k": "fur", "shop": false, "q": "Kürk ülkeme girebilir mi?", "a": "Bazı ülkeler kürk ürünlerinin ithalatını ya da satışını kısıtlar. Sipariş vermeden önce ülkenizin kurallarını kontrol etmenizi öneririz; emin olamazsanız bize yazın, birlikte bakalım."}, {"k": "ret", "shop": true, "q": "İade edebilir miyim?", "a": "Stoktaki parçalarda teslim aldığınız günden itibaren 14 gün içinde gerekçe göstermeden cayabilirsiniz; her sayfanın altındaki “Sözleşmeden buradan cayın” bağlantısını kullanmanız yeterli. Ölçünüze göre özel olarak dikilen parçalar, kanun gereği cayma hakkının dışındadır; bu nedenle siparişten önce sizden onay alırız."}, {"k": "pay", "shop": true, "q": "Ödeme güvenli mi?", "a": "Ödemeyi lisanslı bir ödeme kuruluşunun güvenli sayfasında yaparsınız. Kart bilgileriniz bize hiçbir zaman ulaşmaz ve saklanmaz."}, {"k": "care", "shop": false, "q": "Kürkümü nasıl saklamalıyım?", "a": "Geniş omuzlu bir askıda, plastik değil kumaş bir kılıf içinde, havalanabileceği serin bir yerde saklayın. Isıdan, doğrudan güneşten ve parfümden uzak tutun; ıslanırsa sallayıp kendi hâlinde kurumaya bırakın, asla ısıtıcıya yaklaştırmayın. Yılda bir profesyonel bakım ömrünü uzatır."}, {"k": "remodel", "shop": false, "q": "Eski kürkümü yeniletebilir miyim?", "a": "Evet. Tadilat ve yeniden model hizmetimizle eski kürkünüzü bugünün kesimine uyarlıyoruz. Fotoğraflarını WhatsApp’tan gönderin ya da butiğe getirin; ne yapılabileceğini birlikte konuşalım."}], "en": [{"k": "made", "shop": false, "q": "Where are your pieces made?", "a": "Every piece is cut and sewn in our atelier in Istanbul. From choosing the fur and leather to the lining, each step passes through our craftsmen’s hands."}, {"k": "custom", "shop": false, "q": "Do you make pieces to measure? How long does it take?", "a": "Yes. Pieces marked “Made to your measurements” are tailored to you; making them usually takes three to five weeks. You can add your measurements to the order or take them together with us on WhatsApp."}, {"k": "size", "shop": false, "q": "How do I find my size?", "a": "Enter your height, weight and, if you like, bust and waist in the “Size chart · Find my size” tool on the product page; it suggests the best size. Coats are worn over layers, so if you are between two sizes we suggest the larger. If unsure, write to us on WhatsApp."}, {"k": "see", "shop": false, "q": "Can I see a piece before buying?", "a": "Of course. Visit our boutique next to the Grand Bazaar by appointment, or ask for a video fitting on WhatsApp; we show you the piece live, in the light and worn."}, {"k": "ship", "shop": false, "q": "Where do you ship and how long does delivery take?", "a": "We ship from Türkiye to almost every country. Pieces in stock leave our atelier within {days} business days. Every parcel is insured, tracked and handed over against a signature."}, {"k": "duty", "shop": false, "q": "Will I pay customs duty or VAT?", "a": "For deliveries to Türkiye and the European Union all taxes are included; you pay nothing at the door. In other countries customs and import taxes are paid to the courier on delivery under your country’s rules."}, {"k": "fur", "shop": false, "q": "Can fur be imported into my country?", "a": "Some countries restrict the import or sale of fur. We recommend checking your country’s rules before ordering; if you are unsure, write to us and we will look into it together."}, {"k": "ret", "shop": true, "q": "Can I return a piece?", "a": "For pieces in stock you may withdraw within 14 days of delivery without giving a reason; just use “Withdraw from contract here” at the bottom of every page. Pieces made to your measurements are excluded from the right of withdrawal by law, so we ask you to confirm this before ordering."}, {"k": "pay", "shop": true, "q": "Is payment secure?", "a": "You pay on the secure page of a licensed payment provider. Your card details never reach us and are never stored."}, {"k": "care", "shop": false, "q": "How should I store my fur?", "a": "On a broad-shouldered hanger, in a fabric (not plastic) cover, somewhere cool where it can breathe. Keep it away from heat, direct sun and perfume; if it gets wet, shake it and let it dry naturally, never near a heater. A professional clean once a year extends its life."}, {"k": "remodel", "shop": false, "q": "Can you restyle my old fur?", "a": "Yes. With our alteration and remodelling service we adapt your old fur to today’s cut. Send photos on WhatsApp or bring it to the boutique and we will discuss what can be done."}], "hr": [{"k": "made", "shop": false, "q": "Gdje se izrađuju vaši komadi?", "a": "Svaki komad kroji se i šije u našem atelijeru u Istanbulu. Od odabira krzna i kože do podstave, svaki korak prolazi kroz ruke naših majstora."}, {"k": "custom", "shop": false, "q": "Izrađujete li po mjeri? Koliko traje?", "a": "Da. Komade označene „Šiva se po vašim mjerama” izrađujemo prema vama; izrada obično traje tri do pet tjedana. Mjere možete navesti u narudžbi ili ih s nama uzeti preko WhatsAppa."}, {"k": "size", "shop": false, "q": "Kako pronaći svoju veličinu?", "a": "U alat „Tablica veličina · Pronađi veličinu” na stranici proizvoda upišite visinu, težinu i po želji opseg grudi i struka; predložit će najbolju veličinu. Kaputi se nose preko slojeva pa između dvije veličine preporučujemo veću. Ako niste sigurni, pišite nam na WhatsApp."}, {"k": "see", "shop": false, "q": "Mogu li vidjeti komad prije kupnje?", "a": "Naravno. Posjetite naš butik pored Velikog bazara uz dogovor ili zatražite video probu na WhatsAppu; komad vam pokazujemo uživo, na svjetlu i nošen."}, {"k": "ship", "shop": false, "q": "Kamo dostavljate i koliko traje dostava?", "a": "Iz Turske šaljemo u gotovo sve zemlje. Komadi na zalihi napuštaju atelje u roku od {days} radnih dana. Svaki paket je osiguran, praćen i predaje se uz potpis."}, {"k": "duty", "shop": false, "q": "Hoću li platiti carinu ili PDV?", "a": "Za dostave u Tursku i Europsku uniju svi su porezi uključeni; na vratima ne plaćate ništa. U ostalim zemljama carina i uvozni porezi plaćaju se kuriru pri dostavi prema pravilima vaše zemlje."}, {"k": "fur", "shop": false, "q": "Smije li se krzno uvesti u moju zemlju?", "a": "Neke zemlje ograničavaju uvoz ili prodaju krzna. Preporučujemo da prije narudžbe provjerite pravila svoje zemlje; ako niste sigurni, pišite nam pa ćemo zajedno provjeriti."}, {"k": "ret", "shop": true, "q": "Mogu li vratiti komad?", "a": "Za komade na zalihi možete odustati u roku od 14 dana od dostave bez navođenja razloga; koristite „Odustanite od ugovora ovdje” na dnu svake stranice. Komadi izrađeni po vašim mjerama zakonski su izuzeti od prava na odustanak pa to potvrđujete prije narudžbe."}, {"k": "pay", "shop": true, "q": "Je li plaćanje sigurno?", "a": "Plaćate na sigurnoj stranici licenciranog pružatelja plaćanja. Podaci o vašoj kartici nikad ne dolaze do nas i ne pohranjuju se."}, {"k": "care", "shop": false, "q": "Kako čuvati krzno?", "a": "Na vješalici sa širokim ramenima, u platnenoj (ne plastičnoj) navlaci, na hladnom mjestu gdje može disati. Držite ga dalje od topline, izravnog sunca i parfema; ako se smoči, protresite ga i pustite da se prirodno osuši, nikad uz grijalicu. Profesionalno čišćenje jednom godišnje produljuje mu vijek."}, {"k": "remodel", "shop": false, "q": "Možete li preurediti moje staro krzno?", "a": "Da. Uslugom prepravke i novog modela staro krzno prilagođavamo današnjem kroju. Pošaljite fotografije na WhatsApp ili ga donesite u butik pa ćemo razgovarati što je moguće."}], "ro": [{"k": "made", "shop": false, "q": "Unde sunt realizate piesele?", "a": "Fiecare piesă este croită și cusută în atelierul nostru din Istanbul. De la alegerea blănii și a pielii până la căptușeală, fiecare etapă trece prin mâinile meșterilor noștri."}, {"k": "custom", "shop": false, "q": "Realizați piese pe măsură? Cât durează?", "a": "Da. Piesele marcate „Croit pe măsurile dvs.” sunt realizate pentru dvs.; de obicei durează trei până la cinci săptămâni. Puteți adăuga măsurile în comandă sau le putem lua împreună pe WhatsApp."}, {"k": "size", "shop": false, "q": "Cum îmi găsesc mărimea?", "a": "Introduceți înălțimea, greutatea și, opțional, bustul și talia în instrumentul „Tabel de mărimi · Găsește-mi mărimea” de pe pagina produsului; vă recomandă mărimea potrivită. Paltoanele se poartă peste straturi, deci între două mărimi o recomandăm pe cea mai mare. Dacă nu sunteți sigură, scrieți-ne pe WhatsApp."}, {"k": "see", "shop": false, "q": "Pot vedea piesa înainte de cumpărare?", "a": "Desigur. Vizitați boutique-ul de lângă Marele Bazar cu programare sau cereți o probă video pe WhatsApp; vă arătăm piesa live, în lumină și purtată."}, {"k": "ship", "shop": false, "q": "Unde livrați și cât durează livrarea?", "a": "Livrăm din Turcia în aproape orice țară. Piesele din stoc pleacă din atelier în {days} zile lucrătoare. Fiecare colet este asigurat, urmărit și predat pe bază de semnătură."}, {"k": "duty", "shop": false, "q": "Voi plăti taxe vamale sau TVA?", "a": "Pentru livrările în Turcia și Uniunea Europeană toate taxele sunt incluse; nu plătiți nimic la ușă. În alte țări, taxele vamale și de import se plătesc curierului la livrare, conform regulilor țării dvs."}, {"k": "fur", "shop": false, "q": "Poate fi importată blana în țara mea?", "a": "Unele țări restricționează importul sau vânzarea blănurilor. Vă recomandăm să verificați regulile țării dvs. înainte de comandă; dacă nu sunteți sigură, scrieți-ne și verificăm împreună."}, {"k": "ret", "shop": true, "q": "Pot returna o piesă?", "a": "Pentru piesele din stoc vă puteți retrage în 14 zile de la livrare, fără motiv; folosiți „Retrageți-vă din contract aici” din partea de jos a fiecărei pagini. Piesele croite pe măsura dvs. sunt exceptate prin lege de la dreptul de retragere, de aceea confirmați acest lucru înainte de comandă."}, {"k": "pay", "shop": true, "q": "Este plata sigură?", "a": "Plătiți pe pagina securizată a unui procesator de plăți autorizat. Datele cardului nu ajung niciodată la noi și nu sunt stocate."}, {"k": "care", "shop": false, "q": "Cum îmi păstrez blana?", "a": "Pe un umeraș lat, într-o husă textilă (nu de plastic), într-un loc răcoros unde poate respira. Feriți-o de căldură, soare direct și parfum; dacă se udă, scuturați-o și lăsați-o să se usuce natural, niciodată lângă calorifer. O curățare profesională anuală îi prelungește viața."}, {"k": "remodel", "shop": false, "q": "Puteți remodela blana mea veche?", "a": "Da. Prin serviciul de ajustare și remodelare adaptăm blana veche la croiul de azi. Trimiteți fotografii pe WhatsApp sau aduceți-o în boutique și discutăm ce se poate face."}]};

/* Favoriler ve müşteri hesabı (4 dil) + gizlilik metnine hesap bölümü */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('accGoogle', 'Google ile devam et', 'Continue with Google', 'Nastavi s Googleom', 'Continuați cu Google');
  add('accApple', 'Apple ile devam et', 'Continue with Apple', 'Nastavi s Appleom', 'Continuați cu Apple');
  add('accPhone', 'Telefon numarasıyla devam et', 'Continue with phone number', 'Nastavi s brojem telefona', 'Continuați cu numărul de telefon');
  add('accOrEmail', 'ya da e-postayla', 'or with e-mail', 'ili e-poštom', 'sau cu e-mail');
  add('accPhoneH', 'Telefonla giriş', 'Sign in with phone', 'Prijava telefonom', 'Autentificare cu telefonul');
  add('accPhoneP', 'Numaranıza tek kullanımlık bir kod gönderelim. Şifre gerekmez.', 'We will text you a one-time code. No password needed.', 'Poslat ćemo vam jednokratni kod. Lozinka nije potrebna.', 'Vă trimitem un cod unic prin SMS. Fără parolă.');
  add('accPhoneL', 'Telefon numarası', 'Phone number', 'Broj telefona', 'Număr de telefon');
  add('accSendCode', 'Kod gönder', 'Send code', 'Pošalji kod', 'Trimite codul');
  add('accCodeP', '{phone} numarasına gönderilen 6 haneli kodu girin.', 'Enter the 6-digit code sent to {phone}.', 'Unesite 6-znamenkasti kod poslan na {phone}.', 'Introduceți codul de 6 cifre trimis la {phone}.');
  add('accCodeL', 'Doğrulama kodu', 'Verification code', 'Kod za potvrdu', 'Cod de verificare');
  add('accVerify', 'Doğrula ve devam et', 'Verify and continue', 'Potvrdi i nastavi', 'Verificați și continuați');
  add('accPhoneChange', 'Numarayı değiştir', 'Change number', 'Promijeni broj', 'Schimbați numărul');
  add('accSocialErr', 'Giriş tamamlanamadı. Lütfen tekrar deneyin.', 'Sign-in could not be completed. Please try again.', 'Prijava nije dovršena. Pokušajte ponovno.', 'Autentificarea nu a reușit. Încercați din nou.');
  add('accPwSet', 'Şifre belirleyin', 'Set a password', 'Postavite lozinku', 'Setați o parolă');
  add('accPwSetP', 'Hesabınız Google, Apple ya da telefonla açıldı. İsterseniz e-postayla da girebilmek için bir şifre belirleyin.', 'Your account was created with Google, Apple or phone. Set a password if you also want to sign in with e-mail.', 'Račun je otvoren putem Googlea, Applea ili telefona. Postavite lozinku za prijavu e-poštom.', 'Contul a fost creat cu Google, Apple sau telefonul. Setați o parolă pentru autentificarea cu e-mail.');
  add('e_invalid_phone', 'Telefon numarasını ülke koduyla birlikte yazın.', 'Enter the phone number with its country code.', 'Unesite broj s pozivnim brojem države.', 'Introduceți numărul cu prefixul țării.');
  add('e_bad_code', 'Kod hatalı. Lütfen tekrar deneyin.', 'The code is incorrect. Please try again.', 'Kod nije ispravan.', 'Codul este greșit.');
  add('e_code_expired', 'Kodun süresi doldu. Yeni kod isteyin.', 'The code has expired. Request a new one.', 'Kod je istekao. Zatražite novi.', 'Codul a expirat. Cereți unul nou.');
  add('e_sms_failed', 'SMS şu an gönderilemedi. Biraz sonra tekrar deneyin.', 'The SMS could not be sent right now. Please try again shortly.', 'SMS trenutno nije moguće poslati.', 'SMS-ul nu a putut fi trimis acum.');
  add('matEb', 'Atölyenin malzemeleri', 'From the atelier', 'Iz atelijera', 'Din atelier');
  add('matLead', 'Her parça, yalnızca seçilmiş postlar ve derilerle başlar.', 'Every piece begins with hand-selected pelts and skins.', 'Svaki komad počinje ručno odabranim krznom i kožom.', 'Fiecare piesă începe cu blănuri și piei alese manual.');
  add('duoEb', 'Vizyon Pelle', 'Vizyon Pelle', 'Vizyon Pelle', 'Vizyon Pelle');
  add('duoH', 'İstanbul\'dan, size', 'From Istanbul, for you', 'Iz Istanbula, za vas', 'Din Istanbul, pentru dvs.');
  add('fBtn', 'Filtrele', 'Filter', 'Filtriraj', 'Filtrează');
  add('fType', 'Tür', 'Category', 'Vrsta', 'Categorie');
  add('fColor', 'Renk', 'Colour', 'Boja', 'Culoare');
  add('fPrice', 'Fiyat', 'Price', 'Cijena', 'Preț');
  add('fClear', 'Tümünü temizle', 'Clear all', 'Očisti sve', 'Șterge tot');
  add('fShow', '{n} parçayı göster', 'Show {n} pieces', 'Prikaži komade: {n}', 'Arată {n} piese');
  add('annShowS', 'İstanbul atölyesi · Görüntülü prova', 'Istanbul atelier · Video fitting', 'Atelje u Istanbulu · Video proba', 'Atelier Istanbul · Probă video');
  add('salonsGo', 'Salonları gezin', 'Explore the salons', 'Razgledajte salone', 'Explorați saloanele');
  add('soonEb', 'Yakında', 'Coming soon', 'Uskoro', 'În curând');
  add('atLook', 'Manken üzerinde', 'On the model', 'Na modelu', 'Pe model');
  add('atSoon', 'Bu salonun yeni parçaları atölyede hazırlanıyor. Neler geldiğini WhatsApp\'tan sorun.', 'New pieces for this salon are being made in the atelier. Ask us on WhatsApp what has arrived.', 'Novi komadi za ovaj salon izrađuju se u atelijeru. Pitajte nas na WhatsAppu što je stiglo.', 'Piesele noi pentru acest salon se lucrează în atelier. Întrebați-ne pe WhatsApp ce a sosit.');
  add('favH', 'Favorilerim', 'My favourites', 'Moji favoriti', 'Favoritele mele');
  add('favAdd', 'Favorilere ekle', 'Add to favourites', 'Dodaj u favorite', 'Adaugă la favorite');
  add('favRemove', 'Favorilerden çıkar', 'Remove from favourites', 'Ukloni iz favorita', 'Elimină din favorite');
  add('favAdded', 'Favorilere eklendi', 'Added to favourites', 'Dodano u favorite', 'Adăugat la favorite');
  add('favRemoved', 'Favorilerden çıkarıldı', 'Removed from favourites', 'Uklonjeno iz favorita', 'Eliminat din favorite');
  add('favEmptyH', 'Henüz favoriniz yok', 'No favourites yet', 'Još nemate favorita', 'Nu aveți încă favorite');
  add('favEmptyP', 'Beğendiğiniz parçalarda kalbe dokunun; hepsi burada toplanır.', 'Tap the heart on the pieces you love; they all gather here.', 'Dodirnite srce na komadima koji vam se sviđaju; svi će biti ovdje.', 'Atingeți inima pe piesele preferate; le găsiți pe toate aici.');
  add('favLocal', 'Favorileriniz şimdilik bu cihazda. Her cihazdan görmek ve kaybetmemek için giriş yapın.', 'Your favourites are saved on this device for now. Sign in to keep them and see them on any device.', 'Favoriti su zasad spremljeni na ovom uređaju. Prijavite se da ih sačuvate i vidite na svakom uređaju.', 'Favoritele sunt salvate deocamdată pe acest dispozitiv. Conectați-vă pentru a le păstra și a le vedea pe orice dispozitiv.');
  add('favSynced', 'Favorileriniz hesabınıza kayıtlı; her cihazdan görebilirsiniz.', 'Your favourites are saved to your account and available on any device.', 'Favoriti su spremljeni na vaš račun i dostupni na svakom uređaju.', 'Favoritele sunt salvate în cont și disponibile pe orice dispozitiv.');
  add('favAsk', 'Favorilerimi WhatsApp\'tan sor', 'Ask about my favourites on WhatsApp', 'Pitajte o favoritima na WhatsAppu', 'Întrebați despre favorite pe WhatsApp');
  add('favAskMsg', 'Merhaba, favorilerimdeki parçalar hakkında bilgi almak istiyorum:', 'Hello, I would like information about the pieces in my favourites:', 'Pozdrav, želio/la bih informacije o komadima iz mojih favorita:', 'Bună ziua, aș dori informații despre piesele din favoritele mele:');
  add('accH', 'Hesabım', 'My account', 'Moj račun', 'Contul meu');
  add('accLogin', 'Giriş yap', 'Sign in', 'Prijava', 'Conectare');
  add('accRegister', 'Üye ol', 'Create account', 'Registracija', 'Creează cont');
  add('accName', 'Ad soyad', 'Full name', 'Ime i prezime', 'Nume și prenume');
  add('accEmail', 'E-posta', 'Email', 'E-pošta', 'E-mail');
  add('accPw', 'Şifre', 'Password', 'Lozinka', 'Parolă');
  add('accPwHint', 'En az 8 karakter', 'At least 8 characters', 'Najmanje 8 znakova', 'Minimum 8 caractere');
  add('accForgot', 'Şifremi unuttum', 'Forgot password?', 'Zaboravljena lozinka?', 'Ați uitat parola?');
  add('accForgotP', 'E-posta adresinizi yazın; şifre yenileme bağlantısı gönderelim.', 'Enter your email and we will send you a reset link.', 'Upišite e-poštu i poslat ćemo vam poveznicu za novu lozinku.', 'Introduceți e-mailul și vă trimitem un link de resetare.');
  add('accSend', 'Bağlantı gönder', 'Send link', 'Pošalji poveznicu', 'Trimite linkul');
  add('accSent', 'Bu e-postaya kayıtlı bir hesap varsa yenileme bağlantısı gönderildi. Gelen kutunuzu ve istenmeyen klasörünü kontrol edin.', 'If an account exists for this email, a reset link has been sent. Check your inbox and spam folder.', 'Ako postoji račun za ovu e-poštu, poslana je poveznica. Provjerite pristiglu poštu i neželjenu poštu.', 'Dacă există un cont pentru acest e-mail, a fost trimis un link. Verificați inboxul și dosarul spam.');
  add('accNoMail', 'Şifre yenileme e-postası şu an gönderilemiyor. WhatsApp\'tan yazın, hesabınızı hemen yenileyelim.', 'Password reset emails are not available right now. Message us on WhatsApp and we will reset it for you.', 'E-poruke za promjenu lozinke trenutno nisu dostupne. Pišite nam na WhatsApp i odmah ćemo pomoći.', 'E-mailurile de resetare nu sunt disponibile acum. Scrieți-ne pe WhatsApp și vă ajutăm imediat.');
  add('accNoMailMsg', 'Merhaba, sitedeki hesabımın şifresini unuttum. E-posta adresim: ', 'Hello, I forgot the password of my account on your site. My email: ', 'Pozdrav, zaboravio/la sam lozinku računa. Moja e-pošta: ', 'Bună ziua, am uitat parola contului. E-mailul meu: ');
  add('accBack', 'Girişe dön', 'Back to sign in', 'Natrag na prijavu', 'Înapoi la conectare');
  add('accReset', 'Yeni şifre belirleyin', 'Set a new password', 'Postavite novu lozinku', 'Setați o parolă nouă');
  add('accHello', 'Merhaba, {name}', 'Hello, {name}', 'Pozdrav, {name}', 'Bună, {name}');
  add('accSince', 'Üyelik tarihi: {d}', 'Member since {d}', 'Član od {d}', 'Membru din {d}');
  add('accLogout', 'Çıkış yap', 'Sign out', 'Odjava', 'Deconectare');
  add('accProfile', 'Bilgilerim', 'My details', 'Moji podaci', 'Datele mele');
  add('accSave', 'Kaydet', 'Save', 'Spremi', 'Salvează');
  add('accSaved', 'Kaydedildi', 'Saved', 'Spremljeno', 'Salvat');
  add('accPwChange', 'Şifre değiştir', 'Change password', 'Promjena lozinke', 'Schimbă parola');
  add('accPwCur', 'Mevcut şifre', 'Current password', 'Trenutna lozinka', 'Parola actuală');
  add('accPwNew', 'Yeni şifre', 'New password', 'Nova lozinka', 'Parola nouă');
  add('accDel', 'Hesabımı sil', 'Delete my account', 'Izbriši račun', 'Șterge contul');
  add('accDelP', 'Hesabınız ve favorileriniz kalıcı olarak silinir. Onaylamak için şifrenizi yazın.', 'Your account and favourites will be deleted permanently. Enter your password to confirm.', 'Račun i favoriti bit će trajno izbrisani. Upišite lozinku za potvrdu.', 'Contul și favoritele vor fi șterse definitiv. Introduceți parola pentru confirmare.');
  add('accDelBtn', 'Kalıcı olarak sil', 'Delete permanently', 'Trajno izbriši', 'Șterge definitiv');
  add('accDeleted', 'Hesabınız silindi.', 'Your account has been deleted.', 'Vaš račun je izbrisan.', 'Contul a fost șters.');
  add('accWhyH', 'Üyeliğin ayrıcalıkları', 'Why create an account', 'Zašto otvoriti račun', 'De ce să vă creați cont');
  add('accWhy1', 'Favorileriniz her cihazda, kaybolmaz', 'Favourites on every device, never lost', 'Favoriti na svakom uređaju, nikad izgubljeni', 'Favorite pe orice dispozitiv, mereu păstrate');
  add('accWhy2', 'Beğendiklerinizi tek mesajla WhatsApp\'tan sorun', 'Ask about all your picks in one WhatsApp message', 'Pitajte za sve odabrane komade jednom WhatsApp porukom', 'Întrebați despre toate piesele alese într-un singur mesaj WhatsApp');
  add('accWhy3', 'Görüntülü prova ve butik randevusunda size özel hazırlık', 'Pieces prepared for you at video fittings and boutique visits', 'Komadi pripremljeni za vas na video probi i u butiku', 'Piese pregătite pentru dvs. la probă video și în boutique');
  add('accTerms', 'Üye olarak {link} metnini okuduğunuzu onaylarsınız.', 'By creating an account you confirm you have read the {link}.', 'Otvaranjem računa potvrđujete da ste pročitali {link}.', 'Creând un cont confirmați că ați citit {link}.');
  add('accShowPw', 'Şifreyi göster', 'Show password', 'Prikaži lozinku', 'Afișează parola');
  add('accWelcome', 'Hoş geldiniz, {name}', 'Welcome, {name}', 'Dobro došli, {name}', 'Bine ați venit, {name}');
  add('accMerged', '{n} favori hesabınıza eklendi', '{n} favourites added to your account', '{n} favorita dodano na račun', '{n} favorite adăugate în cont');
  add('e_bad_login', 'E-posta ya da şifre hatalı.', 'Incorrect email or password.', 'Pogrešna e-pošta ili lozinka.', 'E-mail sau parolă incorectă.');
  add('e_email_taken', 'Bu e-postayla zaten bir hesap var. Giriş yapın.', 'An account with this email already exists. Please sign in.', 'Račun s ovom e-poštom već postoji. Prijavite se.', 'Există deja un cont cu acest e-mail. Conectați-vă.');
  add('e_weak_password', 'Şifre en az 8 karakter olmalı.', 'Password must be at least 8 characters.', 'Lozinka mora imati najmanje 8 znakova.', 'Parola trebuie să aibă minimum 8 caractere.');
  add('e_invalid_email', 'Geçerli bir e-posta adresi yazın.', 'Enter a valid email address.', 'Upišite valjanu adresu e-pošte.', 'Introduceți o adresă de e-mail validă.');
  add('e_name_required', 'Adınızı yazın.', 'Enter your name.', 'Upišite ime.', 'Introduceți numele.');
  add('e_reset_expired', 'Bağlantının süresi dolmuş. Yeniden isteyin.', 'This link has expired. Please request a new one.', 'Poveznica je istekla. Zatražite novu.', 'Linkul a expirat. Cereți unul nou.');
  add('e_bad_password', 'Şifre hatalı.', 'Incorrect password.', 'Pogrešna lozinka.', 'Parolă incorectă.');
  add('e_rate_limited', 'Çok fazla deneme. Biraz sonra tekrar deneyin.', 'Too many attempts. Please try again later.', 'Previše pokušaja. Pokušajte kasnije.', 'Prea multe încercări. Încercați mai târziu.');
  const P = window.VP_LEGAL && window.VP_LEGAL.privacy, A = {
    tr: ['Üyelik hesabı', 'Sitede hesap açarsanız adınızı, e-posta adresinizi, şifrenizin geri döndürülemez biçimde şifrelenmiş hâlini ve favorilerinizi saklarız. Bu veriler yalnızca hesabınızı ve favorilerinizi sunmak için kullanılır (KVKK m. 5/2-c), size reklam iletisi göndermek için kullanılmaz. Oturum çerezi (vp_u) yalnızca girişinizi hatırlamak içindir ve 30 gün sonra sona erer. Hesabınızı Hesabım sayfasından istediğiniz an kalıcı olarak silebilirsiniz.'],
    en: ['Customer account', 'If you create an account we store your name, email address, an irreversibly hashed form of your password and your favourites. They are used only to provide your account and favourites (GDPR Art. 6(1)(b)), never for advertising. The session cookie (vp_u) only remembers your sign-in and expires after 30 days. You can delete your account permanently at any time from the My account page.'],
    hr: ['Korisnički račun', 'Ako otvorite račun, čuvamo vaše ime, e-poštu, nepovratno šifrirani oblik lozinke i vaše favorite. Koriste se samo za pružanje računa i favorita (čl. 6. st. 1. t. (b) GDPR-a), nikad za oglašavanje. Kolačić sesije (vp_u) pamti samo vašu prijavu i istječe nakon 30 dana. Račun možete trajno izbrisati u bilo kojem trenutku na stranici Moj račun.'],
    ro: ['Contul de client', 'Dacă vă creați un cont, păstrăm numele, adresa de e-mail, forma criptată ireversibil a parolei și favoritele. Sunt folosite doar pentru a vă oferi contul și favoritele (art. 6 alin. 1 lit. b GDPR), niciodată pentru publicitate. Cookie-ul de sesiune (vp_u) reține doar conectarea și expiră după 30 de zile. Puteți șterge definitiv contul oricând din pagina Contul meu.'],
  };
  if (P) for (const l of Object.keys(A)) if (Array.isArray(P[l])) { const i = P[l].findIndex((x) => /Çerez|Cookie|Kolačić|Cookie-uri/i.test(x[0])); P[l].splice(i < 0 ? P[l].length : i, 0, A[l]); }
})();

/* v93: daha az yazı — kısa, sezona bağlı olmayan metinler */
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('heroP', 'Elde kesilir, elde bitirilir.', 'Cut and finished by hand.', 'Ručno krojeno, ručno dovršeno.', 'Croit și finisat manual.');
  add('vitrinP', 'Askıyı çevirin, parçayı inceleyin.', 'Turn the rail, discover the piece.', 'Okrenite vješalicu, otkrijte komad.', 'Rotiți umerașul, descoperiți piesa.');
  add('tale1p', 'Her post tek tek seçilir.', 'Every pelt is chosen by hand.', 'Svako krzno biramo ručno.', 'Fiecare blană e aleasă manual.');
  add('tale2p', 'Tüyün akışına göre kesilir.', 'Cut along the flow of the fur.', 'Krojeno prema smjeru krzna.', 'Croit după direcția blănii.');
  add('tale3p', 'Milimetrik, elde dikilir.', 'Sewn by hand, to the millimetre.', 'Ručno šiveno, do milimetra.', 'Cusut manual, la milimetru.');
  add('tale4p', 'Yalnızca size ait bir parça.', 'A piece that is yours alone.', 'Komad samo za vas.', 'O piesă doar a dvs.');
  add('matLead', 'Seçilmiş postlar ve deriler.', 'Hand-selected pelts and skins.', 'Ručno odabrano krzno i koža.', 'Blănuri și piei alese manual.');
  add('apptP', 'Görüntülü görüşmede ya da butiğimizde.', 'By video call or in our boutique.', 'Video pozivom ili u butiku.', 'Prin apel video sau în boutique.');
  add('storyP', 'Ölçüye özel dikim, bakım ve yenileme.', 'Made to measure, care and restyling.', 'Po mjeri, njega i preinake.', 'La comandă, îngrijire și remodelare.');
})();
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('storyH', 'Atölye hizmetleri', 'Atelier services', 'Usluge ateljea', 'Servicii de atelier');
  add('waAsk', 'WhatsApp\'tan sorun', 'Ask on WhatsApp', 'Pitajte na WhatsAppu', 'Întrebați pe WhatsApp');
  add('srchShort', 'Ara', 'Search', 'Traži', 'Caută');
  add('contactUs', 'Bize ulaşın', 'Contact us', 'Kontakt', 'Contact');
})();

(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('fHelp', 'Yardım', 'Help', 'Pomoć', 'Ajutor');
  add('fServices', 'Hizmetler', 'Services', 'Usluge', 'Servicii');
  add('fColl', 'Koleksiyon', 'Collection', 'Kolekcija', 'Colecție');
  add('fBoutique', 'Butik', 'Boutique', 'Butik', 'Boutique');
})();

(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('heroTab', 'Atölye', 'Atelier', 'Atelje', 'Atelier');
  add('sortBy', 'Sırala', 'Sort', 'Poredaj', 'Sortare');
})();

(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('fHelpQ', 'Size nasıl yardımcı olabiliriz?', 'How can we help you?', 'Kako vam možemo pomoći?', 'Cu ce vă putem ajuta?');
  add('fCall', 'Bizi arayın', 'Call us', 'Nazovite nas', 'Sunați-ne');
})();
(() => {
  const U = window.VP_UI;
  const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('lxView', 'Görünüm', 'View', 'Prikaz', 'Vizualizare');
  add('lxViewGrid', 'Izgara görünümü', 'Grid view', 'Mreža', 'Grilă');
  add('lxViewLarge', 'Büyük görünüm', 'Large view', 'Veliki prikaz', 'Vizualizare mare');
  add('menuLogin', 'Giriş yap', 'Sign in', 'Prijava', 'Autentificare');
  add('menuAcc', 'Hesabım', 'My account', 'Moj račun', 'Contul meu');
  add('menuFav', 'Favorilerim', 'My favourites', 'Moji favoriti', 'Favoritele mele');
  add('nfEb', 'Hata 404', 'Error 404', 'Pogreška 404', 'Eroare 404');
  add('nfT', 'Bu sayfa bulunamadı.', 'This page could not be found.', 'Ova stranica nije pronađena.', 'Această pagină nu a fost găsită.');
  add('nfP', 'Bağlantı değişmiş ya da sayfa kaldırılmış olabilir. Aradığınız parçayı bulmanıza yardımcı olalım.', 'The link may have changed or the page may have been removed. Let us help you find the piece you are looking for.', 'Poveznica se možda promijenila ili je stranica uklonjena. Pomoći ćemo vam pronaći komad koji tražite.', 'Linkul s-a putut schimba sau pagina a fost eliminată. Vă ajutăm să găsiți piesa pe care o căutați.');
  add('nfMore', 'Belki bunları arıyordunuz', 'Perhaps you were looking for these', 'Možda ste tražili ovo', 'Poate căutați acestea');
  add('istanbulCity', 'İstanbul', 'Istanbul', 'Istanbul', 'Istanbul');
  add('heroSw', 'Vitrin seçimi', 'Showcase', 'Izlog', 'Vitrină');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('mtlHint', 'Dokuyu yakından görün', 'Look closer at the texture', 'Pogledajte teksturu izbliza', 'Priviți textura de aproape');
  add('mtlTap', 'Yakınlaştırmak için dokunun', 'Tap to zoom in', 'Dodirnite za povećanje', 'Atingeți pentru a mări');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('duoP', 'Kapalıçarşı’nın yanı başındaki atölyemizden, kapınıza kadar.', 'From our atelier beside the Grand Bazaar, to your door.', 'Iz našeg ateljea pokraj Velikog bazara, do vaših vrata.', 'Din atelierul nostru de lângă Marele Bazar, până la ușa dvs.');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('taleL1', 'Her post tüy yoğunluğu, rengi ve parlaklığına göre tek tek elde seçilir.', 'Every pelt is chosen by hand for density, colour and lustre.', 'Svako krzno ručno biramo prema gustoći, boji i sjaju.', 'Fiecare blană este aleasă manual după densitate, culoare și luciu.');
  add('taleL2', 'Post ince şeritlere kesilir; bu teknik tüyün akışını bozmadan boy kazandırır.', 'The pelt is cut into fine strips, gaining length without breaking the flow of the fur.', 'Krzno se reže na tanke trake koje daju duljinu bez prekida toka dlake.', 'Blana este tăiată în fâșii fine, care câștigă lungime fără a rupe curgerea firului.');
  add('taleL3', 'Şeritler milimetrik hesapla yeniden dizilir ve tek tek elde dikilir.', 'The strips are set out again to the millimetre and sewn one by one by hand.', 'Trake se slažu do milimetra i šivaju ručno, jedna po jedna.', 'Fâșiile sunt reașezate la milimetru și cusute de mână, una câte una.');
  add('taleL4', 'Haftalar süren işçiliğin sonunda, yalnızca size ait bir parça.', 'After weeks of handwork, a piece that is yours alone.', 'Nakon tjedana ručnog rada, komad samo za vas.', 'După săptămâni de lucru manual, o piesă doar a dumneavoastră.');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('fpDrag', 'Sürükleyin', 'Drag', 'Povucite', 'Trageți');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('svcAll', 'Tüm hizmetler', 'All services', 'Sve usluge', 'Toate serviciile');
  add('svcLead', 'Bir Vizyon Pelle parçası satın aldığınız gün bitmez. Prova, ölçü, bakım ve yenileme için atölyemiz yıllar boyu yanınızda.', 'A Vizyon Pelle piece does not end on the day you buy it. For fittings, measurements, care and renewal, our atelier stays with you for years.', 'Komad Vizyon Pelle ne završava na dan kupnje. Za probe, mjere, njegu i obnovu naš je atelje uz vas godinama.', 'O piesă Vizyon Pelle nu se încheie în ziua în care o cumpărați. Pentru probe, măsuri, îngrijire și reînnoire, atelierul nostru rămâne alături de dvs. ani la rând.');
  add('svcHow', 'Nasıl işler', 'How it works', 'Kako funkcionira', 'Cum funcționează');
  add('svcEnd', 'Parçanız için atölyeye yazın', 'Write to the atelier about your piece', 'Pišite ateljeu o svom komadu', 'Scrieți atelierului despre piesa dvs.');
  add('svcMsg', 'Merhaba, {s} hakkında bilgi almak istiyorum.', 'Hello, I would like to know more about {s}.', 'Pozdrav, zanima me više o usluzi: {s}.', 'Bună ziua, aș dori mai multe informații despre {s}.');
  add('svcL_appt', 'Dilediğiniz parçayı İstanbul’daki butiğimizde deneyin ya da atölyemizle görüntülü görüşmede canlı görün. Dökümü, tüyün parlaklığını ve kalıbı birlikte değerlendiririz.', 'Try any piece in our Istanbul boutique, or see it live with our atelier on a video call. We look at the drape, the lustre of the fur and the fit together.', 'Isprobajte bilo koji komad u našem butiku u Istanbulu ili ga pogledajte uživo s našim ateljeom u videopozivu. Zajedno procjenjujemo pad, sjaj krzna i kroj.', 'Probați orice piesă în boutique-ul nostru din Istanbul sau vedeți-o live cu atelierul nostru, prin apel video. Analizăm împreună căderea, luciul blănii și croiala.');
  add('svcB_appt_1', 'Görüntülü görüşmede canlı prova', 'Live fitting on a video call', 'Proba uživo u videopozivu', 'Probă live prin apel video');
  add('svcB_appt_2', 'Butikte birebir deneme', 'One-to-one try-on in the boutique', 'Individualna proba u butiku', 'Probă individuală în boutique');
  add('svcB_appt_3', 'Beden ve kalıp danışmanlığı', 'Advice on size and fit', 'Savjet o veličini i kroju', 'Consiliere privind mărimea și croiala');
  add('svcL_s1', 'Ölçüleriniz butikte ya da görüntülü görüşmede alınır; postu, rengi ve astarı birlikte seçeriz. Parça atölyemizde sizin için kesilir, dikilir ve provayla son hâlini alır.', 'Your measurements are taken in the boutique or on a video call, and we choose the pelt, colour and lining together. The piece is then cut and sewn for you in our atelier and finished after a fitting.', 'Mjere se uzimaju u butiku ili videopozivom, a krzno, boju i podstavu biramo zajedno. Komad se zatim kroji i šije za vas u našem ateljeu i dovršava nakon probe.', 'Măsurile se iau în boutique sau prin apel video, iar blana, culoarea și căptușeala le alegem împreună. Piesa este apoi croită și cusută pentru dvs. în atelierul nostru și finisată după probă.');
  add('svcB_s1_1', 'Ölçü: butikte ya da görüntülü', 'Measurements in the boutique or by video', 'Mjere u butiku ili videopozivom', 'Măsuri în boutique sau prin video');
  add('svcB_s1_2', 'Post, renk ve astar seçimi', 'Choice of pelt, colour and lining', 'Odabir krzna, boje i podstave', 'Alegerea blănii, culorii și căptușelii');
  add('svcB_s1_3', 'Prova ve son ayarlar', 'Fitting and final adjustments', 'Proba i završne prilagodbe', 'Probă și ajustări finale');
  add('svcL_s2', 'Kürk sıcak ve nemli havayı sevmez. Yaz aylarında parçanızı iklimlendirilmiş ortamda saklar, temizler ve bakımını yaparız; soğuklar geldiğinde size hazır olur.', 'Fur dislikes heat and humidity. Over the summer we keep your piece in climate-controlled storage, clean it and care for it, so it is ready for you when the cold returns.', 'Krzno ne voli toplinu i vlagu. Tijekom ljeta vaš komad čuvamo u klimatiziranom prostoru, čistimo ga i njegujemo, pa je spreman kad se vrati hladnoća.', 'Blana nu iubește căldura și umezeala. Pe timpul verii vă păstrăm piesa într-un spațiu climatizat, o curățăm și o îngrijim, astfel încât să fie gata când revine frigul.');
  add('svcB_s2_1', 'Kürk temizliği ve tüy bakımı', 'Fur cleaning and conditioning', 'Čišćenje i njega krzna', 'Curățarea și îngrijirea blănii');
  add('svcB_s2_2', 'İklimlendirilmiş saklama', 'Climate-controlled storage', 'Čuvanje u klimatiziranom prostoru', 'Depozitare climatizată');
  add('svcB_s2_3', 'Sezon başında size hazır', 'Ready for you at the start of the season', 'Spremno za vas na početku sezone', 'Gata pentru dvs. la începutul sezonului');
  add('svcL_s3', 'Sevdiğiniz ama artık giymediğiniz kürkünüz yeni bir hayata başlayabilir. Kısaltır, daraltır, yaka ve kolları yeniler ya da tamamen yeni bir kalıpla bugünün kesimine uyarlarız.', 'A fur you love but no longer wear can begin a new life. We shorten it, take it in, renew collars and sleeves, or recut it entirely to a modern pattern.', 'Krzno koje volite, a više ga ne nosite, može dobiti novi život. Skraćujemo ga, sužavamo, obnavljamo ovratnike i rukave ili ga potpuno prekrajamo u suvremeni kroj.', 'O blană pe care o iubiți, dar nu o mai purtați, poate începe o viață nouă. O scurtăm, o strâmtăm, reînnoim gulerul și mânecile sau o recroim complet după un model modern.');
  add('svcB_s3_1', 'Kısaltma ve daraltma', 'Shortening and taking in', 'Skraćivanje i sužavanje', 'Scurtare și strâmtare');
  add('svcB_s3_2', 'Yaka, kol ve astar yenileme', 'New collars, sleeves and lining', 'Novi ovratnici, rukavi i podstava', 'Guler, mâneci și căptușeală noi');
  add('svcB_s3_3', 'Yeni kalıpla baştan model', 'A full recut to a new pattern', 'Potpuno prekrajanje u novi kroj', 'Recroire completă după un model nou');
  add('faqSearch', 'Sorunuzu yazın…', 'Type your question…', 'Upišite pitanje…', 'Scrieți întrebarea…');
  add('faqCount', '{n} soru', '{n} questions', 'Pitanja: {n}', '{n} întrebări');
  add('faqNone', 'Bu soruyu bulamadık. WhatsApp’tan sorun, genellikle aynı gün yanıtlıyoruz.', 'We couldn’t find that question. Ask us on WhatsApp — we usually reply the same day.', 'Nismo pronašli to pitanje. Pitajte nas na WhatsAppu — obično odgovaramo isti dan.', 'Nu am găsit această întrebare. Întrebați-ne pe WhatsApp — de obicei răspundem în aceeași zi.');
  add('vOpen', 'Şu an açık', 'Open now', 'Sada otvoreno', 'Deschis acum');
  add('vClosed', 'Şu an kapalı', 'Closed now', 'Sada zatvoreno', 'Închis acum');
  add('vCloses', 'Kapanış {t}', 'Closes {t}', 'Zatvara u {t}', 'Închide la {t}');
  add('vOpens', 'Açılış {t}', 'Opens {t}', 'Otvara u {t}', 'Deschide la {t}');
  add('legalRead', 'Okuma ilerlemesi', 'Reading progress', 'Napredak čitanja', 'Progres lectură');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('mBack', 'Geri', 'Back', 'Natrag', 'Înapoi');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('hubSave', 'Rehbere ekle', 'Save contact', 'Spremi kontakt', 'Salvează contactul');
  add('hubShare', 'Paylaş', 'Share', 'Podijeli', 'Distribuie');
  add('hubCopied', 'Bağlantı kopyalandı', 'Link copied', 'Poveznica kopirana', 'Link copiat');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('hubTitle', 'Bir mesaj kadar yakınız', 'One message away', 'Udaljeni smo samo jednu poruku', 'La un mesaj distanță');
  add('hubSite', 'Web sitemizi keşfedin', 'Explore our website', 'Istražite našu web stranicu', 'Descoperiți site-ul nostru');
  add('hubSiteSub', 'Koleksiyon, salonlar ve yeni parçalar', 'Collection, salons and new pieces', 'Kolekcija, saloni i novi komadi', 'Colecția, saloanele și piesele noi');
  add('hubLead', 'Bir parçayı sormak, ölçü randevusu almak ya da atölyeye uğramak için size en yakın kanalı seçin.', 'Ask about a piece, book a fitting or plan a visit to the atelier — choose the channel closest to you.', 'Pitajte o komadu, dogovorite uzimanje mjera ili posjet ateljeu — odaberite kanal koji vam najviše odgovara.', 'Întrebați despre o piesă, programați o probă sau o vizită în atelier — alegeți canalul cel mai potrivit.');
  add('hubFlip', 'Kartı çevirin', 'Turn the card', 'Okrenite karticu', 'Întoarceți cartea de vizită');
  add('hubLoc', 'Konum', 'Location', 'Lokacija', 'Locație');
  add('hubWaSub', 'Mesaj · fotoğraf · görüntülü görüşme', 'Message · photos · video call', 'Poruka · fotografije · video poziv', 'Mesaj · fotografii · apel video');
  add('hubCard', 'Kartvizit', 'Business card', 'Posjetnica', 'Carte de vizită');
  add('hubChannels', 'İletişim kanalları', 'Contact channels', 'Kanali za kontakt', 'Canale de contact');
})();
(() => { const U = window.VP_UI; const add = (k, tr, en, hr, ro) => { U[k] = { tr, en, hr, ro }; };
  add('appearance', 'Görünüm', 'Appearance', 'Izgled', 'Aspect');
  add('modeLight', 'Gündüz', 'Day', 'Dan', 'Zi');
  add('modeDark', 'Gece', 'Night', 'Noć', 'Noapte');
})();
(() => { const U = window.VP_UI; U.hubTap = { tr: 'Karta dokunun', en: 'Tap the card', hr: 'Dodirnite karticu', ro: 'Atingeți cartea de vizită' }; })();
(() => { const U = window.VP_UI; U.routeH = { tr: 'Yol tarifi', en: 'Directions', hr: 'Upute', ro: 'Indicații' }; })();
