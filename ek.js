// PlanNot "Tasarım Araçları": ek hesaplar, ihtiyaç programı, imar sözlüğü, proje takibi ve teklif.
// app.js içinden ekKur(ctx) ile bağlanır. Veriler resmî metinlerden; öneri değerleri "PlanNot varsayımı" olarak işaretlidir.
let C; // app.js'ten gelen yardımcılar
const BYK_PDF = "https://www.mevzuat.gov.tr/MevzuatMetin/21.5.200712937.pdf";
const OTOPARK_EK = "https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.24408-Ek.docx";
const TEBLIG = "https://www.resmigazete.gov.tr/eskiler/2026/02/20260203-6.htm";
const KONTROL = "16.12.2026";
const ceil = (x) => Math.ceil(x - 1e-9);
const safeQ = (doc, id, idx, ref) => { try { return C.quote(doc, id, idx, ref); } catch { return { ref, href: `#m-${doc}-${id}`, title: "", text: "Metin yükleniyor…" }; } };
const tl = (n) => "₺" + Number(Math.round(n)).toLocaleString("tr-TR");

// ---------- Yangın: BYKHY Ek-5/A, Ek-5/B, Ek-8 ----------
const YUK = [ // [id, ad, m²/kişi, net mi]
  ["toplanma", "Konferans, çok amaçlı salon, lokanta, kantin, bekleme, sinema, tiyatro, düğün salonu", 1.5, true],
  ["dans-otur", "Dans salonu, bar, gece kulübü (oturulan kısım)", 1.0, true],
  ["dans-ayak", "Dans salonu, bar, gece kulübü (ayakta durulan kısım)", 0.5, true],
  ["sergi", "Sergi alanı, film/radyo/TV stüdyosu", 1.5, true],
  ["terminal", "Terminal yolcu bekleme salonu", 3, true],
  ["derslik", "Derslik, bilgisayar odası, seminer salonu", 1.5, false],
  ["resepsiyon", "Resepsiyon, bekleme alanı, atrium zemini", 3, false],
  ["spor", "Çok amaçlı spor tesisi", 3, false],
  ["magaza", "Süpermarket, mağaza, dükkân", 5, false],
  ["galeri", "Sanat galerisi, müze, atölye", 5, false],
  ["fitness", "Fitness, aerobik salonu, okuma salonu", 5, false],
  ["ofis", "Ofis, dernek merkezi, halk kütüphanesi", 10, false],
  ["ogrenciyatak", "Öğrenci yatak odası", 10, false],
  ["fabrika", "Paketleme yeri, fabrika üretim alanı", 10, false],
  ["hastaneyatak", "Hastane yatak odası, hemşire odası", 20, false],
  ["mutfak", "Mutfak, çamaşırhane", 10, false],
  ["otel", "Otel yatak odası", 20, false],
  ["lab", "Hastane laboratuvarı, eczane", 20, false],
  ["muayene", "Muayenehane, öğrenci laboratuvarı", 5, false],
  ["depo", "Depo, ambar, makine dairesi", 30, false],
  ["otopark", "Otopark", 30, false],
];
const SINIF = [ // [id, ad, tek yön (yok, var), iki yön (yok, var), birim kişi: dış kapı, diğer kapı/koridor kapısı, merdiven, rampa/koridor, çıkmaz (yok, var)]
  ["yuksektehlike", "Yüksek tehlikeli yerler", [10, 20], [20, 35], [50, 40, 30, 50], [10, 20]],
  ["endustri", "Endüstri amaçlı yapılar", [15, 25], [30, 60], [100, 80, 60, 100], [15, 20]],
  ["yurt", "Yurtlar, yatakhaneler", [15, 30], [45, 75], [50, 40, 30, 50], [15, 20]],
  ["magaza", "Mağazalar, dükkânlar, marketler", [15, 25], [45, 60], [100, 80, 60, 100], [15, 20]],
  ["buro", "Büro binaları", [15, 30], [45, 75], [100, 80, 60, 100], [15, 20]],
  ["otopark", "Otoparklar ve depolar", [15, 25], [45, 60], [100, 80, 60, 100], [15, 20]],
  ["okul", "Okul ve eğitim yapıları", [15, 30], [45, 75], [100, 80, 60, 100], [15, 20]],
  ["toplanma", "Toplanma amaçlı binalar", [15, 25], [45, 60], [100, 80, 60, 100], [15, 20]],
  ["hastane", "Hastaneler, huzurevleri", [15, 25], [30, 45], [30, 30, 30, 30], [15, 20]],
  ["otel", "Oteller, pansiyonlar", [15, 20], [30, 45], [50, 40, 30, 50], [15, 20]],
  ["apartman", "Apartmanlar", [15, 30], [30, 75], [50, 40, 30, 50], [15, 20]],
];
const EK8 = [ // [id, ad, [h≤15, 15<h≤30, 30<h≤45] m³ | null = hidrolik hesap]
  ["dt", "Düşük tehlike (ıslak veya ön uyarılı)", [9, 10, 11]],
  ["ot1i", "Orta tehlike 1, ıslak veya ön uyarılı", [55, 70, 80]],
  ["ot1k", "Orta tehlike 1, kuru veya alternatif", [105, 125, 140]],
  ["ot2i", "Orta tehlike 2, ıslak veya ön uyarılı", [105, 125, 140]],
  ["ot2k", "Orta tehlike 2, kuru veya alternatif", [135, 160, 185]],
  ["ot3i", "Orta tehlike 3, ıslak veya ön uyarılı", [135, 160, 185]],
  ["ot3k", "Orta tehlike 3, kuru veya alternatif", [160, 185, 200]],
  ["ot4i", "Orta tehlike 4, ıslak veya ön uyarılı", [160, 185, 200]],
  ["ot4k", "Orta tehlike 4, kuru veya alternatif", null],
  ["yt", "Yüksek tehlike", null],
];
const EK5_Q = { ref: "Yangın Y. Ek-5/A ve Ek-5/B (resmî PDF)", href: BYK_PDF, title: "", text: "Ek-5/A: kullanıcı yükü katsayıları (m²/kişi). 1-4. satırlardaki kullanımlarda (toplanma, dans, sergi, terminal) net alana, diğerlerinde brüt alana göre hesaplanır. Kişi sayısı belli olan mahallerde, hesaplanandan az olmamak üzere belirtilen sayı esas alınır.\nEk-5/B: kullanım sınıfına göre en çok kaçış uzaklıkları (tek yön, iki yön, çıkmaz koridor; yağmurlamalı/yağmurlamasız) ve 50 cm'lik birim genişlikten geçen kişi sayıları (dışarı çıkış kapısı, diğer kapılar, kaçış merdiveni, rampa ve koridor)." };
const EK8_Q = { ref: "Yangın Y. Ek-8/A (resmî PDF)", href: BYK_PDF, title: "", text: "Yağmurlama, yangın dolabı ve hidrant ön hesabı için su deposu en az hacmi; h: en alttaki ve en üstteki yağmurlama başlıkları arasındaki yükseklik. h ≤ 15, 15 < h ≤ 30, 30 < h ≤ 45 m kademeleri; orta tehlike 4 kuru sistem ve yüksek tehlikede hidrolik hesap kullanılır." };

// ---------- Otopark Ek-1 (konut hariç; konut için mevcut hesap) ----------
const OTP = [ // [id, ad, birim adı, oran (birim başına 1 otopark), bb başına en az 1?]
  ["dukkan", "Dükkân, mağaza, banka", "emsale konu alan (m²)", 50, true],
  ["market", "Market, süpermarket", "alan (m²)", 40],
  ["avm", "Alışveriş merkezi", "alan (m²)", 35],
  ["buro", "Büro binası", "emsale konu alan (m²)", 50, true],
  ["sauna", "Sauna ve hamam", "alan (m²)", 35],
  ["otel45", "Otel (4 ve 5 yıldız)", "oda sayısı", 3],
  ["otel", "Otel (diğer)", "oda sayısı", 5],
  ["motel", "Motel", "oda sayısı", 1.25],
  ["hostel", "Hostel", "oda sayısı", 5],
  ["tatilkoy", "Tatil köyü", "oda sayısı", 4],
  ["apart", "Apart otel", "ünite sayısı", 2],
  ["pansiyon", "Pansiyon", "oda sayısı", 4],
  ["termal", "Termal tesis", "oda sayısı", 4],
  ["kamping", "Kamping", "ünite sayısı", 1],
  ["kirsal", "Kırsal turizm tesisi", "ünite sayısı", 4],
  ["eglence", "Gece kulübü, gazino, diskotek, düğün salonu, birahane", "alan (m²)", 20],
  ["kahve", "Bilardo salonu, internet kafe, kahvehane", "alan (m²)", 30],
  ["lokanta", "Lokanta, pastane, fırın ve diğer yeme içme", "alan (m²)", 30],
  ["konferans", "Konferans salonu, tiyatro, sinema", "oturma yeri", 10],
  ["kutuphane", "Kütüphane", "oturma yeri", 30],
  ["havuz", "Kapalı yüzme havuzu", "alan (m²) (veya 20 oturma yeri için 1)", 100],
  ["sporsalon", "Açık ve kapalı spor salonu", "oturma yeri", 20],
  ["fuar", "Fuar, kongre ve sergi merkezi", "kapasite (kişi)", 10],
  ["universite", "Üniversite ve yüksekokul", "alan (m²)", 200],
  ["okul", "İlk ve orta öğretim, özel okul, Kuran kursu, yaygın eğitim", "alan (m²)", 300],
  ["yurt", "Öğrenci yurdu, kreş", "alan (m²)", 400],
  ["huzurevi", "Huzurevi, yaşlı bakım ve rehabilitasyon merkezi", "alan (m²)", 300],
  ["yatakli", "Diğer yataklı kuruluşlar", "alan (m²)", 250],
  ["hastane", "Hastane", "alan (m²)", 85],
  ["birinci", "Birinci basamak sağlık kuruluşu", "alan (m²)", 125],
  ["ibadet", "İbadet yeri", "alan (m²)", 100],
  ["kamu", "Kamu kurum ve kuruluşu", "alan (m²)", 75],
  ["sanayi", "Sanayi, depolama, toptan ticaret", "alan (m²)", 200, true],
  ["endustri", "Endüstri bölgesi", "alan (m²)", 500],
  ["kucuksanayi", "Küçük sanayi tesisi", "alan (m²)", 125],
  ["otosanayi", "Oto sanayi sitesi", "alan (m²)", 40],
  ["toptanci", "Toptancı hali", "alan (m²)", 75],
  ["akaryakit", "Akaryakıt ve LPG istasyonu", "pompa + lift/kanal sayısı", 1],
  ["lunapark", "Lunapark ve benzeri", "alan (m²)", 50],
  ["rekreasyon", "Rekreasyon alanı", "alan (m²)", 300],
  ["caybahce", "Çay bahçesi", "alan (m²)", 50],
  ["acikspor", "Açık spor alanı", "alan (m²)", 75],
  ["acikhavuz", "Açık yüzme havuzu", "alan (m²)", 30],
  ["pazar", "Semt pazarı", "pazar alanı (m²)", 75],
];
const UMUMI_DISI = new Set(["sanayi", "endustri", "kucuksanayi", "otosanayi"]);

