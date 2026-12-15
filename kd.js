// Kentsel dönüşüm içeriği. Tüm metinler özgündür; tutarlar kaynak ve tarihleriyle verilir.
// Mevzuat anahtarları: kdkanun = 6306 sayılı Kanun, kdyon = 6306 Uygulama Yönetmeliği.

export const KD_GUNCEL = "14.12.2026";

// ---------- Adım adım süreç ----------
export const ADIMLAR = [
  { t: "Binanın durumunu öğrenin", ne: "e-Devlet'te Çevre, Şehircilik ve İklim Değişikliği Bakanlığı'nın riskli yapı sorgulama hizmetinden binanızın daha önce riskli bulunup bulunmadığına bakın. Her bina için yalnız bir riskli yapı raporu düzenlenebilir.", nerede: "e-Devlet (turkiye.gov.tr)", sure: "Aynı gün", refs: [["kdyon", "7"]] },
  { t: "Lisanslı kuruluştan riskli yapı tespiti isteyin", ne: "Maliklerden biri tek başına başvurabilir; diğer maliklerin onayı gerekmez. Masraf malike aittir. Başvuru, Bakanlığın lisansladığı kurum ve kuruluşlar üzerinden elektronik sistemle yapılır.", nerede: "Bakanlık lisanslı kuruluşu (yapı denetim firması veya laboratuvar)", belge: "Tapu, kimlik, varsa yapı ruhsatı ve projeler", sure: "Saha ve analiz yaklaşık 30 gün", refs: [["kdkanun", "3"], ["kdyon", "6"], ["kdyon", "7"]] },
  { t: "Rapor onayı, tapuya şerh ve ilan", ne: "Rapor İl Müdürlüğüne (yetki devri varsa belediyeye) gönderilir ve incelenir. Riskli bulunan yapı en geç 10 iş günü içinde tapuya bildirilir; tutanak binaya asılır, e-Devlet'ten bildirilir ve muhtarlıkta 15 gün ilan edilir. İlanın son günü tebliğ edilmiş sayılır.", nerede: "İl Müdürlüğü / belediye, tapu müdürlüğü, muhtarlık", sure: "10 iş günü + 15 gün ilan", refs: [["kdkanun", "3"], ["kdyon", "7"]] },
  { t: "İtiraz (gerekiyorsa)", ne: "Malikler ilanın son gününden itibaren 15 gün içinde dilekçeyle itiraz edebilir. İtirazı üniversite ve Bakanlık üyelerinden oluşan teknik heyet inceler. Süresinde itiraz edilmezse tespit kesinleşir.", nerede: "İl Müdürlüğü veya yetki devri yapılmış belediye", sure: "15 gün", refs: [["kdyon", "7"], ["kdyon", "9"], ["kdyon", "10"]] },
  { t: "Tahliye ve yıkım süresi", ne: "Tespit kesinleşince İdare maliklere en çok 90 gün süre verir. Malikler yıkım ruhsatını alıp binayı tahliye ederek yıktırır. Yıktırılmazsa yıkım mülki amir eliyle yapılır. Not: elektrik, su ve doğalgazın kesilmesini düzenleyen bent Danıştay kararıyla (12.02.2026) yürütmesi durdurulmuş durumdadır.", nerede: "Belediye (yıkım ruhsatı)", sure: "En çok 90 gün", refs: [["kdkanun", "5"], ["kdyon", "8"]] },
  { t: "Maliklerin karar toplantısı", ne: "Yıkım, yeniden yapım, kat karşılığı, müteahhit seçimi ve tevhit gibi kararlar hisseleri oranında maliklerin salt çoğunluğu (arsa payının yarıdan fazlası) ile alınır. 2023'te 7471 sayılı Kanunla eski üçte iki kuralı salt çoğunluğa indirildi. Toplantı daveti, tutanak ve karar imzaları saklanmalıdır.", nerede: "Malikler arasında; noter önerilir", belge: "Davet belgeleri, toplantı tutanağı, imzalı karar", refs: [["kdkanun", "6"], ["kdyon", "15"]], calc: "cogunluk" },
  { t: "Katılmayan maliklere bildirim ve pay satışı", ne: "Karar ve teklif, katılmayan maliklere e-tebligat, noter veya muhtarlıkta 15 gün ilanla bildirilir ve 15 gün süre verilir. Kabul etmeyenlerin payları SPK lisanslı değerleme raporuna göre belirlenen rayiç değer üzerinden açık artırmayla önce diğer paydaşlara satılır.", nerede: "İl Müdürlüğü veya yetki devri yapılmış belediye", belge: "Karar, teklif, tebligat belgeleri, değerleme raporu", sure: "15 + 15 gün, ardından satış", refs: [["kdyon", "15"], ["kdyon", "15-a"]] },
  { t: "Mimari proje ve müteahhit sözleşmesi", ne: "Malikler önce mimari ofisle ön proje (avan) ve verim çalışması yaptırır, sonra müteahhitlerden yazılı teklif alır. Kat karşılığı inşaat sözleşmesi noterde düzenleme şeklinde yapılmalıdır. Ayrıntılar için 'Mimari ofis ve müteahhitle anlaşma' rehberine bakın.", nerede: "Noter", belge: "Kat karşılığı inşaat sözleşmesi, mimari proje, dağıtım listesi", refs: [["kdkanun", "6"]], rehber: "kd-ofis-muteahhit" },
  { t: "Ruhsat ve destek başvuruları", ne: "Yapı ruhsatı alınır. Bu aşamada hibe/kredi (Yarısı Bizden, kentsel dönüşüm kredisi), kira yardımı ve harç muafiyetleri için başvurulur. Kira yardımı tahliye veya yıkım tarihinden itibaren 1 yıl içinde istenmelidir. Kira yardımı ile faiz desteği birlikte alınamaz.", nerede: "Belediye, İl Müdürlüğü, anlaşmalı bankalar", sure: "Kira yardımı için 1 yıl", refs: [["kdyon", "16"]], link: "#donusum-destekler" },
  { t: "İnşaat, kat irtifakı ve teslim", ne: "Yapım işine başlanınca kat irtifakı 6 ay içinde kurulmalıdır. Müteahhit kendi payındaki daireleri inşaatın ilerlemesine göre ve İdarenin izniyle satabilir. Müteahhit kaynaklı sebeplerle 1 yıl içinde işe başlanmaz veya iş 6 aydır durursa malikler salt çoğunlukla sözleşmeyi feshedebilir.", nerede: "Yapı denetim, tapu, belediye (iskan)", refs: [["kdkanun", "6"]] },
];

