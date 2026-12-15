// Konular, proje yaşam döngüsü, SSS ve hukuki metinler. Tüm metinler özgündür.

export const KONULAR_LISTE = [
  { id: "kentsel", t: "Kentsel dönüşüm", d: "Riskli yapı, salt çoğunluk kararı, destekler ve kat karşılığı.", docs: ["kdkanun", "kdyon", "kmk"], calcs: ["paydagilim", "cogunluk", "destek"], link: "#donusum", sor: ["Riskli yapı tespitine itiraz süresi ne kadar?", "Salt çoğunluğa katılmayan malikin payı nasıl satılır?"] },
  { id: "plan-imar", t: "Plan ve imar hakları", d: "Emsal, TAKS, kat adedi, çekme mesafeleri ve plan kademeleri.", docs: ["paiy", "kanun", "mekansal"], calcs: ["emsal", "verim", "bahce"], sor: ["Plan kat adedi vermemişse kaç kat yapılır?", "Emsal dışı alanlar toplamda en çok ne kadar olabilir?"] },
  { id: "yerel", t: "Büyükşehir imar yönetmelikleri", d: "16 büyükşehrin kendi imar yönetmeliği, PAİY ile yan yana.", docs: ["istanbul", "ankara", "izmir", "bursa", "antalya", "konya"], calcs: [], link: "#mevzuat", sor: ["İstanbul İmar Yönetmeliği'ne göre kapalı çıkma şartları nelerdir?"] },
  { id: "ruhsat", t: "Proje ve yapı ruhsatı", d: "Ruhsat için gerekenler, proje müellifliği, iskan.", docs: ["paiy", "kanun", "ydy"], calcs: ["yukseklik", "merdiven", "asansor"], sor: ["Yapı ruhsatı başvurusunda hangi belgeler gerekir?", "Yapı kullanma izni nasıl alınır?"] },
  { id: "mulkiyet", t: "Tapu, kat mülkiyeti ve ortak alanlar", d: "Kat irtifakı, arsa payı, yönetim planı, ortak yerler.", docs: ["kmk", "tapu"], calcs: ["tapu"], sor: ["Kat irtifakı ile kat mülkiyeti arasındaki fark nedir?", "Ortak alanlarda değişiklik için kaç malikin onayı gerekir?"] },
  { id: "denetim", t: "Yapı denetimi ve şantiye", d: "Yapı denetim kuruluşları, şantiye şefi, sorumluluklar.", docs: ["ydk", "ydy", "santiye"], calcs: [], sor: ["Şantiye şefi aynı anda kaç işte görev alabilir?", "Yapı denetim kuruluşunun sorumluluk süresi ne kadar?"] },
  { id: "yangin", t: "Yangın güvenliği", d: "Kaçış yolları, yangın merdiveni, kapı ve malzeme şartları.", docs: ["yangin"], calcs: [], sor: ["Konutlarda kaçış merdiveni sayısı nasıl belirlenir?", "Yangın merdiveni ne zaman zorunludur?"] },
  { id: "enerji", t: "Enerji performansı ve erişilebilirlik", d: "Enerji kimlik belgesi, yalıtım, engelli erişimi.", docs: ["enerji", "erisim"], calcs: [], sor: ["Enerji kimlik belgesi hangi binalarda zorunludur?"] },
  { id: "otopark", t: "Otopark ve sığınak", d: "Otopark ihtiyacı, bedel, sığınak alanı.", docs: ["otopark", "siginak"], calcs: ["otopark", "siginak"], sor: ["Otopark yeri parselde ayrılamazsa ne olur?"] },
  { id: "koruma", t: "Kıyı ve koruma alanları", d: "Kıyı kenar çizgisi, sit alanları, tescilli yapılar.", docs: ["kiyi", "kiyiy", "kultur"], calcs: [], sor: ["Kıyı kenar çizgisinden itibaren ilk 50 metrede neler yapılabilir?", "Tescilli yapıda onarım için hangi izin gerekir?"] },
  { id: "kamulastirma", t: "Kamulaştırma", d: "Bedel tespiti, uzlaşma, acele kamulaştırma.", docs: ["kamulastirma", "kdkanun"], calcs: [], sor: ["Kamulaştırma bedeli nasıl belirlenir?"] },
  { id: "yikim", t: "Yıkım", d: "Yıkım ruhsatı, yıkım planı ve güvenlik önlemleri.", docs: ["yikim", "kdyon"], calcs: [], sor: ["Yıkım ruhsatı için hangi belgeler gerekir?"] },
  { id: "plansiz", t: "Plansız alanlar ve köy yerleşimleri", d: "Planı olmayan yerlerde yapılaşma şartları.", docs: ["plansiz"], calcs: [], sor: ["Plansız alanda konut yapmak için en küçük parsel ne olmalı?"] },
  { id: "mali", t: "Harç, vergi ve maliyet", d: "Tapu harcı, emlak vergisi, dönüşüm muafiyetleri.", docs: ["kdyon"], calcs: ["tapu", "emlak", "muafiyet", "katkarsiligi"], sor: ["Kentsel dönüşümde hangi harç ve vergiler alınmaz?"] },
];