// ---------- Maliyet: 2026 Yapı Yaklaşık Birim Maliyetleri (RG 03.02.2026/33157) ----------
const YYBM = [
  ["I-A", 2600, "Basit tarım yapıları, gölgelik, ihata duvarı"], ["I-B", 3900, "Cam sera, padok, basit depo"], ["I-C", 4200, "Su deposu, ahır, istinat duvarı"], ["I-D", 4800, "Güneş enerjisi santrali"],
  ["II-A", 8100, "Genel depo, iskele, tarımsal endüstri yapısı"], ["II-B", 12500, "Hangar, kapalı pazar, geçici yapı"], ["II-C", 15100, "Bağ evi, bungalov, hafif sanayi"],
  ["III-A", 19800, "Üç kata kadar konut, kreş, akaryakıt istasyonu"], ["III-B", 21050, "Müstakil konut, ilk/ortaokul, apart otel, üç kata kadar ticari"], ["III-C", 23400, "Orta yükseklikte konut, lise, yurt, huzurevi"],
  ["IV-A", 26450, "Fakülte, AVM (25.000 m² altı), 1-2 yıldızlı otel"], ["IV-B", 33900, "Yüksek konut, banka, düğün salonu"], ["IV-C", 40500, "Adliye, küçük hastane, 3 yıldızlı otel"],
  ["V-A", 42350, "Eğitim-araştırma hastanesi, stadyum, kampüs"], ["V-B", 43850, "Orta ölçekli hastane, 4 yıldızlı otel"], ["V-C", 48750, "Opera, müze, kongre merkezi, restorasyon"], ["V-D", 53500, "Havalimanı terminali, 5 yıldızlı otel, şehir hastanesi"], ["V-E", 103500, "Rüzgâr enerjisi santrali"],
];
const YYBM_Q = { ref: "2026 Yılı Yapı Yaklaşık Birim Maliyetleri Tebliği (RG 03.02.2026, 33157)", href: TEBLIG, title: "", text: "Birim maliyetler KDV hariç; %15 genel gider ve %10 yüklenici kârı dâhildir. Arsa bedeli, çevre düzenlemesi ve altyapı giderleri dâhil değildir. Sınıf örnekleri kısaltılmıştır; yapınızın sınıfını tebliğdeki listeden kontrol edin." };
// Mimarlık hizmetleri aşamaları (Mimarlar Odası Mimarlık Hizmetleri Şartnamesi, hizmet bölümü oranları)
const ASAMA = [["Hazırlık ve ön etüt", 5, 1], ["Ön proje", 15, 1], ["Kesin proje", 20, 0], ["Uygulama projesi", 30, 1], ["Sistem ve montaj detayları", 10, 1], ["İmalat detayları", 10, 0], ["Teknik şartnameler", 5, 0], ["Metraj", 3, 0], ["Keşif ve maliyet analizi", 2, 0]];
const KAPSAM = [["tam", "Tam hizmet (%100)"], ["ruhsat", "Ruhsat + uygulama (hazırlık, ön, kesin, uygulama, sistem detayları: %80)"], ["zorunlu", "Yalnız zorunlu aşamalar (%60)"]];
const kapsamAsama = (k) => ASAMA.filter(([, , z], i) => k === "tam" || (k === "zorunlu" ? z : i <= 4));
const BEDEL_Q = { ref: "Mimarlar Odası, Mimarlık Hizmetleri Şartnamesi ve En Az Bedel Tarifesi", href: "https://www.mimarlarodasi.org.tr/", title: "", text: "Hizmet bedeli = Yapı yaklaşık birim maliyeti × yapı yaklaşık alanı × sınıf ücret oranı (SÜO) × hizmet bölümü oranı × hizmet dalı oranı × bölge katsayısı × zorluk katsayısı. SÜO, yapı alanı ve sınıfına göre Odanın tablosundan okunur (ara değerler enterpolasyonla). Aşama oranları: hazırlık 5, ön proje 15, kesin proje 20, uygulama 30, sistem ve montaj detayları 10, imalat detayları 10, teknik şartname 5, metraj 3, keşif 2 (toplam 100). Zorunlu aşamalar toplamı 60." };
// Mimarlar Odası en az bedel tarifesi, Yapı Alanı Sınıf Ücret Oran Tablosu (%) — ara değerler doğrusal enterpolasyon
const SUO = [[50, [4.73, 5.29, 5.85, 6.41, 6.97]], [100, [4.64, 5.2, 5.76, 6.32, 6.88]], [200, [4.46, 5.02, 5.58, 6.14, 6.7]], [300, [4.28, 4.84, 5.4, 5.96, 6.52]], [500, [3.92, 4.48, 5.04, 5.6, 6.16]], [750, [3.47, 4.03, 4.59, 5.15, 5.71]], [1000, [3.02, 3.58, 4.14, 4.7, 5.26]], [1500, [2.82, 3.34, 3.85, 4.37, 4.88]], [2000, [2.62, 3.09, 3.56, 4.04, 4.5]], [3000, [2.33, 2.74, 3.14, 3.55, 3.95]], [5000, [2, 2.31, 2.62, 2.93, 3.24]], [7500, [1.8, 2.07, 2.32, 2.59, 2.84]], [10000, [1.69, 1.91, 2.15, 2.38, 2.61]], [15000, [1.49, 1.68, 1.87, 2.07, 2.27]], [20000, [1.34, 1.51, 1.67, 1.84, 2]], [30000, [1.1, 1.22, 1.35, 1.47, 1.61]], [50000, [0.85, 0.96, 1.05, 1.16, 1.28]], [80000, [0.67, 0.75, 0.83, 0.92, 1]]];
function suoTablo(sinif, alan) {
  const c = ["I", "II", "III", "IV", "V"].indexOf(String(sinif).split("-")[0]); if (c < 0 || !(alan > 0)) return 0;
  if (alan <= SUO[0][0]) return SUO[0][1][c];
  for (let i = 1; i < SUO.length; i++) { const [a1, v1] = SUO[i - 1], [a2, v2] = SUO[i]; if (alan <= a2) return Math.round((v1[c] + (v2[c] - v1[c]) * (alan - a1) / (a2 - a1)) * 1000) / 1000; }
  return SUO[SUO.length - 1][1][c];
}
function bedel({ sinif, alan, suo, kapsam, d, z }) {
  const y = YYBM.find((x) => x[0] === sinif); if (!(y && alan > 0)) return null;
  const suoT = suoTablo(sinif, alan); suo = suo > 0 ? suo : suoT; if (!(suo > 0)) return null;
  const as = kapsamAsama(kapsam), hbo = as.reduce((s, a) => s + a[1], 0);
  const tam = y[1] * alan * suo / 100 * (d || 1) * (z || 1), top = tam * hbo / 100;
  return { yybm: y[1], suo, suoT, maliyet: y[1] * alan, tam, top, hbo, asamalar: as.map(([n, o]) => [n, o, tam * o / 100]) };
}