// ---------- Destekler ----------
// durum: "resmi" (mevzuat), "aktif" (güncel uygulama, basın/kurum duyurusu), "duyuru" (henüz yürürlükte değil), "dogrulanmadi"
export const DESTEKLER = [
  { id: "yarisi", t: "Yarısı Bizden kampanyası", kim: "Çevre, Şehircilik ve İklim Değişikliği Bakanlığı – Kentsel Dönüşüm Başkanlığı", durum: "aktif", kapsam: "İstanbul'un 39 ilçesi. 31.12.2026'ya kadar riskli tespit edilen binalar.",
    rows: [["Konut, bağımsız bölüm başına", "875.000 TL hibe + 875.000 TL kredi + 125.000 TL taşınma = 1.875.000 TL"], ["İlk işyeri", "437.500 TL hibe + 437.500 TL kredi + 125.000 TL taşınma = 1.000.000 TL"], ["Her ek işyeri", "875.000 TL kredi"], ["Ada/blok bazlı (TOKİ, Emlak Konut)", "Bağımsız bölüm başına 875.000 TL hibe, maliyetten düşülür"], ["Kredi geri ödemesi", "Yapı ruhsatından 2 yıl sonra başlar, en çok 10 yıl; ilk yıl faizsiz, sonra borç TÜFE'nin yarısı oranında güncellenir"], ["Ödeme", "İnşaatın ilerlemesine göre kademeli; müteahhit varsa ona"]],
    kosul: ["Bina 31 Aralık 2026'ya kadar riskli yapı olarak tespit edilmiş olmalı.", "Kampanya 31.12.2026'da sona erer; uzatma olursa burada güncellenecek."],
    src: [["A Haber, 12.08.2026", "https://www.ahaber.com.tr/ekonomi/2026/08/12/kentsel-donusum-destekleri-2026-hibe-kredi-ve-kira-yardimi"], ["Anadolu Ajansı", "https://www.aa.com.tr/tr/dosya-haber/kentsel-donusumde-vatandaslara-hibe-kredi-ve-harc-avantajlari-sunuluyor/4024872"]] },
  { id: "iadsp", t: "Kentsel dönüşüm kredisi (İklim ve Afetlere Dayanıklı Şehirler Projesi)", kim: "Bakanlık, Dünya Bankası finansmanı, anlaşmalı bankalar", durum: "aktif", kapsam: "İstanbul, İzmir, Kocaeli, Sakarya (Manisa ve Tekirdağ da sayılıyor). 01.10.2020 ve sonrasında yıkıma giren riskli binalar.",
    rows: [["Tutar", "Bağımsız bölüm başına 3.000.000 TL'ye kadar"], ["Faiz", "Aylık en çok %0,69; indirimlerle %0,59'a kadar"], ["Vade", "En çok 180 ay, ilk 12 ay ödemesiz"], ["Taksit sınırı", "Belgeli aylık hane gelirinin %70'ini aşamaz"], ["İndirimler", "Başka konutu olmayanlara 0,25 puan; enerji sınıfı A/B, kadın hane reisi, engelli (%40+), şehit yakını ve gaziler için ek indirim"], ["Ödeme", "Bloke hesaba yatar, iş ilerledikçe müteahhide aktarılır"]],
    kosul: ["Malikler ile müteahhit arasında imzalı sözleşme olmalı.", "Müteahhit yıkım ve yapım belgelerini e-Devlet'teki AFDİS (ARAAD) platformuna yükler.", "Başvuru: 'Kentsel Dirençlilik' sitesi veya İstanbul'da Üsküdar (Kirazlıtepe) ve Küçükçekmece (Halkalı) bilgilendirme ofisleri."],
    src: [["Habertürk, 06.04.2026", "https://www.haberturk.com/istanbul-da-kentsel-donusum-kredisine-basvurular-basladi-3875190-ekonomi"], ["Bakanlık hak sahibi kılavuzu (PDF)", "https://webdosya.csb.gov.tr/db/kentseldirenclilik/icerikler/uygulama-kilavuzu--hak-sahibi-20240503171131.pdf"]] },
  { id: "kira", t: "Kira yardımı ve taşınma yardımı (6306)", kim: "Bakanlık İl Müdürlüğü veya yetki devri yapılmış belediye", durum: "resmi", kapsam: "Anlaşmayla tahliye edilen riskli yapılar, riskli alanlar ve rezerv yapı alanları.",
    rows: [["Malik", "Aylık kira yardımı: riskli yapılarda 18 ay; riskli ve rezerv alanlarda en çok 48 ay"], ["Kiracı (en az 1 yıl oturan)", "Aylık tutarın 2 katı, bir defada"], ["Sınırlı ayni hak sahibi, kapıcı dairesinde oturan", "Aylık tutarın 5 katı, bir defada"], ["İşyeri işleten kiracı", "Aylık tutarın 2 katı, bir defada"], ["Başvuru süresi", "Tahliye veya yıkım tarihinden itibaren 1 yıl"], ["Aylık tutar", "Başkanlık belirler. Resmî son duyurulan İstanbul tutarı 5.500 TL (Ocak 2024). Şubat 2026 basın haberleri İstanbul için 9.000–10.500 TL bildiriyor; resmî duyuru doğrulanamadı."]],
    kosul: ["Kira yardımı alan faiz desteğinden, faiz desteği alan kira yardımından yararlanamaz.", "Başkanlık uygun görürse 1 yıla kadarki kısım peşin ödenebilir."],
    src: [["6306 Uygulama Yönetmeliği md. 16", "#m-kdyon-16"], ["CNN Türk, 10.01.2024 (resmî artış)", "https://www.cnnturk.com/ekonomi/kentsel-donusumde-kira-yardimi-artti-iste-il-il-yeni-ucret-listesi-2077376"], ["Gayrimenkul Gündemi, 19.02.2026 (doğrulanmamış tutarlar)", "https://www.gayrimenkulgundemi.com/2026-kentsel-donusum-kira-yardimi-tutarlari-belli-oldu/"]] },
  { id: "muafiyet", t: "Harç, vergi ve ücret muafiyetleri (6306)", kim: "Belediye, tapu, noter, vergi dairesi", durum: "resmi", kapsam: "Riskli yapılar, riskli alanlar ve rezerv yapı alanlarındaki uygulamalar.",
    rows: [["Belediye harç ve ücretleri", "Mevcut inşaat alanının 1,5 katına kadar yeni inşaat alanı için alınmaz (ruhsat, iskan vb.)"], ["Tapu harcı", "Dönüşümden önceki ilk satış/devir ve yeni yapının maliklere, müteahhide ilk satışı/devrinde alınmaz"], ["Noter harcı ve damga vergisi", "Dönüşüm sözleşme ve işlemlerinde alınmaz"], ["Veraset ve intikal vergisi", "Kapsamdaki işlemlerde alınmaz"], ["Banka ve sigorta muameleleri vergisi", "Dönüşüm kredilerinde alınmaz"], ["Döner sermaye ücretleri", "Kurumların döner sermaye ücretleri alınmaz"]],
    kosul: ["Muafiyetler mevcut yapının imar mevzuatına uygun olup olmadığına bakılmaksızın uygulanır.", "1,5 katı aşan alan için harç normal alınır; hesaplayıcıyla bakın."],
    src: [["6306 sayılı Kanun md. 7", "#m-kdkanun-7"], ["Uygulama Yönetmeliği md. 16/9–12", "#m-kdyon-16"]] },
  { id: "ibb", t: "İBB yapım desteği (İstanbul Yenileniyor)", kim: "İstanbul Büyükşehir Belediyesi", durum: "duyuru", kapsam: "İlk etap 8 sahil ilçesi: Fatih, Zeytinburnu, Bakırköy, Küçükçekmece, Avcılar, Büyükçekmece, Beylikdüzü, Silivri.",
    rows: [["Tutar", "Riskli bina maliklerine bir defalık, geri ödemesiz 1.300.000 TL (kira ve taşınma dâhil)"], ["Şart", "Dönüşüm 'İstanbul Yenileniyor' platformunda başlatılmış, uzlaşma aşamaları tamamlanmış olmalı; karot sonrası riskli ve İBB hızlı taramada D veya E"], ["Sınır", "Birden fazla bağımsız bölüm sahibi bir kez yararlanır; Yarısı Bizden'den yararlananlar ve İBB kira yardımı alanlar kapsam dışı"], ["Durum", "Aralık 2026 İBB Meclisi onayı bekleniyor; onaylanırsa başvurular 01.01.2027'de açılacak"]],
    kosul: ["Yürürlüğe girmeden başvuru alınmaz; meclis kararı sonrası güncellenecek."],
    src: [["Yeniçağ, 21.11.2026", "https://www.yenicaggazetesi.com/ibb-1-milyon-300-bin-liralik-kentsel-donusum-destegi-verecek-hedef-30-bin-bina-1092568h.htm"]] },
];