export const DONGU = [
  { t: "Arsa ve fizibilite", d: "Parselin imar durumunu öğrenin, kaç daire sığdığını ve yatırımın dönüp dönmediğini görün.", docs: ["paiy", "kanun"], calcs: ["verim", "emsal", "katkarsiligi"], link: "#parsel" },
  { t: "Tasarım", d: "Avan projeyi yönetmeliğe göre kurun: çekmeler, yükseklik, merdiven, asansör, otopark, yangın.", docs: ["paiy", "otopark", "yangin"], calcs: ["bahce", "yukseklik", "merdiven", "asansor", "otopark"] },
  { t: "Ruhsat", d: "Uygulama projeleri, yapı denetim sözleşmesi ve ruhsat başvurusu.", docs: ["ydy", "ydk", "paiy"], calcs: ["siginak"] },
  { t: "İnşaat", d: "Şantiye şefi, hakediş, denetim tutanakları ve iş güvenliği.", docs: ["santiye", "ydy"], calcs: [] },
  { t: "Satış ve mülkiyet", d: "Kat irtifakı, tapu devri, harçlar ve kat mülkiyetine geçiş.", docs: ["kmk", "tapu"], calcs: ["tapu"] },
  { t: "Kullanım ve dönüşüm", d: "İskan sonrası yönetim, ortak alanlar, yenileme ve kentsel dönüşüm.", docs: ["kmk", "kdkanun", "kdyon"], calcs: ["paydagilim", "cogunluk"], link: "#donusum" },
];

export const NEDEN = [
  ["Cevabın dayanağı", "Her hükmün yanında ilgili maddeye bağlantı", "Çoğu zaman kaynak yok veya genel web sayfası"],
  ["Güncellik", "Resmî metin mevzuat.gov.tr'den, değişiklik tarihleriyle", "Eğitim verisinin tarihine bağlı"],
  ["Yerel kurallar", "16 büyükşehir imar yönetmeliği PAİY ile yan yana", "Yerel farkları genellikle atlar"],
  ["Hesap", "Emsal, verim, otopark, kat karşılığı hesaplayıcıları", "Hesabı elle yapmanız gerekir"],
  ["Arşiv ve rapor", "Araştırmaları projeye kaydedip PDF rapor alırsınız", "Sohbet geçmişi dağınık kalır"],
];

export const ANA_SSS = [
  ["Asistanın cevapları resmî görüş müdür?", "Hayır. Cevaplar ön bilgi içindir; belediye yazısı, ruhsat veya hukuki mütalaa yerine geçmez. Uygulamadan önce ilgili idareden, güncel plan kararlarından ve bir uzmandan teyit alın."],
  ["Mevzuat ne kadar güncel?", "Metinler mevzuat.gov.tr'deki güncel hâlinden alınır; her belgenin alındığı tarih ve maddelerin son değişiklik tarihi görünür. Değişiklikler sayfası yeni düzenlemeleri tarih sırasıyla listeler."],
  ["Plan notları neden ayrı?", "Uygulama imar planı ve plan notları yönetmelikten önce gelir ve her parsel için farklıdır. Parsel dosyasına plan notunuzu girerek hesapları buna göre yorumlayabilirsiniz; il ve ilçe plan notları kademeli eklenecek."],
  ["Hangi yönetmelikler var?", "İmar Kanunu, Planlı ve Plansız Alanlar, Otopark, Sığınak, Yangın, Enerji Performansı, Yapı Denetimi, Şantiye Şefleri, Yıkım, Erişilebilirlik, Kat Mülkiyeti, Tapu, Kamulaştırma, Kıyı, Kültür Varlıkları, 6306 ve 16 büyükşehir imar yönetmeliği."],
  ["Verilerim nerede tutuluyor?", "Önizlemede her şey yalnız sizin tarayıcınızda tutulur. Canlı sürümde hesabınızla ilişkili veriler Türkiye'deki mevzuata uygun bir sunucuda saklanacak; ayrıntılar Gizlilik ve KVKK sayfalarında."],
];