// ---------- Hesaplayıcılar ----------
const yukSel = YUK.map(([id, n, k]) => [id, `${n} (${String(k).replace(".", ",")} m²/kişi)`]);
const sinifSel = SINIF.map(([id, n]) => [id, n]);
const YN = [["hayir", "Hayır"], ["evet", "Evet"]];
const EK_CALCS = [
  { id: "kyuku", g: "ta-yangin", t: "Kullanıcı yükü (kişi sayısı)", d: "Mekânın kullanımına göre yangın kaçış hesabına esas kişi sayısı.",
    f: [["kul", "Kullanım", "ofis", yukSel], ["alan", "Alan (m²)", 400], ["belli", "Kişi sayısı belliyse (isteğe bağlı)", 0]],
    q: () => [safeQ("yangin", "32", [0], "Yangın Y. md. 32/1"), EK5_Q],
    run: ({ kul, alan, belli }) => {
      const y = YUK.find((x) => x[0] === kul); if (!(alan > 0)) return null;
      const k = ceil(alan / y[2]), son = Math.max(k, Math.floor(belli || 0));
      return { rows: [["Katsayı", `${String(y[2]).replace(".", ",")} m²/kişi (${y[3] ? "net" : "brüt"} alan)`], ["Hesaplanan kişi", `${k} kişi`], ["Esas alınacak kişi", `${son} kişi`, "ok"]], sum: `${C.fmt(alan)} m² ${y[1].split(",")[0].toLowerCase()} → ${son} kişi` };
    }, note: "Farklı kullanımlı her mahali ayrı hesaplayıp toplayın. Sonucu kaçış genişliği hesabına girin." },
  { id: "kacis", g: "ta-yangin", t: "Kaçış genişliği ve uzaklığı", d: "Kişi sayısına göre kapı, merdiven ve koridor genişliği; en çok kaçış uzaklığı.",
    f: [["sinif", "Kullanım sınıfı", "apartman", sinifSel], ["kisi", "Kattaki toplam kullanıcı (kişi)", 60], ["yag", "Yağmurlama sistemi var mı?", "hayir", YN], ["yuksek", "Yüksek bina mı? (bina yük. > 21,50 m veya yapı yük. > 30,50 m)", "hayir", YN]],
    q: () => [safeQ("yangin", "32", [1, 2], "Yangın Y. md. 32/2-3"), safeQ("yangin", "33", [0, 1, 3], "Yangın Y. md. 33"), EK5_Q],
    run: ({ sinif, kisi, yag, yuksek }) => {
      const s = SINIF.find((x) => x[0] === sinif), n = Math.floor(kisi || 0); if (!(n > 0)) return null;
      const v = yag === "evet" ? 1 : 0, [dis, kapi, mer, kor] = s[4];
      const yolMin = n > 2000 ? 2.0 : n > 500 ? 1.5 : n >= 50 ? 1.0 : 0.8;
      const gen = (b, min) => Math.max(ceil(n / b) * 0.5, min);
      const mMin = Math.max(yuksek === "evet" ? 1.2 : 0.8, 0.8);
      return { rows: [
        ["Dışarı çıkış kapısı (toplam)", `${C.fmt(gen(dis, 0.8))} m`], ["Diğer kapılar (toplam)", `${C.fmt(gen(kapi, 0.8))} m`],
        ["Kaçış merdiveni (toplam)", `${C.fmt(gen(mer, mMin))} m`, "ok"], ["Koridor ve rampa (toplam)", `${C.fmt(gen(kor, 0.8))} m`],
        ["Bir kaçış yolunun en az genişliği", n >= 50 ? `${C.fmt(yolMin * 100, 0)} cm` : "80 cm"],
        ["En çok kaçış uzaklığı", `tek yön ${s[2][v]} m · iki yön ${s[3][v]} m`], ["Çıkmaz koridor en çok", `${s[5][v]} m`]],
        sum: `${n} kişi, ${s[1].toLowerCase()} → merdiven en az ${C.fmt(gen(mer, mMin))} m, tek yön ${s[2][v]} m` };
    }, note: "Toplam genişlik = kişi ÷ birim kişi × 0,50 m (yukarı yuvarlanır). Mekânlara hizmet veren koridorlar 110 cm'den, yüksek binalarda kaçış yolu ve merdivenler 120 cm'den dar olamaz. Çıkış sayısı için md. 34'e bakın." },
  { id: "yangindepo", g: "ta-yangin", t: "Yangın suyu deposu", d: "Tehlike sınıfı ve yağmurlama yüksekliğine göre en az depo hacmi (ön hesap).",
    f: [["sinif", "Tehlike sınıfı ve sistem", "ot1i", EK8.map(([id, n]) => [id, n])], ["h", "En alt ve en üst yağmurlama başlığı arası yükseklik (m)", 20]],
    q: () => [safeQ("yangin", "92", [2, 3], "Yangın Y. md. 92/3-4"), EK8_Q],
    run: ({ sinif, h }) => {
      const s = EK8.find((x) => x[0] === sinif); if (!(h >= 0)) return null;
      if (!s[2] || h > 45) return { rows: [["Sonuç", "Ek-8/A tablosu kullanılamaz: hidrolik hesap gerekir", "bad"]], sum: `${s[1]}, h ${C.fmt(h)} m → hidrolik hesap` };
      const v = s[2][h <= 15 ? 0 : h <= 30 ? 1 : 2];
      const sure = sinif === "dt" ? 30 : sinif === "yt" ? 90 : 60;
      return { rows: [["En az su deposu hacmi", `${v} m³`, "ok"], ["Tasarım süresi", `${sure} dakika`], ["Kademe", h <= 15 ? "h ≤ 15 m" : h <= 30 ? "15 < h ≤ 30 m" : "30 < h ≤ 45 m"]], sum: `${s[1]}, h ${C.fmt(h)} m → en az ${v} m³` };
    }, note: "Ön hesaptır. Hidrolik hesap yapılırsa onun sonucu esas alınır. Yalnız yangın dolabı olan yapılarda md. 92/6 uygulanır; bina tehlike sınıfını md. 19'a göre belirleyin." },

  { id: "kullanimsuyu", g: "ta-tesisat", t: "Kullanım suyu deposu", d: "Yapı türü ve bağımsız bölüm sayısına göre en az depo hacmi.",
    f: [["tur", "Yapı türü", "konut", [["konut", "Konut binası"], ["umumi", "Umumi bina veya yüksek yapı"], ["coky", "Çok yüksek yapı (bina yük. > 51,50 m veya yapı yük. > 60,50 m)"], ["diger", "Diğer binalar"]]], ["bb", "Bağımsız bölüm sayısı (konutta)", 14]],
    q: () => [safeQ("paiy", "36", [0, 1, 2, 3, 4, 5, 6], "PAİY md. 36"), safeQ("paiy", "4", [133], "PAİY md. 4 (aaaaa)")],
    run: ({ tur, bb }) => {
      let v = { umumi: 15, coky: 30, diger: 5 }[tur], ac = "";
      if (tur === "konut") { const n = Math.floor(bb || 0); v = 3 + Math.max(0, n - 10) * 0.5; ac = n > 10 ? `3 m³ + ${n - 10} × 0,50 m³` : "10 bağımsız bölüme kadar 3 m³"; }
      return { rows: [["En az su deposu hacmi", `${C.fmt(v)} m³`, "ok"], ["Hesap", ac || "Yönetmelikteki alt sınır"]], sum: `En az ${C.fmt(v)} m³ su deposu` };
    }, note: "Bu bir alt sınırdır. Günlük su ihtiyacı ve yangın söndürme sistemi daha büyük depo gerektirebilir. Cazibeli akım yoksa hidrofor zorunludur (md. 36/3)." },
  { id: "tuvalet", g: "ta-tesisat", t: "Tuvalet sayısı", d: "Umumi binalarda kişi sayısına göre en az tuvalet.",
    f: [["tur", "Bina türü", "buro", [["buro", "İş hanı, büro, AVM, çarşı, pasaj, mağaza, otel (25 kişiye 1)"], ["umumi", "Resmî bina, sinema, tiyatro ve diğer umumi binalar (50 kişiye 1)"]]], ["kisi", "Kişi sayısı (çalışan, müşteri, oturma veya yatak)", 120], ["ibadet", "İbadet yeri, dinlenme tesisi, park gibi umumi tuvalet mi?", "hayir", YN]],
    q: () => [safeQ("paiy", "48", [0, 1, 2], "PAİY md. 48")],
    run: ({ tur, kisi, ibadet }) => {
      const n = Math.floor(kisi || 0); if (!(n > 0)) return null;
      const top = Math.max(2, ceil(n / (tur === "buro" ? 25 : 50))), k = ceil(top / 2), e = ceil(top / 2), ala = ceil((k + e) / (ibadet === "evet" ? 2 : 3));
      return { rows: [["Toplam en az tuvalet", `${k + e} adet`, "ok"], ["Kadın / erkek", `${k} / ${e}`], ["Engelli tuvaleti", "en az 1 kadın + 1 erkek"], ["Alaturka taşlı en az", `${ala} adet`]], sum: `${n} kişi → ${k + e} tuvalet (${k} K, ${e} E) + engelli 1+1` };
    }, note: "Yeterli sayıda pisuar ve lavabo da konulur. Karma kullanımlı binalarda her kullanım ayrı hesaplanır (md. 48/4)." },

  { id: "rampa", g: "ta-olcu", t: "Rampa eğimi", d: "Rampanın çıkacağı yüksekliğe göre en çok eğim ve en az uzunluk.",
    f: [["h", "Rampanın çıkacağı yükseklik (cm)", 45]],
    q: () => [safeQ("paiy", "30", [11, 12, 13, 14, 15, 16], "PAİY md. 30/12"), safeQ("paiy", "30", [17], "PAİY md. 30/13")],
    run: ({ h }) => {
      if (!(h > 0)) return null;
      const [e, o] = h <= 15 ? [8, "1:12"] : h <= 50 ? [7, "1:14"] : h <= 100 ? [6, "1:16"] : [5, "1:20"];
      const L = h / e; // cm / % → m
      return { rows: [["En çok eğim", `%${e} (${o})`, "ok"], ["En az yatay uzunluk", `${C.fmt(L, 2)} m`], ["Küpeşte", "0,90 m ve 0,70 m yükseklikte iki düzey"]], sum: `${C.fmt(h, 0)} cm → en çok %${e}, en az ${C.fmt(L, 2)} m rampa` };
    }, note: "Uzun rampalarda ara sahanlık ve kenar korumaları TS 9111'e göre düzenlenir (md. 30/10)." },
  { id: "agac", g: "ta-olcu", t: "Ağaç sayısı", d: "Bahçede dikilmesi gereken en az ağaç.",
    f: [["parsel", "Parsel alanı (m²)", 800], ["taban", "Binanın zemine oturduğu alan (m²)", 280]],
    q: () => [safeQ("paiy", "23", [23], "PAİY md. 23/6")],
    run: ({ parsel, taban }) => {
      const b = (parsel || 0) - (taban || 0); if (!(parsel > 0 && b >= 0)) return null;
      const n = Math.floor(b / 30 + 1e-9);
      return { rows: [["Bahçe alanı", `${C.fmt(b)} m²`], ["En az ağaç", `${n} adet`, "ok"]], sum: `${C.fmt(b)} m² bahçe → ${n} ağaç` };
    }, note: "Konut, konut+ticaret, turizm, eğitim, ibadet, sağlık ve spor parsellerinde uygulanır. Parsel uygun değilse ağaçlar idarenin göstereceği kamu alanına dikilir." },
  { id: "kazi", g: "ta-olcu", t: "Kazı hacmi", d: "Kazı alanı ve kotlardan derinlik, hacim ve kamyon sayısı.",
    f: [["alan", "Kazı taban alanı (m²)", 400], ["mevcut", "Ortalama mevcut zemin kotu (m)", 102.4], ["taban", "Kazı taban kotu (m)", 96.9], ["kabarma", "Kabarma payı (%)", 25], ["kamyon", "Kamyon kapasitesi (m³)", 16]],
    q: () => [{ ref: "Yöntem notu", href: "#araclar", title: "", text: "Hacim = alan × (mevcut kot − taban kotu). Kabarma payı zemin türüne göre değişir (yumuşak zeminde yaklaşık %15-30, kayada daha fazla); bu değer PlanNot varsayımıdır ve zemin etüdüyle teyit edilmelidir." }],
    run: ({ alan, mevcut, taban, kabarma, kamyon }) => {
      const dz = (mevcut || 0) - (taban || 0); if (!(alan > 0 && dz > 0)) return null;
      const V = alan * dz, Vk = V * (1 + (kabarma || 0) / 100);
      return { rows: [["Kazı derinliği", `${C.fmt(dz, 2)} m`], ["Kaba kazı hacmi", `${C.fmt(V, 0)} m³`, "ok"], ["Kabarmış hacim", `${C.fmt(Vk, 0)} m³`], ["Kamyon seferi", kamyon > 0 ? `${ceil(Vk / kamyon)} sefer` : "—"]], sum: `${C.fmt(dz, 2)} m derinlik → ${C.fmt(V, 0)} m³ kazı` };
    }, note: "Şev ve iksa payı hesaba katılmamıştır." },

  { id: "otoparkek1", g: "ta-olcu", t: "Otopark (tüm kullanımlar)", d: "Otopark Yönetmeliği Ek-1'deki konut dışı bütün kullanımlar; elektrikli, engelli, bisiklet payı.",
    f: [["kul", "Kullanım", "buro", OTP.map(([id, n, b]) => [id, `${n}, ${b}`])], ["deger", "Hesap birimi değeri (alan, oda, oturma yeri…)", 1200], ["bb", "Bağımsız bölüm sayısı (gerekiyorsa)", 0], ["yatak", "Hastanede yatak sayısı (isteğe bağlı)", 0]],
    q: () => [safeQ("otopark", "8", [0, 1, 2, 3], "Otopark Yön. md. 8"), safeQ("otopark", "4", [30, 31], "Otopark Yön. md. 4"), safeQ("otopark", "5", [22], "Otopark Yön. md. 5"), { ref: "Otopark Yönetmeliği Ek-1 (resmî ek, docx)", href: OTOPARK_EK, title: "", text: "Kullanım çeşitlerine göre en az otopark miktarları. Kesirli sonuç bir üst sayıya tamamlanır. Belediye meclisi bu sayıları artırabilir." }],
    run: ({ kul, deger, bb, yatak }) => {
      const o = OTP.find((x) => x[0] === kul); if (!(deger > 0)) return null;
      let n = ceil(deger / o[3]);
      if (kul === "akaryakit") return { rows: [["En az otopark alanı", `${C.fmt(Math.floor(deger) * 150)} m²`, "ok"], ["Hesap", `${Math.floor(deger)} × 150 m²`]], sum: `${Math.floor(deger)} pompa/lift → ${C.fmt(Math.floor(deger) * 150)} m² otopark alanı` };
      const ek = [];
      if (kul === "hastane" && yatak > 0) { const y = Math.floor(yatak) * 2; ek.push(["Yatak hesabı (2 × yatak)", `${y} araç`]); n = Math.max(n, y); }
      if (o[4] && bb > 0) n = Math.max(n, Math.floor(bb));
      const avm = kul === "avm", ev = n >= 20 || avm ? Math.max(1, ceil(n * (avm ? 0.10 : 0.05))) : 0, eng = UMUMI_DISI.has(kul) ? 0 : Math.max(1, ceil(n / 20));
      return { rows: [["En az otopark", `${n} araç`, "ok"], ...ek, ["Elektrikli araca uygun", ev ? `en az ${ev} (${avm ? "%10" : "%5"})` : "20 altında aranmaz"], ["Engelli park yeri", eng ? `en az ${eng} (her 20'de 1)` : "umumi binalarda aranır"], ["Bisiklet ve motosiklet", "otopark alanının en az %1'i kadar ilave alan"]],
        sum: `${o[1]}: ${C.fmt(deger)} ${o[2].split(" (")[0]} → ${n} otopark` };
    }, note: "Konut için Hesapla › Otopark ihtiyacı aracını kullanın. Karma yapılarda her kullanımı ayrı hesaplayıp toplayın (md. 8/5). Akaryakıt istasyonunda pompa ve lift/kanal başına 150 m² otopark alanı ayrılır." },
  { id: "siginakek", g: "ta-olcu", t: "Sığınak (tüm yapılar)", d: "Konut, konaklama ve diğer kullanımlarda sığınak gerekip gerekmediği ve alanı (2025 değişikliğiyle).",
    f: [["tur", "Yapı türü", "karma", [["konut", "Yalnız konut"], ["karma", "Konut + konut dışı (karma)"], ["diger", "Yalnız konut dışı"], ["resmi", "Resmî bina"], ["konaklama", "Yurt, otel, koğuş"], ["bakim", "Bakımevi, yataklı sağlık tesisi"]]], ["o1", "1 odalı konut sayısı", 0], ["o2", "2 odalı konut sayısı", 4], ["o3", "3+ odalı konut sayısı", 6], ["emsal", "Konut dışı emsale konu alan (m²)", 600], ["toplam", "Binanın toplam emsale konu alanı (m²)", 1800], ["yatak", "Yatak sayısı (konaklama, bakım)", 0]],
    q: () => [safeQ("siginak", "7", [2, 3, 4, 5, 6, 7], "Sığınak Yön. md. 7"), safeQ("siginak", "8", [2, 3, 6, 8, 10], "Sığınak Yön. md. 8")],
    run: ({ tur, o1, o2, o3, emsal, toplam, yatak }) => {
      const bb = Math.floor(o1 || 0) + Math.floor(o2 || 0) + Math.floor(o3 || 0), y = Math.floor(yatak || 0);
      let muaf = "";
      if (tur === "konut" && bb < 10) muaf = "10'dan az bağımsız bölümlü konut (md. 7/a)";
      if (tur === "diger" && emsal < 1500) muaf = "Emsale konu alanı 1500 m²'den az konut dışı yapı (md. 7/b)";
      if (tur === "resmi" && emsal < 1000) muaf = "Emsale konu alanı 1000 m²'den az resmî bina (md. 7/b)";
      if (tur === "karma" && bb < 10 && toplam < 1500) muaf = "Konut 10'dan az ve toplam emsal alanı 1500 m²'den az karma yapı (md. 7/c)";
      if (tur === "konaklama" && y <= 50) muaf = "50 ve daha az yataklı konaklama tesisi (md. 7/ç)";
      if (tur === "bakim" && y <= 25) muaf = "25 ve daha az yataklı bakımevi veya sağlık tesisi (md. 7/ç)";
      if (muaf) return { rows: [["Sonuç", "Sığınak aranmaz", "ok"], ["Gerekçe", muaf]], sum: "Sığınak aranmaz" };
      let kisi = 0;
      if (tur === "konut" || tur === "karma") kisi += 2 * Math.floor(o1 || 0) + 3 * Math.floor(o2 || 0) + 4 * Math.floor(o3 || 0);
      if (tur === "karma" || tur === "diger" || tur === "resmi") kisi += ceil((emsal || 0) / 20);
      if (tur === "konaklama" || tur === "bakim") kisi += ceil(y * 1.2);
      if (!(kisi > 0)) return null;
      const wc = Math.floor(kisi / 100) + (kisi % 100 > 50 ? 1 : 0);
      return { rows: [["Sığınak kişi sayısı", `${kisi} kişi`], ["En az net sığınak alanı", `${kisi} m²`, "ok"], ["Tuvalet ve lavabo", wc ? `${wc} kadın + ${wc} erkek` : "aranmaz (100 kişi altı)"], ["Mutfak nişi", kisi > 100 ? "en az 2,30 m²" : "aranmaz"], ["Çıkış", kisi > 100 ? "iki çıkış zorunlu" : "bir çıkış, dik açı dönüşlü demir kapı"], ["İç yükseklik", "en az 2,40 m"]],
        sum: `${kisi} kişi → en az ${kisi} m² sığınak` };
    }, note: "Konut dışı alanda kişi = emsale konu alan ÷ 20; konaklama ve bakımda yatak × 1,2. Eğitim yapılarında atölye, spor ve salon alanları hesaba katılmaz." },

  { id: "maliyet", g: "ta-maliyet", t: "Yaklaşık yapı maliyeti", d: "Yapı sınıfı ve alana göre 2026 resmî birim maliyetiyle toplam maliyet.",
    f: [["sinif", "Yapı sınıfı", "III-C", YYBM.map(([k, v, o]) => [k, `${k} · ${v.toLocaleString("tr-TR")} TL/m² · ${o}`])], ["alan", "Toplam inşaat alanı (m²)", 2400], ["kdv", "KDV oranı (%)", 20]],
    q: () => [YYBM_Q],
    run: ({ sinif, alan, kdv }) => {
      const y = YYBM.find((x) => x[0] === sinif); if (!(alan > 0)) return null;
      const m = y[1] * alan;
      return { rows: [["Birim maliyet", `${y[1].toLocaleString("tr-TR")} TL/m²`], ["Yaklaşık maliyet (KDV hariç)", tl(m), "ok"], ["KDV dahil", tl(m * (1 + (kdv || 0) / 100))]], sum: `${sinif}, ${C.fmt(alan, 0)} m² → ${tl(m)} (KDV hariç)` };
    }, note: "Resmî birim maliyet; harç, proje ve denetim bedeli hesabında kullanılır. Piyasa yapım maliyeti farklı olabilir." },
  { id: "projebedeli", g: "ta-maliyet", t: "Mimari proje bedeli", d: "Mimarlar Odası formülüyle en az bedel ve aşama dağılımı; teklife dönüştürülebilir.",
    f: [["sinif", "Yapı sınıfı", "III-C", YYBM.map(([k, v]) => [k, `${k} · ${v.toLocaleString("tr-TR")} TL/m²`])], ["alan", "Yapı yaklaşık alanı (m²)", 2400], ["suo", "SÜO (%), 0 = Oda tablosundan", 0], ["kapsam", "Hizmet kapsamı", "tam", KAPSAM], ["d", "Bölge katsayısı", 1], ["z", "Zorluk katsayısı", 1]],
    q: () => [BEDEL_Q, YYBM_Q],
    run: (v) => {
      const b = bedel(v); if (!b) return null;
      return { rows: [["Yaklaşık yapı maliyeti", tl(b.maliyet)], ["Sınıf ücret oranı", `%${C.fmt(b.suo, 3)}${v.suo > 0 ? " (elle)" : " (tablodan)"}`], ["Tam hizmet bedeli", tl(b.tam)], [`Seçilen kapsam (%${b.hbo})`, tl(b.top), "ok"], ...b.asamalar.map(([n, o, t]) => [`${n} (%${o})`, tl(t)])],
        sum: `${v.sinif}, ${C.fmt(v.alan, 0)} m², SÜO %${C.fmt(b.suo, 3)} → ${tl(b.top)} (KDV hariç)` };
    }, note: "SÜO, Mimarlar Odası en az bedel tarifesindeki tablodan yapı alanı ve sınıfına göre enterpolasyonla bulunur; Odanın güncel tarifesi farklıysa elle girin. Bulunan değer en az bedeldir; KDV hariçtir. Sonucu Proje takibinde teklife dönüştürebilirsiniz." },
];
const EK_GROUPS = [["ta-yangin", "Yangın ve güvenlik"], ["ta-tesisat", "Su ve tesisat"], ["ta-olcu", "Ölçü, otopark ve sığınak"], ["ta-maliyet", "Maliyet ve proje bedeli"]];