// ---------- İstanbul ilçeleri ----------
// riskli: İPA "Rezerv ve riskli alanlar" raporundan (Şubat 2024) ilçe bazında okunabilen bilgiler.
const IPA = "https://ipa.istanbul/wp-content/uploads/2024/02/IPA_Rezerve_ve_riskli_alanlar_rapor.pdf";
const SAHIL8 = ["Fatih", "Zeytinburnu", "Bakırköy", "Küçükçekmece", "Avcılar", "Büyükçekmece", "Beylikdüzü", "Silivri"];
const RISKLI = {
  "Gaziosmanpaşa": "1 riskli alan, yaklaşık 236,9 ha (2012–2016)",
  "Sarıyer": "2 riskli alan: Baltalimanı–Fatih Sultan Mehmet (yaklaşık 140,6 ha) ve Çamlıtepe–Darüşşafaka–Ferahevler (yaklaşık 28 ha)",
  "Zeytinburnu": "Beştelsiz riskli alanı (yaklaşık 0,5 ha); öncelikli dönüşüm alanıyla çakışan rezerv alanlar",
  "Tuzla": "İçmeler riskli alanı (yaklaşık 6,8 ha); 3 rezerv alan",
  "Şişli": "Kaptanpaşa rezerv yapı alanı (yaklaşık 2,4 ha)",
  "Arnavutköy": "Rezerv alanların yoğunlaştığı bölgelerden",
  "Büyükçekmece": "Rezerv alanların yoğunlaştığı bölgelerden; riskli yapıların yaklaşık %40'ı Esenyurt ve Küçükçekmece ile birlikte bu üç ilçede",
  "Esenyurt": "Riskli yapıların yaklaşık %40'ı Büyükçekmece ve Küçükçekmece ile birlikte bu üç ilçede",
  "Küçükçekmece": "Riskli yapıların yaklaşık %40'ı Büyükçekmece ve Esenyurt ile birlikte bu üç ilçede",
};
const ANADOLU = ["Adalar", "Ataşehir", "Beykoz", "Çekmeköy", "Kadıköy", "Kartal", "Maltepe", "Pendik", "Sancaktepe", "Sultanbeyli", "Şile", "Tuzla", "Ümraniye", "Üsküdar"];
const ILCELER = "Adalar,Arnavutköy,Ataşehir,Avcılar,Bağcılar,Bahçelievler,Bakırköy,Başakşehir,Bayrampaşa,Beşiktaş,Beykoz,Beylikdüzü,Beyoğlu,Büyükçekmece,Çatalca,Çekmeköy,Esenler,Esenyurt,Eyüpsultan,Fatih,Gaziosmanpaşa,Güngören,Kadıköy,Kağıthane,Kartal,Küçükçekmece,Maltepe,Pendik,Sancaktepe,Sarıyer,Silivri,Sultanbeyli,Sultangazi,Şile,Şişli,Tuzla,Ümraniye,Üsküdar,Zeytinburnu".split(",");
const slug = (s) => s.toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u");
export const ISTANBUL = ILCELER.map((ad) => ({
  ad, id: slug(ad), yaka: ANADOLU.includes(ad) ? "Anadolu" : "Avrupa", belediye: `https://www.${slug(ad)}.bel.tr/`,
  riskli: RISKLI[ad] || "", ibb: SAHIL8.includes(ad),
  programlar: ["yarisi", "iadsp", ...(SAHIL8.includes(ad) ? ["ibb"] : [])],
}));
export const IST_KAYNAK = [["İPA, Rezerv ve riskli alanlar raporu (Şubat 2024)", IPA]];
export const IST_OFIS = "Kentsel dönüşüm kredisi bilgilendirme ofisleri: Üsküdar (Kirazlıtepe) ve Küçükçekmece (Halkalı). Riskli yapı işlemleri: Çevre, Şehircilik ve İklim Değişikliği İstanbul İl Müdürlüğü veya yetki devri yapılmışsa ilçe belediyesinin kentsel dönüşüm birimi.";