const TASLAK = "Taslak metindir. Yayından önce bir avukat tarafından gözden geçirilmeli ve şirket bilgileri doldurulmalıdır.";
export const HUKUK = {
  gizlilik: { t: "Gizlilik ve çerez politikası", p: [TASLAK,
    "Bu politika, PlanNot web sitesini ve uygulamasını kullanırken hangi bilgilerin toplandığını ve nasıl kullanıldığını açıklar.",
    "Toplanan bilgiler: hesap için e-posta ve ofis adı; abonelik için fatura bilgileri (kart bilgisi ödeme kuruluşunda kalır, bizde tutulmaz); kaydettiğiniz parsel dosyaları, hesaplar ve araştırmalar; danışmanlık formunda verdiğiniz ad, telefon ve bina bilgileri; hizmetin çalışması için gerekli teknik kayıtlar.",
    "Asistana yazdığınız sorular, cevap üretilmesi için yapay zekâ hizmet sağlayıcısına iletilir. Sorularınıza kişisel veya gizli bilgi yazmamanızı öneririz.",
    "Çerezler: Yalnız oturumu açık tutmak ve tercihlerinizi (tema, son aramalar) hatırlamak için zorunlu çerez ve yerel depolama kullanılır. Reklam veya izleme çerezi kullanılmaz.",
    "Bilgiler satılmaz. Yalnız hizmeti sunmak için gerekli tedarikçilerle (barındırma, ödeme, e-posta, yapay zekâ) sözleşmeyle sınırlı olarak paylaşılır.",
    "Hesabınızı sildiğinizde kayıtlarınız 30 gün içinde silinir; yasal saklama yükümlülüğü olan fatura kayıtları hariçtir.",
    "İletişim: yayından önce doldurulacak e-posta adresi."] },
  kullanim: { t: "Kullanım şartları", p: [TASLAK,
    "PlanNot, imar ve yapı mevzuatına erişim, hesaplama ve araştırma için bir yardımcı araçtır. Sunulan bilgiler ön bilgidir; resmî imar durumu, ruhsat, belediye yazısı veya hukuki görüş yerine geçmez.",
    "Mevzuat metinleri mevzuat.gov.tr'den alınır. Metinlerde gecikme veya aktarım hatası olabilir; bağlayıcı olan Resmî Gazete'de yayımlanan metindir.",
    "Yapay zekâ cevapları hata içerebilir. Kullanıcı, cevapları kaynak maddelerle karşılaştırmak ve uygulamadan önce yetkili idare ve uzmanla teyit etmekle yükümlüdür.",
    "Abonelikler aylık yenilenir; istediğiniz zaman iptal edebilirsiniz, iptal dönem sonunda geçerli olur. Ücret iadesi tüketici mevzuatına göre yapılır.",
    "Hesabınızı başkalarıyla paylaşmamayı, hizmeti otomatik araçlarla toplu veri çekmek için kullanmamayı kabul edersiniz.",
    "Bu şartlar Türkiye Cumhuriyeti hukukuna tabidir."] },
  kvkk: { t: "KVKK aydınlatma metni", p: [TASLAK,
    "Veri sorumlusu: yayından önce doldurulacak şirket unvanı ve adresi.",
    "İşlenen kişisel veriler: kimlik (ad soyad), iletişim (telefon, e-posta), müşteri işlem (abonelik, fatura), talep bilgileri (danışmanlık formundaki taşınmaz bilgileri) ve işlem güvenliği kayıtları.",
    "Amaçlar: üyelik ve aboneliğin yürütülmesi, danışmanlık ve teklif taleplerine dönüş yapılması, hizmetin güvenliği ve iyileştirilmesi, yasal yükümlülüklerin yerine getirilmesi.",
    "Hukuki sebepler: sözleşmenin kurulması ve ifası, hukuki yükümlülük, meşru menfaat ve gerektiğinde açık rıza (6698 sayılı Kanun md. 5).",
    "Aktarım: barındırma, ödeme, e-posta ve yapay zekâ hizmet sağlayıcılarına, yalnız hizmetin gerektirdiği ölçüde; yurt dışına aktarım gerekiyorsa Kanun'un 9. maddesine uygun olarak.",
    "Haklarınız: verilerinizin işlenip işlenmediğini öğrenme, düzeltme, silme, itiraz ve zararın giderilmesini isteme (6698 sayılı Kanun md. 11). Başvurularınızı yayından önce doldurulacak e-posta adresine iletebilirsiniz."] },
};