// ---------- İhtiyaç programı (konut) ----------
// min: PAİY md. 29 (yalnız ilgili piyesler); oneri: PlanNot varsayımı (mimarın teyidiyle).
const PIY = { oturma: [12, "PAİY 29/1: 1 oturma odası, dar kenar 3,00 m, en az 12 m²"], yatak: [9, "PAİY 29/1: 1 yatak odası, dar kenar 2,50 m, en az 9 m²"], yatakx: [null, "PAİY'de ikinci ve sonraki yatak odaları için asgari ölçü yok; ilk yatak odasının asgarisi (9 m²) referans alınabilir"], mutfak: [3.3, "PAİY 29/1: mutfak veya yemek pişirme yeri, dar kenar 1,50 m, en az 3,30 m²"], banyo: [3, "PAİY 29/1: banyo, dar kenar 1,50 m, en az 3,00 m²"], wc: [1.2, "PAİY 29/1: tuvalet, dar kenar 1,00 m, en az 1,20 m²"], birlesik: [4.2, "PAİY 29/2 ve 29/4: 3 ve daha az odalı konutta banyo ile tuvalet birleşebilir; alan iki asgarinin toplamı (3,00 + 1,20)"], stu: [21, "PAİY 29/4: oda ile mutfak nişi aynı mekânda ise asgari alanlar toplanır (12 + 9; mutfak nişi ayrıca 3,30)"] };
const KONUT = [
  ["1+0", "Stüdyo (1+0)", 0, [["Oda (oturma + yatak)", "stu", 1, 24], ["Mutfak nişi", "mutfak", 1, 5], ["Banyo + WC", "birlesik", 1, 4.5], ["Antre", null, 1, 3]]],
  ["1+1", "1+1", 1, [["Salon", "oturma", 1, 20], ["Yatak odası", "yatak", 1, 12], ["Mutfak", "mutfak", 1, 7], ["Banyo + WC", "birlesik", 1, 5], ["Antre ve hol", null, 1, 5]]],
  ["2+1", "2+1", 2, [["Salon", "oturma", 1, 24], ["Ebeveyn yatak odası", "yatak", 1, 14], ["Yatak odası", "yatakx", 1, 11], ["Mutfak", "mutfak", 1, 9], ["Banyo + WC", "birlesik", 1, 5], ["Antre ve hol", null, 1, 7]]],
  ["3+1", "3+1", 3, [["Salon", "oturma", 1, 26], ["Ebeveyn yatak odası", "yatak", 1, 14], ["Yatak odası", "yatakx", 2, 11], ["Mutfak", "mutfak", 1, 10], ["Banyo", "banyo", 1, 5], ["Ebeveyn banyosu", "banyo", 1, 4], ["Misafir WC", "wc", 1, 2], ["Antre, hol ve koridor", null, 1, 9], ["Kiler / depo", null, 1, 2]]],
  ["4+1", "4+1", 4, [["Salon", "oturma", 1, 30], ["Ebeveyn yatak odası", "yatak", 1, 15], ["Yatak odası", "yatakx", 3, 11], ["Mutfak", "mutfak", 1, 12], ["Banyo", "banyo", 1, 5], ["Ebeveyn banyosu", "banyo", 1, 4.5], ["WC", "wc", 1, 2], ["Antre, hol ve koridor", null, 1, 11], ["Kiler / depo", null, 1, 3]]],
  ["5+1", "5+1", 5, [["Salon", "oturma", 1, 34], ["Ebeveyn yatak odası", "yatak", 1, 16], ["Yatak odası", "yatakx", 4, 11], ["Mutfak", "mutfak", 1, 13], ["Banyo", "banyo", 1, 5.5], ["Ebeveyn banyosu", "banyo", 1, 5], ["WC", "wc", 1, 2], ["Antre, hol ve koridor", null, 1, 13], ["Kiler / depo", null, 1, 3]]],
  ["dubleks", "Dubleks (3+1, iki kat)", 3, [["Salon", "oturma", 1, 28], ["Ebeveyn yatak odası", "yatak", 1, 15], ["Yatak odası", "yatakx", 2, 11], ["Mutfak", "mutfak", 1, 11], ["Banyo", "banyo", 1, 5], ["Ebeveyn banyosu", "banyo", 1, 4.5], ["WC (giriş katı)", "wc", 1, 2], ["İç merdiven (iki katta)", null, 2, 5], ["Antre, hol ve koridor", null, 1, 11]]],
  ["villa", "Müstakil ev / villa (4+1)", 4, [["Salon", "oturma", 1, 36], ["Ebeveyn yatak odası", "yatak", 1, 18], ["Yatak odası", "yatakx", 3, 12], ["Mutfak", "mutfak", 1, 14], ["Banyo", "banyo", 1, 5.5], ["Ebeveyn banyosu", "banyo", 1, 6], ["WC", "wc", 1, 2], ["İç merdiven (iki katta)", null, 2, 5], ["Antre, hol ve koridor", null, 1, 14], ["Teknik hacim / çamaşır", null, 1, 5], ["Kapalı garaj (1 araç)", null, 1, 18]]],
];
function program(tip, duvar, hedef) {
  const k = KONUT.find((x) => x[0] === tip); if (!k) return null;
  const rows = k[3].map(([ad, p, n, o]) => { const m = p ? PIY[p][0] : null; return { ad, n, min: m, oneri: o, top: o * n, kaynak: p ? PIY[p][1] : /hol|koridor/i.test(ad) ? "PAİY'de asgari alan yok; hol ve koridor genişliği en az 1,20 m (md. 29/3)" : "PAİY'de asgari ölçü yok; PlanNot önerisi", resmi: !!(p && m) }; });
  const net = rows.reduce((s, r) => s + r.top, 0), minNet = rows.reduce((s, r) => s + (r.min || 0) * r.n, 0), brut = net * (1 + duvar / 100);
  return { k, rows, net, minNet, brut, resmi: rows.filter((r) => r.resmi).length, hedef, balkon: net * 0.2 };
}