// ---------- Rehberler ----------
export const KD_REHBER = [
  { id: "kd-surec", t: "Kentsel dönüşüm adım adım", p: [
    "Süreç binanın riskli yapı olarak tespitiyle başlar. Tespiti maliklerden biri tek başına, lisanslı bir kuruluşa yaptırabilir.",
    "Tespit tapuya işlenir ve ilan edilir; 15 gün içinde itiraz edilmezse kesinleşir. Ardından en çok 90 gün içinde bina tahliye edilip yıktırılmalıdır.",
    "Malikler yeniden yapım, müteahhit ve kat karşılığı oranı gibi kararları arsa payının yarısından fazlasıyla (salt çoğunluk) alır. Karara katılmayanların payları açık artırmayla satılabilir.",
    "Sonra mimari proje, müteahhit sözleşmesi, ruhsat ve destek başvuruları gelir. Tüm adımları Kentsel Dönüşüm sayfasında süreleri ve dayanak maddeleriyle görebilirsiniz."], refs: [["kdkanun", "3"], ["kdkanun", "5"], ["kdkanun", "6"]], calc: null, link: "#donusum" },
  { id: "kd-riskli-yapi", t: "Riskli yapı tespiti nasıl yapılır?", p: [
    "Kim başvurur: Maliklerden herhangi biri veya kanuni temsilcisi. Diğer maliklerin onayı aranmaz. Bakanlık ya da belediye de resen tespit yapabilir veya maliklere süre verip isteyebilir; yaptırılmazsa masraf hisseleri oranında maliklere yüklenir.",
    "Kime yaptırılır: Bakanlığın lisansladığı kurum ve kuruluşlara (çoğunlukla yapı denetim firmaları ve laboratuvarlar). Bedel kuruluşla anlaşılır; birden fazla tekliften yararlanın ve lisansını sorgulayın.",
    "Sahada ne yapılır: Statik rölöve, zemin etüdü, beton karot numuneleri, donatı tespiti, kolonlarda korozyon kontrolü ve çatlakların belgelenmesi. Ardından Bakanlığın yazılımıyla analiz yapılır. Süre bina büyüklüğüne göre değişir, ortalama 30 gün kadardır.",
    "Sonrası: Rapor İl Müdürlüğünce incelenir; riskli bulunursa 10 iş günü içinde tapuya bildirilir, binaya asılır, e-Devlet'ten bildirilir ve muhtarlıkta 15 gün ilan edilir.",
    "İtiraz: İlanın son gününden itibaren 15 gün içinde İl Müdürlüğüne (yetki devri varsa belediyeye) dilekçeyle. Teknik heyet inceler. Her bina için tek rapor düzenlenebilir; itiraz veya yargı kararı gibi istisnalar dışında ikinci rapor alınamaz.",
    "Dava: 6306 kapsamındaki idari işlemlere karşı tebliğden itibaren 30 gün içinde idare mahkemesinde dava açılabilir."], refs: [["kdkanun", "3"], ["kdyon", "6"], ["kdyon", "7"], ["kdkanun", "6"]], calc: null },
  { id: "kd-cogunluk", t: "Salt çoğunluk kararı nasıl alınır?", p: [
    "Riskli yapılarda yıkım sonrası yeniden yapım, müteahhit seçimi, kat karşılığı, tevhit ve satış kararları hisseleri oranında maliklerin salt çoğunluğuyla alınır. Kişi sayısı değil, arsa payı sayılır: toplam arsa payının yarısından fazlası gerekir.",
    "Bu oran 7471 sayılı Kanunla (07.11.2023) üçte ikiden salt çoğunluğa indirildi. Eski kaynaklardaki 2/3 ifadesi artık geçerli değildir.",
    "Uygulamada: tüm malikler yazılı olarak davet edilir, toplantı tutanağı tutulur, kararı kabul edenler imzalar. Karar ve teklif katılmayanlara e-tebligat, noter veya muhtarlıkta ilanla bildirilir, 15 gün süre verilir.",
    "Kabul etmeyenlerin payları, SPK lisanslı değerleme kuruluşunun raporu gözetilerek komisyonca belirlenen değerle önce diğer paydaşlara açık artırmayla satılır.",
    "Parselde birden çok bina varsa ve yalnız bazıları riskliyse, kararı yalnız riskli binaların paydaşları verir."], refs: [["kdkanun", "6"], ["kdyon", "15"], ["kdyon", "15-a"]], calc: "cogunluk" },
  { id: "kd-kiraci", t: "Kiracı ve sınırlı ayni hak sahiplerinin hakları", p: [
    "En az bir yıldır oturan kiracılara, aylık kira yardımı tutarının iki katı kadar bir defalık yardım yapılabilir. İşyeri işleten kiracılar da iki kat alır.",
    "Kapıcı dairesinde oturanlar ile intifa gibi sınırlı ayni hak sahibi olarak oturanlara beş kat tutarında bir defalık yardım yapılabilir.",
    "Başvuru tahliye veya yıkım tarihinden itibaren bir yıl içinde yapılmalıdır. Kiracının kira sözleşmesi, riskli yapının yıkılmasıyla sona erer; tahliye tebligatına uymak gerekir."], refs: [["kdyon", "16"], ["kdkanun", "6"]], calc: "destek" },
  { id: "kd-ofis-muteahhit", t: "Mimari ofis ve müteahhitle nasıl anlaşılır?", p: [
    "1. Temsilci seçin: Malikler aralarından iki üç kişilik bir komisyon belirlesin. Tüm yazışmalar ve teklifler bu komisyon üzerinden yürüsün.",
    "2. Önce verim çalışması: Bir mimari ofisten imar durumu, plan notları ve tevhit ihtimaline göre kaç daire çıkacağını, daire büyüklüklerini ve otopark durumunu gösteren ön proje (avan) isteyin. Bu çalışma müteahhit tekliflerini karşılaştırmanın temelidir. Mimarlık hizmeti için yazılı sözleşme yapın; Mimarlar Odası en az hizmet bedellerine bakın.",
    "3. Teklifleri aynı şartnameyle toplayın: Müteahhitlerden aynı proje ve malzeme listesi üzerinden yazılı teklif alın. Karşılaştırın: malike verilecek net m² veya daire, ek ödeme, teslim süresi, kira yardımını kimin ödeyeceği, teminat, gecikme cezası.",
    "4. Müteahhidi araştırın: Daha önce teslim ettiği işler, yapı müteahhitliği yetki belgesi, mali durum, devam eden davalar.",
    "5. Kararı salt çoğunlukla alın ve sözleşmeyi noterde düzenleme şeklinde yapın. Sözleşmeye bağımsız bölüm listesi (hangi daire kime) eklenmeli.",
    "6. Sözleşmede mutlaka olsun: teslim tarihi ve gecikme cezası, banka teminat mektubu, inşaat ilerledikçe kademeli tapu devri, malzeme ve marka listesi, kira yardımı ve taşınma masrafı, yapı denetim, iskan ve kat mülkiyeti tesisi yükümlülükleri, fesih şartları.",
    "7. Yasal korumalar: Müteahhit payındaki dairelerin satışı inşaatın ilerlemesine göre İdarenin izniyle yapılır. Müteahhit kaynaklı sebeple 1 yıl içinde işe başlanmaz veya iş 6 aydır durursa malikler salt çoğunlukla sözleşmeyi feshedebilir. Kat irtifakı yapım başlangıcından itibaren 6 ay içinde kurulmalıdır.",
    "8. Lisanslı danışmanlık: Bakanlığın lisansladığı kentsel dönüşüm danışmanlık ve müzakere kuruluşlarından karar alma ve müzakere için destek alınabilir."], refs: [["kdkanun", "6"], ["kdyon", "15-b"]], calc: "paydagilim" },
  { id: "kd-tevhit-emsal", t: "Tevhit ve kat artışı: dönüşümde ek hak var mı?", p: [
    "Tevhit: Üzerindeki yapıların tamamı riskli olan ve birleştirilmesi mümkün parseller, her parselde ayrı ayrı hisseleri oranında salt çoğunlukla tevhit edilebilir. Arada veya bitişikte kalan boş parseller de belirli şartlarla dâhil edilebilir. Tevhit genellikle daha verimli kat planı, otopark çözümü ve daha az ortak alan kaybı sağlar.",
    "Kat ve emsal artışı: 6306 sayılı Kanun ve Planlı Alanlar İmar Yönetmeliği, dönüşüme otomatik emsal veya kat artışı vermez. Artış ancak uygulama imar planı veya plan notlarıyla (örneğin tevhit şartına bağlı emsal artışı) mümkündür. Bu yüzden parselin plan notlarını mutlaka okuyun.",
    "Harç avantajı: Mevcut inşaat alanının 1,5 katına kadar yeni alan için belediye harç ve ücretleri alınmaz. Bu bir imar hakkı değil, harç muafiyetidir.",
    "Hak kaybı riski: Mevcut bina bugünkü emsalden fazla inşa edilmişse, yeni binada daire sayısı veya büyüklüğü azalabilir. Verim hesabıyla önceden kontrol edin."], refs: [["kdyon", "15"], ["kdyon", "16"], ["paiy", "5"]], calc: "verim" },
  { id: "kd-haklar", t: "Salt çoğunluk (50+1) kararında haklarınız", p: [
    "Hangi oran ne zaman geçerli: 07.11.2023'te yürürlüğe giren 7471 sayılı Kanundan bu yana riskli yapılarda karar, hisseleri oranında salt çoğunlukla alınır. Yani arsa paylarının yarısından fazlası yeterlidir; kişi sayısına bakılmaz. Bu tarihten önce geçerli olan oran üçte ikiydi. Eski kurala göre başlamış işlerde hangi oranın uygulanacağı için avukata danışın.",
    "Çoğunluğun yapabildikleri: Yeniden yapım, müteahhit seçimi, kat karşılığı veya hasılat paylaşımı, tevhit, ifraz ve payların satışı gibi kararları alabilir. Bir paydaşın ortaklığın giderilmesi davası açması bu kararın alınmasını ve uygulanmasını durdurmaz.",
    "Karara katılmayanın hakları: Karar ve anlaşma şartlarını içeren teklif size e-tebligat, noter veya muhtarlıkta 15 gün ilanla bildirilmelidir. Teklifi kabul etmek için 15 gün süreniz vardır. Kabul ederseniz diğer maliklerle aynı şartlarla projeye katılırsınız.",
    "Kabul etmezseniz payınız satılır, ama rayiç değerin altında satılamaz: Değeri, SPK lisanslı değerleme raporu da gözetilerek Bedel Tespiti Komisyonu belirler. İlk satışa yalnız anlaşan paydaşlar katılabilir; olmazsa kararı kabul edeceğini yazılı taahhüt eden üçüncü kişiler katılabilir. Payınızdaki ipotek veya haciz satışa engel değildir; bunlar satış bedeli üzerinde devam eder.",
    "İtiraz ve dava yolları: Riskli yapı tespitine ilanın son gününden itibaren 15 gün içinde itiraz edilebilir. 6306 kapsamındaki idari işlemlere (tespit, tahliye, satış gibi) tebliğden itibaren 30 gün içinde idare mahkemesinde dava açılabilir. Satış bedelinin eksik hesaplandığı yargı kararıyla tespit edilirse fark yasal faiziyle ödenir.",
    "Çoğunluğun yükümlülükleri: Tüm malikleri yazılı davet etmek, toplantı tutanağı ve imzalı karar düzenlemek, teklifi usulüne göre bildirmek. Bu belgeler eksikse satış başvurusu reddedilebilir.",
    "Bu bilgiler genel bilgilendirmedir. Somut durumunuz için bir avukattan, teknik konular için mimar veya mühendisten destek alın; aşağıdaki formdan uzman talebi bırakabilirsiniz."], refs: [["kdkanun", "6"], ["kdyon", "15"], ["kdyon", "15-a"], ["kdyon", "7"]], calc: "cogunluk", link: "#teklif" },
];

// ---------- Teklif formu ----------
export const KONULAR = [["danisma", "Ücretsiz danışmanlık: uzman mimar ve mühendisle görüşme"], ["teklif", "Ücretsiz dönüşüm teklifi ve verim değerlendirmesi"], ["mimar", "Mimardan destek (proje, verim, tevhit)"], ["avukat", "Avukattan destek (salt çoğunluk, sözleşme, itiraz, dava)"], ["muhendis", "Mühendisten destek (riskli yapı tespiti, güçlendirme)"], ["kurumsal", "Kurumsal üyelik teklifi"], ["musavir", "Kentsel dönüşüm danışmanından destek (müzakere, destek başvuruları)"]];
export const KVKK = "Bilgileriniz yalnızca teklif hazırlamak ve sizinle iletişim kurmak için kullanılır, üçüncü kişilerle paylaşılmaz. Talebinizi istediğiniz zaman sildirebilirsiniz (6698 sayılı KVKK).";