// ---------- Proje takibi ----------
const PJ_ASAMA = ["Künye ve hazırlık", "Ön proje", "Kesin proje", "Ruhsat dosyası", "Uygulama projesi", "Detaylar", "Yapım (şantiye)", "İskân"];
const DURUM = [["bekliyor", "Başlamadı"], ["suruyor", "Sürüyor"], ["tamam", "Tamamlandı"]];
const projeler = () => C.store.get("plannot.projeler", []);
const saveProjeler = (l) => C.store.set("plannot.projeler", l);
const proje = (id) => projeler().find((p) => p.id === id);
const updProje = (id, fn) => { const l = projeler(), p = l.find((x) => x.id === id); if (!p) return; fn(p); p.updatedAt = new Date().toISOString(); saveProjeler(l); };
const ofis = () => C.store.get("plannot.ofis", { ad: "", logo: "", adres: "", tel: "", eposta: "" });

// ---------- Görünümler ----------
const esc = (s) => C.esc(s);
const sel = (name, opts, v) => `<select name="${name}">${opts.map(([ov, ol]) => `<option value="${esc(ov)}"${String(ov) === String(v) ? " selected" : ""}>${esc(ol)}</option>`).join("")}</select>`;
const TABS = [["", "Hesaplar"], ["program", "İhtiyaç programı"], ["sozluk", "İmar sözlüğü"], ["proje", "Proje takibi"]];
const tabs = (cur) => `<div class="tabs scroll">${TABS.map(([k, n]) => `<a href="#araclar${k ? "-" + k : ""}"${k === cur ? ' class="on"' : ""}>${n}</a>`).join("")}</div>`;
let SOZ = null, sozQ = "", sozK = "";

function vHesaplar() {
  if (!C.M.yangin) { C.ensure("yangin").then(() => location.hash.startsWith("#araclar") && C.render()); }
  return `<main class="wrap"><h1>Tasarım Araçları</h1><p class="lead">Proje tasarlarken gereken ön hesaplar: yangın, su, tuvalet, rampa, otopark, sığınak, maliyet ve proje bedeli. Her hesabın altında dayanak metin var; metinler en son ${KONTROL} tarihinde kontrol edildi.</p>
    ${tabs("")}
    <div class="scroll tabs">${EK_GROUPS.map(([g, n]) => `<a href="#araclar" data-go="g-${g}">${esc(n)}</a>`).join("")}</div>
    ${EK_GROUPS.map(([g, n]) => `<h2 class="gh" id="c-g-${g}">${esc(n)}</h2><div class="calcs">${EK_CALCS.filter((c) => c.g === g).map((c) => C.calcCard(c)).join("")}</div>`).join("")}
    <p class="small" style="margin-top:28px">İmar, yapı ve kentsel dönüşüm hesapları <a href="#hesapla">Hesapla</a> sayfasında.</p></main>`;
}

function vProgram() {
  const s = C.store.get("plannot.program", { tip: "3+1", duvar: 15, hedef: "" });
  const r = program(s.tip, Number(s.duvar) || 0, Number(s.hedef) || 0);
  const sig = r.hedef ? r.hedef - r.brut : null;
  return `<main class="wrap"><h1>İhtiyaç programı</h1><p class="lead">Konut tipini seçin; oda listesi, yönetmelikteki en az ölçüler ve önerilen alanlarla çıksın. Hedef brüt alanı girerseniz programın sığıp sığmadığını görürsünüz.</p>
    ${tabs("program")}
    <form id="prg" class="card" style="margin-top:20px"><div class="fields">
      <label>Konut tipi${sel("tip", KONUT.map(([id, n]) => [id, n]), s.tip)}</label>
      <label>Duvar payı (%)<input name="duvar" type="number" inputmode="decimal" step="any" min="0" value="${esc(s.duvar)}"></label>
      <label>Hedef brüt alan (m², isteğe bağlı)<input name="hedef" type="number" inputmode="decimal" step="any" min="0" value="${esc(s.hedef)}"></label></div></form>
    <section class="card" style="margin-top:16px"><h2>${esc(r.k[1])} programı</h2>
      <div class="scroll"><table class="t"><thead><tr><th>Mahal</th><th>Adet</th><th>En az (m²)</th><th>Önerilen (m²)</th><th>Toplam önerilen</th><th>Dayanak</th></tr></thead><tbody>
      ${r.rows.map((x) => `<tr><td><b>${esc(x.ad)}</b></td><td>${x.n}</td><td>${x.min ? C.fmt(x.min) : "—"}</td><td>${C.fmt(x.oneri)}</td><td>${C.fmt(x.top)}</td><td class="small">${x.resmi ? '<span class="tag resmi">Yönetmelik</span> ' : '<span class="tag aktif">Öneri</span> '}${esc(x.kaynak)}</td></tr>`).join("")}
      </tbody></table></div>
      <dl class="res"><div><dt>Yönetmelik asgarisi (net)</dt><dd>${C.fmt(r.minNet)} m²</dd></div><div><dt>Önerilen toplam (net)</dt><dd>${C.fmt(r.net)} m²</dd></div><div><dt>Duvar payı</dt><dd>%${C.fmt(Number(s.duvar) || 0)}</dd></div><div class="ok"><dt>Önerilen brüt alan</dt><dd>${C.fmt(r.brut)} m²</dd></div>
      <div><dt>Emsal dışı balkon (en çok)</dt><dd>${C.fmt(r.balkon)} m²</dd></div>${sig != null ? `<div class="${sig >= 0 ? "ok" : "bad"}"><dt>Hedef alana göre</dt><dd>${sig >= 0 ? `${C.fmt(sig)} m² boşluk var` : `${C.fmt(-sig)} m² aşıyor`}</dd></div>` : ""}</dl>
      <p class="small" style="margin-top:12px">${r.resmi}/${r.rows.length} mahal yönetmelikteki bir asgari ölçüye dayanıyor. "Öneri" değerler PlanNot varsayımıdır; projeye uygulamadan önce mimar tarafından teyit edilmelidir. Brüt alan, PAİY md. 4'teki bağımsız bölüm brüt alanıdır (dış duvarlar dahil, balkon ve ortak alan payı hariç).</p>
      ${C.quotesHtml([safeQ("paiy", "29", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], "PAİY md. 29"), safeQ("paiy", "22", [15], "PAİY md. 22/1-l (balkon)")])}
      <div class="row" style="margin-top:14px"><button class="btn" data-ek="prgpdf">PDF indir</button><button class="btn ghost" data-ek="prgcsv">Excel (CSV) indir</button><a class="btn ghost" href="#araclar" data-go="kullanimsuyu">Su deposu</a><a class="btn ghost" href="#hesapla" data-go="otopark">Otopark</a><span class="small" id="prgst"></span></div></section>
    <p class="small" style="margin-top:20px">Sırada: ofis, okul, yurt, otel ve sağlık yapıları için resmî standartlara dayalı programlar.</p></main>`;
}

function vSozluk() {
  if (!SOZ) { fetch("data/sozluk.json").then((r) => r.json()).then((j) => { SOZ = j; if (location.hash.startsWith("#araclar-sozluk")) C.render(); }); return `<main class="wrap"><h1>İmar sözlüğü</h1>${tabs("sozluk")}<p class="loading">Yükleniyor…</p></main>`; }
  const kats = [...new Set(SOZ.map((x) => x.k))];
  return `<main class="wrap"><h1>İmar sözlüğü</h1><p class="lead">${SOZ.length} terim, tanımları doğrudan kanun ve yönetmeliklerden. Her terimin yanında hangi metinde tanımlandığı yazar.</p>
    ${tabs("sozluk")}
    <div class="row" style="margin-top:18px"><input id="sozq" placeholder="Terim ara (ör. emsal, çekme, asma kat)" value="${esc(sozQ)}" aria-label="Terim ara"><label class="inl">Konu${sel("sozk", [["", "Tümü"], ...kats.map((k) => [k, k])], sozK)}</label></div>
    <div id="sozl"></div></main>`;
}
function sozListe() {
  const el = document.getElementById("sozl"); if (!el || !SOZ) return;
  const q = C.norm(sozQ.trim()), k = sozK;
  const l = SOZ.filter((x) => (!k || x.k === k) && (!q || C.norm(x.t).includes(q) || (q.length > 3 && C.norm(x.d).includes(q))));
  l.sort((a, b) => (q ? (C.norm(b.t).startsWith(q) - C.norm(a.t).startsWith(q)) : 0));
  const docName = (key) => C.doc(key)?.short || key;
  el.innerHTML = `<p class="small" style="margin-top:14px">${l.length} terim</p><dl class="soz">${l.slice(0, 200).map((x) => `<div class="card"><dt><b>${esc(x.t)}</b> <span class="tag aktif">${esc(x.k)}</span></dt><dd>${esc(x.d)}<br><span class="small">Tanım: ${x.r.map(([d, id]) => `<a href="#m-${esc(d)}-${esc(id)}">${esc(docName(d))} md. ${esc(id)}</a>`).join(" · ")}</span></dd></div>`).join("")}</dl>${l.length > 200 ? `<p class="small">İlk 200 terim gösteriliyor; aramayı daraltın.</p>` : ""}`;
}

function vProjeListe() {
  const l = projeler();
  return `<main class="wrap"><h1>Proje takibi</h1><p class="lead">Her proje için künye, aşamalar, bağlı hesaplar, müşteri onayları, teklif ve tahsilat tek yerde. Kayıtlar bu tarayıcıda tutulur.</p>
    ${tabs("proje")}
    <form id="pjyeni" class="card" style="margin-top:20px"><h2>Yeni proje</h2><div class="fields" style="margin-top:12px">
      <label>Proje adı<input name="ad" required placeholder="ör. Moda konut"></label><label>Müşteri (işveren)<input name="musteri"></label>
      <label>Tür${sel("tur", [["musteri", "Müşteri işi"], ["yarisma", "Yarışma"], ["kendi", "Kendi işi"]], "musteri")}</label><label>İl / ilçe<input name="yer" placeholder="İstanbul / Kadıköy"></label></div>
      <div class="row" style="margin-top:12px"><button class="btn">Projeyi aç</button></div></form>
    ${l.length ? `<div class="grid" style="margin-top:20px">${l.map((p) => { const t = p.asamalar.filter((a) => a.durum === "tamam").length, s = p.asamalar.find((a) => a.durum === "suruyor"); return `<a class="card" href="#araclar-proje-${esc(p.id)}"><b>${esc(p.ad)}</b><span>${esc(p.musteri || "Müşteri yok")} · ${esc(p.yer || "")}<br>${t}/${p.asamalar.length} aşama tamam${s ? ` · şimdi: ${esc(s.ad)}` : ""}</span></a>`; }).join("")}</div>` : `<p class="empty" style="margin-top:20px">Henüz proje yok. İlk projenizi açın.</p>`}
    <section class="card" style="margin-top:28px"><h2>Ofis bilgileri</h2><p class="small">Teklif PDF'inin başında görünür.</p>
      <form id="ofisf" class="fields" style="margin-top:12px"><label>Ofis adı<input name="ad" value="${esc(ofis().ad)}"></label><label>Telefon<input name="tel" value="${esc(ofis().tel)}"></label><label>E-posta<input name="eposta" value="${esc(ofis().eposta)}"></label><label>Adres<input name="adres" value="${esc(ofis().adres)}"></label>
      <label>Logo (PNG veya JPG)<input type="file" accept="image/png,image/jpeg" id="logof"></label><div>${ofis().logo ? `<img src="${ofis().logo}" alt="Ofis logosu" style="max-height:56px;margin-top:22px">` : ""}</div></form>
      <div class="row" style="margin-top:12px"><button class="btn ghost" data-ek="ofiskaydet">Kaydet</button><span class="small" id="ofisst"></span></div></section></main>`;
}

function vProje(id) {
  const p = proje(id); if (!p) return `<main class="wrap"><h1>Proje bulunamadı</h1><p><a href="#araclar-proje">Projelere dön</a></p></main>`;
  const calcs = C.store.get("plannot.calcs", []).filter((c) => c.project === p.ad);
  const tk = p.teklif, th = p.tahsilat || [], alinan = th.filter((x) => x.alindi).reduce((s, x) => s + x.tutar, 0), bek = th.reduce((s, x) => s + x.tutar, 0) - alinan;
  const em = p.alan && p.kaks ? p.alan * p.kaks : 0;
  return `<main class="wrap"><p class="crumb"><a href="#araclar-proje">Proje takibi</a> /</p><h1>${esc(p.ad)}</h1><p class="lead">${esc(p.musteri || "")}${p.yer ? " · " + esc(p.yer) : ""}</p>
    <div class="scroll tabs"><a href="#araclar-proje-${esc(id)}" data-go="pj-kunye">Künye</a><a href="#araclar-proje-${esc(id)}" data-go="pj-asama">Aşamalar</a><a href="#araclar-proje-${esc(id)}" data-go="pj-hesap">Hesaplar</a><a href="#araclar-proje-${esc(id)}" data-go="pj-onay">Onaylar</a><a href="#araclar-proje-${esc(id)}" data-go="pj-teklif">Teklif</a><a href="#araclar-proje-${esc(id)}" data-go="pj-tahsilat">Tahsilat</a></div>

    <section class="card calc" id="c-pj-kunye" style="margin-top:20px"><h2>Künye</h2><form id="pjkunye" data-id="${esc(id)}" class="fields" style="margin-top:12px">
      ${[["ad", "Proje adı", p.ad], ["musteri", "Müşteri", p.musteri], ["yer", "İl / ilçe", p.yer], ["adaparsel", "Ada / parsel", p.adaparsel], ["alan", "Parsel alanı (m²)", p.alan, 1], ["kaks", "KAKS (emsal)", p.kaks, 1], ["taks", "TAKS", p.taks, 1], ["insaat", "Toplam inşaat alanı (m²)", p.insaat, 1]].map(([k, l, v, num]) => `<label>${l}<input name="${k}"${num ? ' type="number" step="any" min="0" inputmode="decimal"' : ""} value="${esc(v ?? "")}"></label>`).join("")}
      <label>Yapı sınıfı${sel("sinif", YYBM.map(([k, , o]) => [k, `${k} · ${o}`]), p.sinif || "III-C")}</label></form>
      <div class="row" style="margin-top:12px"><button class="btn ghost" data-ek="kunyekaydet" data-id="${esc(id)}">Kaydet</button><span class="small" id="kst"></span></div>
      ${em ? `<dl class="res"><div><dt>Emsal alanı</dt><dd>${C.fmt(em)} m²</dd></div>${p.taks ? `<div><dt>En çok taban alanı</dt><dd>${C.fmt(p.alan * p.taks)} m²</dd></div>` : ""}${p.insaat && p.sinif ? `<div><dt>Yaklaşık yapı maliyeti (2026)</dt><dd>${tl(p.insaat * YYBM.find((x) => x[0] === p.sinif)[1])}</dd></div>` : ""}</dl>` : ""}</section>

    <section class="card calc" id="c-pj-asama" style="margin-top:16px"><h2>Aşamalar</h2>
      <div class="scroll"><table class="t"><thead><tr><th>Aşama</th><th>Durum</th><th>Hedef tarih</th></tr></thead><tbody>
      ${p.asamalar.map((a, i) => `<tr><td><b>${i + 1}. ${esc(a.ad)}</b></td><td><select data-ek-asama="${i}" data-id="${esc(id)}" aria-label="${esc(a.ad)} durumu">${DURUM.map(([v, n]) => `<option value="${v}"${a.durum === v ? " selected" : ""}>${n}</option>`).join("")}</select></td><td><input type="date" data-ek-hedef="${i}" data-id="${esc(id)}" value="${esc(a.hedef || "")}" aria-label="${esc(a.ad)} hedef tarihi"></td></tr>`).join("")}
      </tbody></table></div></section>

    <section class="card calc" id="c-pj-hesap" style="margin-top:16px"><h2>Bağlı hesaplar</h2><p class="small">Hesap sayfalarında "Projeye kaydet" derken proje adını "${esc(p.ad)}" yazın; burada görünür.</p>
      ${calcs.length ? calcs.map((c) => `<div class="line"><b>${esc(c.kind)}</b><br>${esc(c.summary)}<br><small>${esc(new Date(c.createdAt).toLocaleString("tr-TR"))}</small></div>`).join("") : `<p class="empty">Henüz bağlı hesap yok.</p>`}
      <div class="row" style="margin-top:12px"><a class="btn ghost" href="#araclar">Tasarım hesapları</a><a class="btn ghost" href="#hesapla">İmar hesapları</a><a class="btn ghost" href="#araclar-program">İhtiyaç programı</a></div></section>

    <section class="card calc" id="c-pj-onay" style="margin-top:16px"><h2>Müşteri onayları</h2><p class="small">Müşteriye neyi, ne zaman sunduğunuzu ve cevabını kaydedin. Bu sizin notunuzdur, resmî belge yerine geçmez.</p>
      ${(p.onaylar || []).length ? `<div class="scroll"><table class="t"><thead><tr><th>Tarih</th><th>Sunulan</th><th>Kanal</th><th>Cevap</th><th></th></tr></thead><tbody>${p.onaylar.map((o, i) => `<tr><td>${esc(o.tarih ? C.trDate(o.tarih) : "")}</td><td>${esc(o.ne)}</td><td>${esc(o.kanal)}</td><td>${esc(o.cevap)}</td><td><button class="lnk" data-ek="onaysil" data-id="${esc(id)}" data-i="${i}">Sil</button></td></tr>`).join("")}</tbody></table></div>` : ""}
      <form id="pjonay" data-id="${esc(id)}" class="fields" style="margin-top:12px"><label>Tarih<input name="tarih" type="date" value="${new Date().toISOString().slice(0, 10)}"></label><label>Sunulan<input name="ne" required placeholder="ör. Cephe önerisi, kesin proje"></label><label>Kanal${sel("kanal", [["Toplantı", "Toplantı"], ["E-posta", "E-posta"], ["WhatsApp", "WhatsApp"], ["Telefon", "Telefon"]], "Toplantı")}</label><label>Cevap${sel("cevap", [["Bekliyor", "Bekliyor"], ["Onaylandı", "Onaylandı"], ["Revizyon istendi", "Revizyon istendi"], ["Reddedildi", "Reddedildi"]], "Bekliyor")}</label><div><button class="btn ghost" style="margin-top:22px">Ekle</button></div></form></section>

    <section class="card calc" id="c-pj-teklif" style="margin-top:16px"><h2>Teklif</h2><p class="small">Mimari proje bedelini hesaplayın, KDV ve indirimle teklife dönüştürün. PDF'te ofis adınız ve logonuz görünür (<a href="#araclar-proje">ofis bilgileri</a>).</p>
      <form id="pjteklif" data-id="${esc(id)}" class="fields" style="margin-top:12px">
        <label>Yapı sınıfı${sel("sinif", YYBM.map(([k, v]) => [k, `${k} · ${v.toLocaleString("tr-TR")} TL/m²`]), tk?.sinif || p.sinif || "III-C")}</label>
        <label>Yapı alanı (m²)<input name="alan" type="number" step="any" min="0" value="${esc(tk?.alan ?? p.insaat ?? "")}"></label>
        <label>SÜO (%), 0 = tablodan<input name="suo" type="number" step="any" min="0" value="${esc(tk?.suo ?? 0)}"></label>
        <label>Kapsam${sel("kapsam", KAPSAM, tk?.kapsam || "tam")}</label>
        <label>Bölge katsayısı<input name="d" type="number" step="any" min="0" value="${esc(tk?.d ?? 1)}"></label><label>Zorluk katsayısı<input name="z" type="number" step="any" min="0" value="${esc(tk?.z ?? 1)}"></label>
        <label>İndirim (%)<input name="ind" type="number" step="any" min="0" value="${esc(tk?.ind ?? 0)}"></label><label>KDV (%)<input name="kdv" type="number" step="any" min="0" value="${esc(tk?.kdv ?? 20)}"></label>
        <label>Teklif geçerlilik (gün)<input name="gecerli" type="number" min="1" value="${esc(tk?.gecerli ?? 30)}"></label></form>
      <div id="tkout"></div>
      <div class="row" style="margin-top:12px"><button class="btn" data-ek="teklifpdf" data-id="${esc(id)}">Teklif PDF indir</button><button class="btn ghost" data-ek="teklifkaydet" data-id="${esc(id)}">Teklifi kaydet</button><button class="btn ghost" data-ek="tahsilatdoldur" data-id="${esc(id)}">Tahsilatı tekliften doldur</button><span class="small" id="tkst"></span></div>
      ${C.quotesHtml([BEDEL_Q, YYBM_Q])}</section>

    <section class="card calc" id="c-pj-tahsilat" style="margin-top:16px"><h2>Tahsilat</h2><p class="small">Yalnız sizin tuttuğunuz kayıttır; fatura veya makbuz yerine geçmez.</p>
      ${th.length ? `<div class="scroll"><table class="t"><thead><tr><th>Ödeme</th><th>Tutar</th><th>Vade</th><th>Durum</th><th></th></tr></thead><tbody>${th.map((x, i) => `<tr><td>${esc(x.ad)}</td><td>${tl(x.tutar)}</td><td>${esc(x.vade ? C.trDate(x.vade) : "")}</td><td><label class="chk"><input type="checkbox" data-ek-alindi="${i}" data-id="${esc(id)}"${x.alindi ? " checked" : ""}> Alındı</label></td><td><button class="lnk" data-ek="tahsilsil" data-id="${esc(id)}" data-i="${i}">Sil</button></td></tr>`).join("")}</tbody></table></div>
      <dl class="res"><div class="ok"><dt>Alınan</dt><dd>${tl(alinan)}</dd></div><div class="${bek > 0 ? "bad" : ""}"><dt>Kalan</dt><dd>${tl(bek)}</dd></div></dl>` : ""}
      <form id="pjtahsil" data-id="${esc(id)}" class="fields" style="margin-top:12px"><label>Ödeme<input name="ad" required placeholder="ör. Sözleşme peşinatı"></label><label>Tutar (₺)<input name="tutar" type="number" step="any" min="0" required></label><label>Vade<input name="vade" type="date"></label><div><button class="btn ghost" style="margin-top:22px">Ekle</button></div></form></section>

    <div class="row" style="margin-top:28px"><button class="btn ghost" data-ek="projesil" data-id="${esc(id)}">Projeyi sil</button></div></main>`;
}

function araclar(arg) {
  if (!arg) return vHesaplar();
  if (arg === "program") return vProgram();
  if (arg === "sozluk") return vSozluk();
  if (arg === "proje") return vProjeListe();
  if (arg.startsWith("proje-")) return vProje(arg.slice(6));
  return vHesaplar();
}

// ---------- Teklif hesap ve PDF ----------
const teklifOku = (form) => { const f = new FormData(form), g = (k) => Number(String(f.get(k) || "").replace(",", ".")) || 0; return { sinif: f.get("sinif"), alan: g("alan"), suo: g("suo"), kapsam: f.get("kapsam"), d: g("d") || 1, z: g("z") || 1, ind: g("ind"), kdv: g("kdv"), gecerli: g("gecerli") || 30 }; };
function teklifHesap(t) {
  const b = bedel(t); if (!b) return null;
  const ind = b.top * t.ind / 100, net = b.top - ind, kdv = net * t.kdv / 100;
  return { ...b, ind, net, kdvT: kdv, genel: net + kdv };
}
function teklifGoster() {
  const form = document.getElementById("pjteklif"), out = document.getElementById("tkout"); if (!form || !out) return;
  const r = teklifHesap(teklifOku(form));
  out.innerHTML = r ? C.resHtml([["Yaklaşık yapı maliyeti", tl(r.maliyet)], ["Sınıf ücret oranı", `%${C.fmt(r.suo, 3)}`], [`Hizmet bedeli (%${r.hbo})`, tl(r.top)], ...(r.ind ? [["İndirim", "−" + tl(r.ind)]] : []), ["KDV", tl(r.kdvT)], ["Teklif toplamı (KDV dahil)", tl(r.genel), "ok"]]) : `<p class="note">Yapı alanını girin.</p>`;
}
const blobUrlIndir = (blob, ad) => { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
async function indir(blob, ad, st) {
  try {
    if (window.claude && window.claude.use) { const dl = await Promise.race([window.claude.use("downloads"), new Promise((r) => setTimeout(() => r(null), 15000))]).catch(() => null); if (dl) { await dl.save({ filename: ad, data: blob }); st && (st.textContent = "İndirildi."); return; } }
    blobUrlIndir(blob, ad); st && (st.textContent = "İndirildi.");
  } catch (e) { st && (st.textContent = "İndirilemedi" + (e && e.message ? ": " + e.message : ".")); }
}
let PDFLIB;
async function pdfHazir() {
  if (!PDFLIB) {
    if (!window.jspdf) await C.loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    const [r, b] = await Promise.all(["fonts/LiberationSans-Regular.ttf", "fonts/LiberationSans-Bold.ttf"].map((u) => fetch(u).then((x) => x.arrayBuffer())));
    PDFLIB = { r: C.b64(r), b: C.b64(b) };
  }
  const d = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
  d.addFileToVFS("L.ttf", PDFLIB.r); d.addFont("L.ttf", "L", "normal"); d.addFileToVFS("LB.ttf", PDFLIB.b); d.addFont("LB.ttf", "L", "bold");
  return d;
}
const tlp = (n) => Number(Math.round(n)).toLocaleString("tr-TR") + " TL";
function pdfYaz(d) {
  const M0 = 18, CW = 174; let y = 20;
  const need = (h) => { if (y + h > 278) { d.addPage(); y = 20; } };
  const text = (t, size = 10.5, bold = false, color = [20, 17, 15], gap = 1.4, x = M0, w = CW) => { d.setFont("L", bold ? "bold" : "normal"); d.setFontSize(size); d.setTextColor(...color); for (const ln of d.splitTextToSize(String(t), w)) { need(size * 0.45); d.text(ln, x, y); y += size * 0.42; } y += gap; };
  const row = (l, r, bold = false) => { need(6); d.setFont("L", bold ? "bold" : "normal"); d.setFontSize(10.5); d.setTextColor(20, 17, 15); d.text(String(l), M0, y); d.text(String(r), M0 + CW, y, { align: "right" }); y += 5.2; d.setDrawColor(228, 229, 234); d.line(M0, y - 3.6, M0 + CW, y - 3.6); };
  return { text, row, gap: (g) => { y += g; }, get y() { return y; }, set y(v) { y = v; } };
}
function pdfAlt(d, sol) { const n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); d.setFont("L", "normal"); d.setFontSize(8); d.setTextColor(120, 120, 130); d.text(`${sol} · ${new Date().toLocaleDateString("tr-TR")} · ${i}/${n}`, 18, 290); } }

async function teklifPdf(id, st) {
  const p = proje(id), form = document.getElementById("pjteklif"), t = teklifOku(form), r = teklifHesap(t), o = ofis();
  if (!r) { st.textContent = "Yapı alanını girin."; return; }
  st.textContent = "PDF hazırlanıyor…";
  try {
    const d = await pdfHazir(), w = pdfYaz(d);
    let x0 = 18;
    if (o.logo) { try { const props = d.getImageProperties(o.logo), h = 16, wd = Math.min(50, props.width * h / props.height); d.addImage(o.logo, o.logo.includes("image/png") ? "PNG" : "JPEG", 18, 12, wd, h); x0 = 18 + wd + 6; } catch { /* logo okunamadı */ } }
    d.setFont("L", "bold"); d.setFontSize(13); d.setTextColor(20, 17, 15); d.text(o.ad || "Mimarlık ofisi", x0, 18);
    d.setFont("L", "normal"); d.setFontSize(9); d.setTextColor(93, 97, 112); d.text([o.adres, [o.tel, o.eposta].filter(Boolean).join(" · ")].filter(Boolean).join("\n") || " ", x0, 23);
    w.y = 40; d.setDrawColor(29, 43, 216); d.setLineWidth(0.6); d.line(18, 34, 192, 34); d.setLineWidth(0.2);
    const bugun = new Date(), son = new Date(bugun.getTime() + t.gecerli * 864e5);
    w.text("Mimari proje hizmet teklifi", 17, true, [20, 17, 15], 2);
    w.text(`Proje: ${p.ad}${p.yer ? " · " + p.yer : ""}${p.adaparsel ? " · " + p.adaparsel : ""}`, 10.5, false, [20, 17, 15], 0.6);
    w.text(`İşveren: ${p.musteri || "—"}`, 10.5, false, [20, 17, 15], 0.6);
    w.text(`Tarih: ${bugun.toLocaleDateString("tr-TR")} · Geçerlilik: ${son.toLocaleDateString("tr-TR")} tarihine kadar`, 10.5, false, [93, 97, 112], 4);
    w.text("Hizmet kapsamı ve aşama dağılımı", 12.5, true, [29, 43, 216], 2);
    for (const [n, oran, tutar] of r.asamalar) w.row(`${n} (%${oran})`, tlp(tutar * (1 - t.ind / 100)));
    w.gap(3);
    w.text("Bedel", 12.5, true, [29, 43, 216], 2);
    w.row("Hizmet bedeli", tlp(r.top)); if (r.ind) w.row(`İndirim (%${C.fmt(t.ind)})`, "−" + tlp(r.ind)); w.row("Ara toplam", tlp(r.net)); w.row(`KDV (%${C.fmt(t.kdv)})`, tlp(r.kdvT)); w.row("Genel toplam", tlp(r.genel), true);
    w.gap(4);
    w.text("Hesap dayanağı", 12.5, true, [29, 43, 216], 2);
    w.text(`Yapı sınıfı ${t.sinif}, yapı yaklaşık alanı ${C.fmt(t.alan, 0)} m², 2026 yapı yaklaşık birim maliyeti ${r.yybm.toLocaleString("tr-TR")} TL/m² (RG 03.02.2026/33157), sınıf ücret oranı %${C.fmt(r.suo, 3)}, bölge katsayısı ${C.fmt(t.d)}, zorluk katsayısı ${C.fmt(t.z)}. Hesap Mimarlar Odası Mimarlık Hizmetleri Şartnamesi formülüne göre yapılmıştır.`, 9.5, false, [93, 97, 112], 2);
    w.text("Ödemeler aşama teslimlerinde yapılır. Statik, mekanik ve elektrik projeleri, harç ve resmî ücretler, ölçüm ve zemin etüdü teklife dahil değildir.", 9.5, false, [93, 97, 112], 2);
    pdfAlt(d, o.ad || "Teklif");
    await indir(d.output("blob"), `teklif-${(p.ad || "proje").toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü]+/g, "-")}.pdf`, st);
  } catch (e) { st.textContent = "PDF hazırlanamadı" + (e && e.message ? ": " + e.message : "."); }
}
async function programPdf(st) {
  const s = C.store.get("plannot.program", { tip: "3+1", duvar: 15, hedef: "" }), r = program(s.tip, Number(s.duvar) || 0, Number(s.hedef) || 0);
  st.textContent = "PDF hazırlanıyor…";
  try {
    const d = await pdfHazir(), w = pdfYaz(d);
    d.setFillColor(29, 43, 216); d.rect(0, 0, 210, 6, "F");
    w.text("PlanNot", 10, true, [29, 43, 216], 3); w.text(`İhtiyaç programı: ${r.k[1]}`, 17, true, [20, 17, 15], 3);
    for (const x of r.rows) w.row(`${x.ad}${x.n > 1 ? ` × ${x.n}` : ""}  (en az ${x.min ? C.fmt(x.min) : "—"} m²)`, `${C.fmt(x.top)} m²`);
    w.gap(3); w.row("Yönetmelik asgarisi (net)", `${C.fmt(r.minNet)} m²`); w.row("Önerilen toplam (net)", `${C.fmt(r.net)} m²`); w.row(`Duvar payı %${C.fmt(Number(s.duvar) || 0)} ile brüt`, `${C.fmt(r.brut)} m²`, true);
    if (r.hedef) w.row("Hedef brüt alan", `${C.fmt(r.hedef)} m²`);
    w.gap(4); w.text("Dayanak: Planlı Alanlar İmar Yönetmeliği md. 29 (piyes ölçüleri), md. 22/1-l (balkon). Önerilen değerler PlanNot varsayımıdır; mimar tarafından teyit edilmelidir.", 9, false, [93, 97, 112]);
    pdfAlt(d, "PlanNot · ön bilgidir");
    await indir(d.output("blob"), `ihtiyac-programi-${s.tip}.pdf`, st);
  } catch (e) { st.textContent = "PDF hazırlanamadı" + (e && e.message ? ": " + e.message : "."); }
}

// ---------- Olaylar ----------
function bagla() {
  document.addEventListener("input", (e) => {
    if (e.target.id === "sozq") { sozQ = e.target.value; sozListe(); }
    if (e.target.closest("#prg")) { const f = new FormData(e.target.closest("#prg")); C.store.set("plannot.program", { tip: f.get("tip"), duvar: f.get("duvar"), hedef: f.get("hedef") }); const y = window.scrollY, foc = e.target.name; C.render(); window.scrollTo(0, y); const el = document.querySelector(`#prg [name=${foc}]`); if (el && el.tagName === "INPUT") { el.focus(); const v = el.value; el.value = ""; el.value = v; } }
    if (e.target.closest("#pjteklif")) teklifGoster();
  });
  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (t.name === "sozk") { sozK = t.value; sozListe(); }
    if (t.dataset.ekAsama) updProje(t.dataset.id, (p) => { p.asamalar[+t.dataset.ekAsama].durum = t.value; });
    if (t.dataset.ekHedef) updProje(t.dataset.id, (p) => { p.asamalar[+t.dataset.ekHedef].hedef = t.value; });
    if (t.dataset.ekAlindi) { updProje(t.dataset.id, (p) => { p.tahsilat[+t.dataset.ekAlindi].alindi = t.checked; }); C.keepRender(); }
    if (t.id === "logof" && t.files[0]) {
      const f = t.files[0]; if (f.size > 400 * 1024) { document.getElementById("ofisst").textContent = "Logo 400 KB'tan küçük olmalı."; return; }
      const url = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); });
      C.store.set("plannot.ofis", { ...ofis(), logo: url }); C.keepRender();
    }
  });
  document.addEventListener("submit", (e) => {
    const f = e.target; if (!["pjyeni", "pjonay", "pjtahsil", "pjkunye"].includes(f.id)) return;
    e.preventDefault(); const d = Object.fromEntries(new FormData(f));
    if (f.id === "pjyeni") {
      if (!d.ad.trim()) return;
      const id = C.uid(), l = projeler();
      l.unshift({ id, ad: d.ad.trim(), musteri: d.musteri.trim(), tur: d.tur, yer: d.yer.trim(), asamalar: PJ_ASAMA.map((ad, i) => ({ ad, durum: i === 0 ? "suruyor" : "bekliyor", hedef: "" })), onaylar: [], tahsilat: [], createdAt: new Date().toISOString() });
      saveProjeler(l); location.hash = "araclar-proje-" + id;
    }
    if (f.id === "pjonay") { updProje(f.dataset.id, (p) => { (p.onaylar ||= []).unshift({ tarih: d.tarih, ne: d.ne.trim(), kanal: d.kanal, cevap: d.cevap }); }); C.keepRender(); }
    if (f.id === "pjtahsil") { const tut = Number(String(d.tutar).replace(",", ".")); if (!(tut > 0)) return; updProje(f.dataset.id, (p) => { (p.tahsilat ||= []).push({ ad: d.ad.trim(), tutar: tut, vade: d.vade, alindi: false }); }); C.keepRender(); }
  });
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-ek]"); if (!t) return;
    const k = t.dataset.ek, id = t.dataset.id;
    if (k === "prgpdf") programPdf(document.getElementById("prgst"));
    if (k === "prgcsv") {
      const s = C.store.get("plannot.program", { tip: "3+1", duvar: 15 }), r = program(s.tip, Number(s.duvar) || 0, 0);
      const q = (v) => `"${String(v).replace(/"/g, '""')}"`, n = (v) => v == null ? "" : String(v).replace(".", ",");
      const csv = "﻿" + [["Mahal", "Adet", "En az (m²)", "Önerilen (m²)", "Toplam (m²)", "Dayanak"], ...r.rows.map((x) => [x.ad, x.n, n(x.min), n(x.oneri), n(x.top), x.kaynak]), [], ["Önerilen net", "", "", "", n(r.net)], ["Brüt (duvar payı %" + s.duvar + ")", "", "", "", n(Math.round(r.brut * 100) / 100)]].map((l) => l.map(q).join(";")).join("\r\n");
      indir(new Blob([csv], { type: "text/csv;charset=utf-8" }), `ihtiyac-programi-${s.tip}.csv`, document.getElementById("prgst"));
    }
    if (k === "ofiskaydet") { const f = new FormData(document.getElementById("ofisf")); C.store.set("plannot.ofis", { ...ofis(), ad: f.get("ad"), tel: f.get("tel"), eposta: f.get("eposta"), adres: f.get("adres") }); document.getElementById("ofisst").textContent = "Kaydedildi."; }
    if (k === "kunyekaydet") {
      const d = Object.fromEntries(new FormData(document.getElementById("pjkunye")));
      const num = (v) => { const x = Number(String(v || "").replace(",", ".")); return x > 0 ? x : ""; };
      const eski = proje(id)?.ad;
      updProje(id, (p) => Object.assign(p, { ad: d.ad.trim() || p.ad, musteri: d.musteri, yer: d.yer, adaparsel: d.adaparsel, alan: num(d.alan), kaks: num(d.kaks), taks: num(d.taks), insaat: num(d.insaat), sinif: d.sinif }));
      if (eski && d.ad.trim() && eski !== d.ad.trim()) C.store.set("plannot.calcs", C.store.get("plannot.calcs", []).map((c) => c.project === eski ? { ...c, project: d.ad.trim() } : c));
      C.keepRender(); const st = document.getElementById("kst"); if (st) st.textContent = "Kaydedildi.";
    }
    if (k === "onaysil") { updProje(id, (p) => p.onaylar.splice(+t.dataset.i, 1)); C.keepRender(); }
    if (k === "tahsilsil") { updProje(id, (p) => p.tahsilat.splice(+t.dataset.i, 1)); C.keepRender(); }
    if (k === "teklifkaydet" || k === "tahsilatdoldur") {
      const tk = teklifOku(document.getElementById("pjteklif")), r = teklifHesap(tk), st = document.getElementById("tkst");
      if (!r) { st.textContent = "Yapı alanını girin."; return; }
      updProje(id, (p) => { p.teklif = tk; if (k === "tahsilatdoldur") { const yeni = r.asamalar.map(([n, , tut]) => ({ ad: n, tutar: Math.round(tut * (1 - tk.ind / 100) * (1 + tk.kdv / 100)), vade: "", alindi: false })); yeni[yeni.length - 1].tutar += Math.round(r.genel) - yeni.reduce((s2, x) => s2 + x.tutar, 0); p.tahsilat = [...(p.tahsilat || []).filter((x) => x.alindi), ...yeni]; } });
      C.keepRender(); const s2 = document.getElementById("tkst"); if (s2) s2.textContent = k === "teklifkaydet" ? "Teklif kaydedildi." : "Tahsilat aşamaları KDV dahil dolduruldu.";
    }
    if (k === "teklifpdf") teklifPdf(id, document.getElementById("tkst"));
    if (k === "projesil") { saveProjeler(projeler().filter((p) => p.id !== id)); location.hash = "araclar-proje"; }
  });
}

// ---------- Kurulum ----------
export function ekKur(ctx) {
  C = ctx;
  C.keepRender = () => { const y = window.scrollY; C.render(); window.scrollTo(0, y); };
  for (const c of EK_CALCS) ctx.CALCS.push(c);
  ctx.V.araclar = araclar;
  const ids = new Set(EK_CALCS.map((c) => c.id));
  window.addEventListener("plannot:render", (e) => {
    const r = e.detail;
    // Diğer sayfalardaki bu araçlara giden bağlantıları Tasarım Araçları'na yönlendir
    for (const a of document.querySelectorAll('#view a[href="#hesapla"][data-go]')) if (ids.has(a.dataset.go)) a.setAttribute("href", "#araclar");
    if (r !== "araclar") return;
    EK_CALCS.forEach(C.runCalc);
    if (location.hash.startsWith("#araclar-sozluk")) sozListe();
    if (location.hash.startsWith("#araclar-proje-")) teklifGoster();
    if (location.hash === "#araclar" || location.hash.startsWith("#araclar-proje-")) for (const sel2 of document.querySelectorAll("#view .tabs a[data-go]")) sel2.classList.remove("on");
  });
  bagla();
}
