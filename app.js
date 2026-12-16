// PlanNot önizleme: tek sayfa, hash ile gezinme. Veriler data/*.json (mevzuat.gov.tr'den derlendi).
import { AUTH_ACIK, authBaslat, authHesap, kayitOl, girisYap, sifreSifirla, yeniSifre, dogrulamaTekrar, bilgiGuncelle, cikisYap } from "./uyelik.js";
import { KONULAR_LISTE, DONGU, NEDEN, ANA_SSS, HUKUK } from "./icerik.js";
import { ekKur } from "./ek.js";
import { ADIMLAR, DESTEKLER, ISTANBUL, IST_KAYNAK, IST_OFIS, KD_GUNCEL, KD_REHBER, KONULAR, KVKK } from "./kd.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n, d = 2) => Number(n).toLocaleString("tr-TR", { maximumFractionDigits: d });
const tl = (n) => "₺" + fmt(Math.round(n), 0);
const trDate = (iso) => { const [y, m, d] = iso.slice(0, 10).split("-"); return `${d}.${m}.${y}`; };
const norm = (s) => s.toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (t) => new RegExp(`(?<![a-z0-9])${reEsc(t)}`, "g");
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* yok */ } },
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- Üyelik (DENEME MODU) ----------
const PLANS = [
  { id: "ucretsiz", name: "Ücretsiz", price: 0, tag: "Denemek için", f: ["Mevzuat asistanı, günde 5 soru", "37 belgelik mevzuat kütüphanesi ve karşılaştırma", "Kentsel dönüşüm rehberleri, destekler ve hesaplar", "Tüm hesaplayıcılar, 1 parsel dosyası", "Ücretsiz uzman danışmanlığı talebi"] },
  { id: "bireysel", name: "Bireysel", price: 599, tag: "Tek mimar", f: ["Ücretsiz paketteki her şey", "Sınırsız parsel dosyası", "Hesapları projelere kaydetme", "Parsel raporunu kopyalama ve PDF rapor", "e-Fatura"] },
  { id: "ofis", name: "Ofis", price: 1499, tag: "2–5 kişilik ofis", f: ["Bireysel paketteki her şey", "Asistan günde 300 soru", "Raporda ofis adı", "E-posta ve telefon desteği", "3 kullanıcı (yakında)"] },
];
// Karşılaştırma: [satır, ücretsiz, bireysel, ofis, kurumsal]; true = var, false = yok, metin = açıklama. "yakında" ile başlayanlar henüz yok.
const PLAN_KOLON = [["ucretsiz", "Ücretsiz"], ["bireysel", "Bireysel"], ["ofis", "Ofis"], ["kurumsal", "Kurumsal"]];
const PLAN_TABLO = [
  ["Yapay zekâ asistanı ve araştırma", [
    ["Mevzuat asistanı: kaynak maddeli cevap", "Günde 5 soru", "Günde 100 soru", "Günde 300 soru", "İhtiyaca göre"],
    ["Mevzuat + web birlikte araştırma (güncel duyurular)", false, true, true, true],
    ["Büyükşehir yönetmeliğine göre cevap", true, true, true, true],
    ["Madde karşılaştırma (PAİY ve büyükşehir yan yana)", true, true, true, true],
    ["Karşılaştırmada yapay zekâ fark özeti", false, true, true, true],
    ["Araştırma geçmişi", true, true, true, true],
    ["Araştırmayı projeye arşivleme", false, true, true, true],
    ["PDF rapor (araştırma, karşılaştırma, parsel)", false, true, true, true],
  ]],
  ["Kentsel dönüşüm", [
    ["Adım adım süreç, haklar ve rehberler", true, true, true, true],
    ["Hibe, kredi, kira yardımı ve İstanbul ilçe sayfaları", true, true, true, true],
    ["Dönüşüm hesapları (size kaç m² düşer, salt çoğunluk, destek, kredi, harç)", true, true, true, true],
    ["Ücretsiz uzman danışmanlığı talebi", true, true, true, true],
    ["Dönüşüm hesaplarını projeye kaydetme", false, true, true, true],
    ["Malik listesi ve karar tutanağı taslağı", false, "yakında", "yakında", "yakında"],
  ]],
  ["Parsel ve imar", [
    ["Parsel dosyası", "1 dosya", "Sınırsız", "Sınırsız", "Sınırsız"],
    ["Yan yana parsel (tevhit) ile hesap", true, true, true, true],
    ["Parselde kaç daire sığar, kaç m² (verim)", true, true, true, true],
    ["Tüm imar, yapı ve mali hesaplayıcılar, dayanak maddesiyle", true, true, true, true],
    ["Hesapları projelere kaydetme (Projelerim)", false, true, true, true],
    ["Parsel raporunu kopyalama", false, true, true, true],
    ["Raporda ofis adı", false, false, true, true],
  ]],
  ["Mevzuat", [
    ["37 belge: kanunlar, yönetmelikler, 16 büyükşehir imar yönetmeliği; tam metin arama", true, true, true, true],
    ["Mevzuat değişiklikleri akışı", true, true, true, true],
    ["Mevzuat değişikliği e-posta bildirimi", false, "yakında", "yakında", "yakında"],
    ["İl ve ilçe plan notları", false, "yakında", "yakında, öncelikli", "yakında, öncelikli"],
  ]],
  ["Ekip ve destek", [
    ["Kullanıcı sayısı", "1", "1", "3 (yakında)", "İhtiyaca göre"],
    ["Destek", "E-posta", "E-posta", "E-posta ve telefon", "Size atanmış temsilci"],
    ["e-Fatura", false, true, true, true],
  ]],
];
const SSS = [
  ["Taahhüt var mı?", "Hayır. Abonelik aylıktır, Hesabım sayfasından tek adımda iptal edersiniz; dönem sonuna kadar kullanmaya devam edersiniz."],
  ["Kentsel dönüşüm bölümü ücretli mi?", "Hayır. Süreç, haklar, destekler ve hesaplar herkese açıktır. Kaydetme, rapor ve çoklu dosya gibi çalışma araçları ücretli paketlerdedir."],
  ["Ücretsiz danışmanlık gerçekten ücretsiz mi?", "Evet. Formu dolduran herkes uzman mimar ve mühendislerden ön görüşme alır. Proje ve sözleşme işleri ayrıca tekliflendirilir."],
  ["Ödeme nasıl alınır?", "Canlı sürümde kart bilgisi bizde tutulmaz; ödeme iyzico veya PayTR'nin güvenli sayfasında yapılır. Fiyatlara KDV dahildir."],
  ["\"Yakında\" yazan özellikler ne zaman gelecek?", "Bu özellikler geliştirme sırasındadır. Paketinizdeki yakında özellikler hazır olduğunda ek ücret olmadan açılır."],
];
const acct = () => AUTH_ACIK ? authHesap() : store.get("plannot.account", null);
const paid = () => { const a = acct(); return !!a && a.plan !== "ucretsiz"; };

// ---------- Mevzuat ----------
let DOCS = []; // data/index.json
const CORE = ["paiy", "kanun", "otopark", "siginak", "kdkanun", "kdyon"];
const GRUP = [["yonetmelik", "İmar ve yapı yönetmelikleri"], ["kanun", "Kanunlar"], ["kentsel", "Kentsel dönüşüm"], ["yerel", "Büyükşehir imar yönetmelikleri"]];
const doc = (k) => DOCS.find((d) => d.key === k);
const loading = {};
const addIdx = (k) => { IDX = IDX.filter((e) => e.doc !== k).concat(M[k].articles.map((a) => { const tx = a.blocks.map(btext).join("\n"); return { doc: k, a, tx, nx: norm(tx), nt: norm(a.title || "") }; })); };
const ensure = (k) => M[k] ? Promise.resolve(M[k]) : (loading[k] ||= fetch(`data/${k}.json`).then((r) => r.json()).then((j) => { M[k] = j; addIdx(k); return j; }));
const allLoaded = () => DOCS.every((d) => M[d.key]);
const ensureAll = (onp) => { let n = DOCS.filter((d) => M[d.key]).length; return Promise.all(DOCS.map((d) => ensure(d.key).then(() => onp && onp(++n, DOCS.length)))); };
const M = {}; // key -> json
let IDX = [];
const OTOPARK_EK = "https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.24408-Ek.docx";
const label = (a) => a.kind === "MADDE" ? `Madde ${a.no}` : `${a.kind === "GEÇİCİ MADDE" ? "Geçici Madde" : "Ek Madde"} ${a.no}`;
const btext = (b) => b.type === "p" ? b.text : b.cells.join(" | ");
const art = (doc, id) => M[doc].articles.find((a) => a.id === id);
const hl = (text, q) => {
  const terms = norm(q || "").split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return esc(text);
  const n = norm(text), mk = new Array(text.length).fill(false);
  for (const t of terms) for (const m of n.matchAll(wordRe(t))) for (let k = m.index; k < m.index + t.length; k++) mk[k] = true;
  let out = "", on = false;
  for (let i = 0; i < text.length; i++) { if (mk[i] !== on) { out += on ? "</mark>" : "<mark>"; on = mk[i]; } out += esc(text[i]); }
  return out + (on ? "</mark>" : "");
};
const AM = /(\((?:Başlığı ile [Bb]irlikte\s+)?(?:Değişik|Ek|Mülga|İptal)[^)]*:\s*(?:RG-)?\d[^)]*\))/;
const rich = (t, q) => t.split(AM).map((p) => AM.test(p) && p.startsWith("(") ? `<span class="am">${esc(p)}</span>` : hl(p, q)).join("");

function search(q, onlyDoc) {
  const terms = norm(q).split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return [];
  const nm = q.trim().match(/^(?:madde|md\.?)?\s*(\d+)$/i);
  const hits = [];
  for (const e of IDX) {
    if (onlyDoc && e.doc !== onlyDoc) continue;
    let score = 0, matched = 0;
    for (const t of terms) {
      const it = wordRe(t).test(e.nt), c = (e.nx.match(wordRe(t)) || []).length;
      if (it || c) matched++;
      score += (it ? 20 : 0) + Math.min(c, 10);
    }
    if (nm && e.a.no === nm[1] && e.a.kind === "MADDE") { matched = terms.length; score += e.doc === "paiy" ? 120 : 100; }
    if (!matched) continue;
    if (matched === terms.length) score += 1000;
    if (e.doc === "paiy") score += 1;
    let pos = -1;
    for (const t of terms) { const p = e.nx.search(wordRe(t)); if (p > -1 && (pos < 0 || p < pos)) pos = p; }
    const s = Math.max(0, pos - 90);
    hits.push({ ...e, score, snip: (s ? "…" : "") + e.tx.slice(s, s + 240).replace(/\n/g, " ") + "…" });
  }
  return hits.sort((x, y) => y.score - x.score).slice(0, 40);
}

// ---------- Alıntılar ----------
const quote = (doc, id, idx, ref) => {
  const a = art(doc, id);
  return { ref, href: `#m-${doc}-${id}`, title: a.title, text: idx.map((i) => btext(a.blocks[i])).join("\n") };
};
const quotesHtml = (qs) => `<details class="q"><summary>Dayanak: mevzuat metni</summary>${qs.map((q) => `<p class="qref"><a href="${esc(q.href)}"${q.href.startsWith("http") ? ' rel="noopener" target="_blank"' : ""}>${esc(q.ref)}${q.title ? " – " + esc(q.title) : ""}</a></p><blockquote>${esc(q.text)}</blockquote>`).join("")}</details>`;
const resHtml = (rows) => `<dl class="res">${rows.map(([k, v, cls]) => `<div class="${cls || ""}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

// ---------- Hesaplayıcılar ----------
const YN = [["hayir", "Hayır"], ["evet", "Evet"]];
const BOLGE = [["konut", "Konut"], ["konutTicaret", "Zemin katı ticaret yapılabilen konut"], ["ticaret", "Ticaret"], ["karmaKonut", "Karma, üst katlar konut"], ["karmaDiger", "Karma, üst katlar konut dışı"]];
const yukseklik = (bolge, n, asma) => {
  const B = { konut: [3.6, null, 3.6], konutTicaret: [4.5, null, 3.6], ticaret: [4.5, 5.5, 4], karmaKonut: [4.5, 5.5, 3.6], karmaDiger: [4.5, 5.5, 4] };
  let [z, za, o] = B[bolge];
  if (bolge === "konut" && n <= 3) { z = 4; o = 4; }
  const zemin = asma === "evet" && za ? za : z;
  return { zemin, diger: o, H: zemin + (n - 1) * o };
};

// ---------- Verim: parselde kaç daire, kaç m² ----------
const MIX = [["1+1", "p11", "n11", 15, 55], ["2+1", "p21", "n21", 50, 90], ["3+1", "p31", "n31", 35, 125]];
function verim(v) {
  const A = +v.alan || 0, K = +v.kaks || 0; if (!(A > 0 && K > 0)) return null;
  const bonus = +v.bonus || 0, duvar = v.duvar == null || v.duvar === "" ? 12 : +v.duvar;
  const E = A * K * (1 + bonus / 100);
  const tabanT = (+v.taks || 0) > 0 ? A * v.taks : Infinity;
  const cephe = +v.cephe || 0, der = +v.derinlik || 0;
  const tabanC = cephe > 0 && der > 0 ? Math.max(0, cephe - 2 * (+v.yan || 0)) * Math.max(0, der - (+v.on || 0) - (+v.arka || 0)) : Infinity;
  const taban = Math.min(tabanT, tabanC), kat = Math.floor(+v.kat || 0);
  const cap = kat > 0 && isFinite(taban) ? taban * kat : Infinity, Eu = Math.min(E, cap);
  const mix = MIX.map(([ad, pk, nk, dp, dn]) => ({ ad, p: v[pk] == null || v[pk] === "" ? dp : Math.max(0, +v[pk]), n: v[nk] == null || v[nk] === "" ? dn : Math.max(0, +v[nk]) })).filter((m) => m.p > 0 && m.n > 0);
  const P = mix.reduce((t, m) => t + m.p, 0); if (!P) return null;
  const avgNet = mix.reduce((t, m) => t + m.p * m.n, 0) / P, avgB = avgNet * (1 + duvar / 100);
  const n = Math.floor(Eu / avgB + 1e-9);
  const raw = mix.map((m) => n * m.p / P), cnt = raw.map(Math.floor);
  let left = n - cnt.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - cnt[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => cnt[i]++);
  const net = mix.reduce((t, m, i) => t + cnt[i] * m.n, 0);
  return { A, E, taban, tabanT, tabanC, kat, Eu, kayip: E - Eu, n, mix, cnt, net, avgNet, maxIns: Eu * 1.3, bonus };
}
const verimRows = (r) => [
  ["Emsale konu alan" + (r.bonus ? ` (plan notu +%${fmt(r.bonus)})` : ""), `${fmt(r.E, 0)} m²`],
  ["Taban alanı", isFinite(r.taban) ? `${fmt(r.taban, 0)} m²${r.tabanC < r.tabanT ? " (çekme mesafeleri belirleyici)" : ""}` : "TAKS girilmedi"],
  ...(r.kayip > 0.5 ? [["Kat sınırı nedeniyle kullanılamayan emsal", `${fmt(r.kayip, 0)} m²`, "bad"]] : []),
  ["Daire sayısı (tahmini)", `${r.n} daire`, "ok"],
  ...r.mix.map((m, i) => [`${m.ad} (${fmt(m.n, 0)} m² net)`, `${r.cnt[i]} adet`]),
  ["Toplam net konut alanı", `${fmt(r.net, 0)} m²`],
  ...(r.kat > 0 ? [["Kat başına daire", `${fmt(r.n / r.kat, 1)}`]] : []),
  ["Emsal dışı dâhil en çok inşaat alanı", `${fmt(r.maxIns, 0)} m² (emsal dışı %30 sınırıyla)`],
];
const YOL = [[7, 2], [10, 3], [12, 4], [15, 5], [20, 6], [25, 8], [35, 10], [50, 14], [Infinity, 18]];

const CALCS = [
  { id: "emsal", g: "imar", t: "Emsal (KAKS) ve TAKS", d: "Toplam inşaat alanı ve en çok taban alanı.",
    f: [["alan", "İmar parseli alanı (m²)", 1000], ["kaks", "KAKS (emsal)", 1.5], ["taks", "TAKS", 0.4]],
    q: () => [quote("paiy", "4", [59, 99], "PAİY md. 4 (tt), (cccc)"), quote("paiy", "21", [0], "PAİY md. 21/1"), quote("paiy", "20", [2], "PAİY md. 20/3")],
    run: ({ alan: A, kaks: K, taks: T }) => {
      if (!(A > 0 && K > 0 && T > 0)) return null;
      const e = A * K, t = A * T;
      return { rows: [["Emsale konu katlar alanı", `${fmt(e)} m²`], ["En çok taban alanı", `${fmt(t)} m²`], ["Tam tabanla kat karşılığı", `${fmt(e / t, 1)} kat`]], sum: `KAKS ${fmt(K)}, TAKS ${fmt(T)} → emsal ${fmt(e)} m², taban ${fmt(t)} m²` };
    }, note: "Taban alanı, TAKS ile bahçe mesafelerine göre bulunan alanın küçüğüdür (md. 20/3)." },
  { id: "bahce", g: "imar", t: "Bahçe (çekme) mesafeleri", d: "Kat adedi ve yüksekliğe göre asgari ön, yan, arka bahçe.",
    f: [["kat", "Kat adedi (zemin üstü bodrumlar dâhil)", 6], ["h", "Görünen bina yüksekliği (m)", 20], ["ek", "60,50 m'den sonra artan kat sayısı", 0]],
    q: () => [quote("paiy", "23", [0, 1, 2, 3, 4, 8], "PAİY md. 23/1")],
    run: ({ kat, h, ek }) => {
      const n = Math.floor(kat), E = Math.floor(ek || 0);
      if (!(n > 0 && h > 0)) return null;
      const tall = h >= 60.5, on = tall ? 15 + E * 0.5 : 5, yan = tall ? 15 + E * 0.5 : 3 + Math.max(0, n - 4) * 0.5;
      return { rows: [["Ön bahçe", `en az ${fmt(on)} m`], ["Yan bahçe", `en az ${fmt(yan)} m`], ["Arka bahçe", `en az ${fmt(yan)} m`], ["Uygulanan kural", tall ? "md. 23/1-g (60,50 m ve üzeri)" : n > 4 ? `md. 23/1-ç (${n - 4} kat × 0,50 m)` : "md. 23/1-a, b, c"]],
        sum: `${n} kat, ${fmt(h)} m → ön ${fmt(on)} m, yan/arka ${fmt(yan)} m` };
    }, note: "Park alanına komşu cephelerde 0,50 m artış uygulanmaz. Son alan yalnız 60,50 m ve üzeri binalarda kullanılır." },
  { id: "yukseklik", g: "imar", t: "Kat ve bina yüksekliği", d: "Plan belirlememişse kullanıma göre en çok bina yüksekliği.",
    f: [["bolge", "Plan kullanımı", "konut", BOLGE], ["kat", "Kat adedi (bodrum hariç)", 5], ["asma", "Zemin kat asma katlı (ticaret/karma)", "hayir", YN]],
    q: () => [quote("paiy", "28", [0, 1, 2, 3, 4, 5, 6], "PAİY md. 28/1"), quote("paiy", "28", [9], "PAİY md. 28/4")],
    run: ({ bolge, kat, asma }) => {
      const n = Math.floor(kat); if (!(n > 0)) return null;
      const r = yukseklik(bolge, n, asma);
      return { rows: [["Zemin kat (en çok)", `${fmt(r.zemin)} m`], ["Diğer katlar (en çok)", `${fmt(r.diger)} m`], ["En çok bina yüksekliği", `${fmt(r.H)} m`], ["Hesap", `${fmt(r.zemin)} + ${n - 1} × ${fmt(r.diger)}`]], sum: `${n} kat → en çok ${fmt(r.H)} m` };
    }, note: "İskân edilen katların iç yüksekliği 2,60 m'den az olamaz (md. 28/4)." },
  { id: "yol", g: "imar", t: "Yol genişliğine göre kat", d: "2017 öncesi planlarda kat adedi yoksa en çok kat.",
    f: [["yol", "Plandaki yol genişliği (m)", 12]],
    q: () => [quote("paiy", "9", Array.from({ length: 15 }, (_, i) => i), "PAİY md. 9/1")],
    run: ({ yol }) => { if (!(yol > 0)) return null; const k = YOL.find(([m]) => yol <= m)[1]; return { rows: [["En çok kat adedi (bodrum hariç)", `${k} kat`]], sum: `${fmt(yol)} m yol → ${k} kat` }; } },

  { id: "verim", g: "imar", t: "Parselde kaç daire sığar?", d: "Emsal, TAKS, kat ve çekmelere göre daire sayısı ve net m².",
    f: [["alan", "Parsel alanı (m²)", 1000], ["kaks", "KAKS (emsal)", 1.5], ["taks", "TAKS", 0.35], ["kat", "Kat adedi (bilinmiyorsa 0)", 5], ["cephe", "Parsel cephe genişliği (m, isteğe bağlı)", 0], ["derinlik", "Parsel derinliği (m, isteğe bağlı)", 0], ["on", "Ön bahçe (m)", 5], ["yan", "Yan bahçe (m)", 3], ["arka", "Arka bahçe (m)", 3], ["bonus", "Plan notu emsal artışı (%)", 0], ["duvar", "Duvar ve şaft payı (%)", 12], ["p11", "1+1 oranı (%)", 15], ["n11", "1+1 net m²", 55], ["p21", "2+1 oranı (%)", 50], ["n21", "2+1 net m²", 90], ["p31", "3+1 oranı (%)", 35], ["n31", "3+1 net m²", 125]],
    q: () => [quote("paiy", "21", [0], "PAİY md. 21/1"), quote("paiy", "22", [15], "PAİY md. 22/1-l"), quote("paiy", "5", [7], "PAİY md. 5/8"), quote("paiy", "20", [2], "PAİY md. 20/3")],
    run: (v) => { const r = verim(v); if (!r) return null; return { rows: verimRows(r), sum: `${fmt(r.A)} m², KAKS ${fmt(+v.kaks)} → ${r.n} daire, ${fmt(r.net, 0)} m² net` }; },
    note: "Ön tahmindir. Daire alanları emsale giren brüt alan olarak net + duvar payı kabul edilir; balkon (net alanın %20'sine kadar) ve ortak merdiven emsal dışıdır. Otopark, sığınak ve plan notları sonucu değiştirebilir; kesin sonuç için mimari avan proje gerekir." },

  { id: "merdiven", g: "yapi", t: "Merdiven basamağı", d: "Kat yüksekliğine göre basamak sayısı, rıht ve genişlik.",
    f: [["h", "Kat yüksekliği, döşemeden döşemeye (m)", 3.0], ["asansor", "Binada asansör var mı?", "evet", YN], ["tur", "Merdiven türü", "konut", [["konut", "Konutta ortak merdiven"], ["diger", "Diğer yapılarda ortak merdiven"], ["ic", "Bağımsız bölüm içi (konut)"]]]],
    q: () => [quote("paiy", "31", [1, 6, 7], "PAİY md. 31")],
    run: ({ h, asansor, tur }) => {
      if (!(h > 0)) return null;
      const max = asansor === "evet" ? 0.18 : 0.16, n = Math.ceil(h / max - 1e-9), a = (h / n) * 100;
      const bMin = Math.max(27, 60 - 2 * a), bMax = 64 - 2 * a, ok = bMax >= 27;
      const w = { konut: 1.2, diger: 1.5, ic: 1.0 }[tur];
      return { rows: [["Basamak sayısı (en az)", `${n} adet`], ["Rıht yüksekliği", `${fmt(a, 1)} cm (en çok ${fmt(max * 100, 0)} cm)`], ["Basamak genişliği (2a+b=60–64)", ok ? `${fmt(bMin, 1)}–${fmt(bMax, 1)} cm` : "Formül 27 cm altına düşüyor: basamak sayısını artırın", ok ? "" : "bad"], ["Kol ve sahanlık genişliği", `en az ${fmt(w)} m`]],
        sum: `${fmt(h)} m kat → ${n} basamak, rıht ${fmt(a, 1)} cm, genişlik ${fmt(bMin, 1)}–${fmt(bMax, 1)} cm` };
    }, note: "Konutta kol genişliği, yangın yönetmeliğine göre hesaplanan kaçış genişliğinden de az olamaz." },
  { id: "asansor", g: "yapi", t: "Asansör zorunluluğu", d: "Kat adedi ve kullanıma göre asansör şartı ve kabin ölçüleri.",
    f: [["kat", "Kat adedi (kullanılan bodrumlar dâhil)", 5], ["tekbb", "Tek bağımsız bölümlü konut mu?", "hayir", YN], ["umumi", "Umumi bina mı?", "hayir", YN], ["alan", "Kullanılabilir katlar alanı (m²)", 1200], ["konutbb", "Zemin üstünde konut bağımsız bölüm sayısı", 10]],
    q: () => [quote("paiy", "34", [0, 1, 3, 4], "PAİY md. 34")],
    run: ({ kat, tekbb, umumi, alan, konutbb }) => {
      const n = Math.floor(kat); if (!(n > 0)) return null;
      let sart = "Zorunlu değil", adet = 0;
      if (tekbb === "evet" && umumi !== "evet") sart = "Zorunlu değil (tek bağımsız bölümlü konut)";
      else if (n >= 4) { sart = "Asansör tesisi zorunlu"; adet = 1; }
      else if (n === 3) sart = "Asansör yeri bırakılmalı";
      if (umumi === "evet" && n > 1) { sart = "Asansör tesisi zorunlu (umumi bina)"; adet = Math.max(adet, 1); }
      const iki = (umumi === "evet" && alan > 800 && n > 3) || n >= 10 || konutbb > 20;
      if (iki) adet = Math.max(adet, 2);
      const rows = [["Sonuç", sart, adet ? "ok" : ""], ["En az asansör sayısı", adet ? `${adet} adet${iki ? " (biri yangına dayanıklı, kesintisiz güçlü)" : ""}` : "—"],
        ["Kabin (tek asansörlü)", "dar kenar ≥ 1,20 m, alan ≥ 1,80 m², kapı ≥ 0,90 m"], ["Kapı önü sahanlık", "sürgülü kapıda ≥ 1,20 m, dışa açılanda ≥ 1,50 m"]];
      if (n >= 10) rows.push(["Sedye asansörü", "en az biri dar kenar ≥ 1,20 m, alan ≥ 2,52 m², kapı ≥ 1,10 m"]);
      return { rows, sum: `${n} kat → ${sart}${adet ? `, en az ${adet} asansör` : ""}` };
    } },
  { id: "piyes", g: "yapi", t: "Oda ölçüleri kontrolü", d: "Konuttaki zorunlu piyeslerin dar kenar ve alanlarını kontrol eder.",
    f: [["od", "Oturma odası dar kenar (m)", 3.2], ["oa", "Oturma odası net alan (m²)", 14], ["yd", "Yatak odası dar kenar (m)", 2.8], ["ya", "Yatak odası net alan (m²)", 10], ["md", "Mutfak dar kenar (m)", 1.8], ["ma", "Mutfak net alan (m²)", 5], ["bd", "Banyo dar kenar (m)", 1.6], ["ba", "Banyo net alan (m²)", 3.5], ["td", "Tuvalet dar kenar (m)", 1.0], ["ta", "Tuvalet net alan (m²)", 1.2], ["hol", "En dar hol/koridor genişliği (m)", 1.2]],
    q: () => [quote("paiy", "29", [0, 1, 2, 3, 4, 5, 6, 7, 8], "PAİY md. 29")],
    run: (v) => {
      const R = [["Oturma odası", v.od, v.oa, 3, 12], ["Yatak odası", v.yd, v.ya, 2.5, 9], ["Mutfak", v.md, v.ma, 1.5, 3.3], ["Banyo", v.bd, v.ba, 1.5, 3], ["Tuvalet", v.td, v.ta, 1, 1.2]];
      const rows = R.map(([n, d, a, dm, am]) => { const ok = d >= dm && a >= am; return [n, ok ? "Uygun" : `Yetersiz: en az ${fmt(dm)} m ve ${fmt(am)} m²`, ok ? "ok" : "bad"]; });
      const hok = v.hol >= 1.2; rows.push(["Hol ve koridor", hok ? "Uygun" : "Yetersiz: en az 1,20 m", hok ? "ok" : "bad"]);
      const bad = rows.filter((r) => r[2] === "bad").length;
      return { rows, sum: bad ? `${bad} piyes yetersiz` : "Tüm piyesler uygun" };
    } },
  { id: "balkon", g: "yapi", t: "Emsal dışı balkon", d: "Bağımsız bölüme göre emsale girmeyen en çok balkon alanı.",
    f: [["net", "Bağımsız bölüm net alanı (m²)", 100], ["balkon", "Projedeki açık balkon alanı (m²)", 15]],
    q: () => [quote("paiy", "22", [15], "PAİY md. 22/1-l")],
    run: ({ net, balkon }) => {
      if (!(net > 0)) return null;
      const max = net * 0.2, fazla = Math.max(0, (balkon || 0) - max);
      return { rows: [["Emsal dışı en çok balkon", `${fmt(max)} m²`], ["Emsale eklenecek kısım", fazla ? `${fmt(fazla)} m²` : "Yok", fazla ? "bad" : "ok"]], sum: `${fmt(net)} m² bağımsız bölüm → ${fmt(max)} m² emsal dışı balkon` };
    }, note: "Balkonun açık çıkma şartlarını taşıması gerekir (md. 22/1-l)." },
  { id: "otopark", g: "yapi", t: "Otopark ihtiyacı", d: "Konut ve ticari alanlara göre en az otopark sayısı.",
    f: [["d1", "80 m² altı daire sayısı (brüt)", 0], ["d2", "80–120 m² daire sayısı", 8], ["d3", "120–180 m² daire sayısı", 4], ["d4", "180 m² ve üzeri daire sayısı", 0], ["dukkan", "Dükkân, mağaza, banka alanı (emsale konu m²)", 0], ["buro", "Büro alanı (emsale konu m²)", 0], ["market", "Market alanı (m²)", 0]],
    q: () => [quote("otopark", "8", [0, 1, 2, 3], "Otopark Yön. md. 8"), { ref: "Otopark Yönetmeliği Ek-1 (resmî ek, docx)", href: OTOPARK_EK, title: "", text: "1- Meskenler: 80 m² altı her 3 daire için 1 adet; 80 m²'den 120 m²'ye kadar (120 m² hariç) her 2 daire için 1 adet; 120 m²'den 180 m²'ye kadar (180 m² hariç) her daire için 1 adet; 180 m² ve üzeri her daire için 2 adet.\nDükkân, Mağaza, Banka: her bağımsız bölüm için en az 1 adet olmak kaydıyla 50 m² için.\nMarket, Süpermarket: 40 m² için.\nBüro Binaları: her bağımsız bölüm için en az 1 adet olmak kaydıyla 50 m² için." }],
    run: ({ d1, d2, d3, d4, dukkan, buro, market }) => {
      const mesken = d1 / 3 + d2 / 2 + d3 + d4 * 2, ticari = dukkan / 50 + buro / 50 + market / 40;
      const top = Math.ceil(mesken + ticari - 1e-9);
      if (!(top > 0)) return null;
      return { rows: [["Konut otoparkı", `${fmt(mesken, 2)}`], ["Ticari otopark", `${fmt(ticari, 2)}`], ["Toplam (üste yuvarlanmış)", `${top} araç`, "ok"]], sum: `Toplam en az ${top} otopark` };
    }, note: "Dükkân ve bürolarda her bağımsız bölüm için en az 1 otopark aranır. Belediyeler bu sayıları artırabilir (md. 8/2)." },
  { id: "siginak", g: "yapi", t: "Sığınak ihtiyacı (konut)", d: "Konut binalarında serpinti sığınağı gerekip gerekmediği ve alanı.",
    f: [["o1", "1 odalı bağımsız bölüm sayısı", 0], ["o2", "2 odalı bağımsız bölüm sayısı", 6], ["o3", "3 ve daha fazla odalı bağımsız bölüm sayısı", 6]],
    q: () => [quote("siginak", "7", [1, 2, 3, 11], "Sığınak Yön. md. 7"), quote("siginak", "8", [2, 3, 6, 8, 10], "Sığınak Yön. md. 8")],
    run: ({ o1, o2, o3 }) => {
      const bb = o1 + o2 + o3; if (!(bb > 0)) return null;
      if (bb < 10) return { rows: [["Sonuç", "10'dan az bağımsız bölümlü konutta sığınak aranmaz", "ok"]], sum: `${bb} bağımsız bölüm → sığınak aranmaz` };
      const kisi = 2 * o1 + 3 * o2 + 4 * o3, wc = Math.floor(kisi / 100) + (kisi % 100 > 50 ? 1 : 0);
      const debi = kisi <= 50 ? 1.8 : kisi <= 150 ? 3 : 4.5;
      return { rows: [["Sığınak kişi sayısı", `${kisi} kişi`], ["En az net sığınak alanı", `${kisi} m² (tuvalet, duş, mutfak nişi hariç)`, "ok"], ["Tuvalet ve lavabo", wc ? `${wc} kadın + ${wc} erkek` : "100 kişi altı: ayrıca aranmaz"], ["Çıkış", kisi > 100 ? "100 m² üstü: iki çıkış zorunlu" : "Bir çıkış (dik açı dönüşlü, demir kapı)"], ["İç yükseklik", "en az 2,40 m"], ["Koruma havalandırması", `kişi başı ${fmt(debi)} m³/saat`]],
        sum: `${bb} bağımsız bölüm → ${kisi} kişi, en az ${kisi} m² sığınak` };
    } },

  { id: "katkarsiligi", g: "mali", t: "Kat karşılığı", d: "Emsale göre daire sayısı ve arsa sahibi–müteahhit paylaşımı.",
    f: [["alan", "İmar parseli alanı (m²)", 1000], ["kaks", "KAKS (emsal)", 1.5], ["daire", "Ortalama daire emsal alanı (m²)", 100], ["pay", "Arsa sahibi payı (%)", 45], ["ek", "Emsal dışı alan payı (%) (merdiven, balkon, otopark)", 30], ["maliyet", "İnşaat maliyeti (₺/m², brüt)", 25000]],
    q: () => [quote("paiy", "4", [59], "PAİY md. 4 (tt)"), quote("paiy", "22", [15], "PAİY md. 22/1-l")],
    run: ({ alan, kaks, daire, pay, ek, maliyet }) => {
      if (!(alan > 0 && kaks > 0 && daire > 0)) return null;
      const em = alan * kaks, brut = em * (1 + (ek || 0) / 100), n = Math.floor(em / daire), arsa = Math.round(n * (pay || 0) / 100);
      return { rows: [["Emsale konu alan", `${fmt(em)} m²`], ["Tahmini toplam inşaat alanı", `${fmt(brut, 0)} m²`], ["Daire sayısı", `${n} daire`], ["Arsa sahibine", `${arsa} daire`, "ok"], ["Müteahhide", `${n - arsa} daire`], ["Tahmini inşaat maliyeti", maliyet ? tl(brut * maliyet) : "—"]],
        sum: `${n} daire: arsa sahibi ${arsa}, müteahhit ${n - arsa}` };
    }, note: "Tahmindir: daire alanı, emsal dışı oran ve maliyet projeye göre değişir. Payı sözleşme belirler." },
  { id: "tapu", g: "mali", t: "Tapu harcı", d: "Alım satımda alıcı ve satıcının ödeyeceği harç.",
    f: [["bedel", "Satış bedeli (₺)", 5000000], ["rayic", "Emlak vergisi değeri (₺)", 3000000], ["oran", "Harç oranı, taraf başına (%)", 2], ["doner", "Döner sermaye ücreti (₺)", 6681]],
    q: () => [{ ref: "492 sayılı Harçlar Kanunu, (4) sayılı tarife – 2026 uygulaması", href: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=492&MevzuatTur=1&MevzuatTertip=4", title: "", text: "Tapu harcı alıcı ve satıcı için ayrı ayrı binde 20'dir (%2). Harç, beyan edilen satış değeri üzerinden alınır; beyan edilen değer emlak vergisi değerinden düşük olamaz. Döner sermaye ücreti tapu müdürlüğüne göre değişir (2026 ortalaması yaklaşık 6.681 TL, Milliyet, 12.01.2026)." }],
    run: ({ bedel, rayic, oran, doner }) => {
      if (!(bedel > 0)) return null;
      const matrah = Math.max(bedel, rayic || 0), h = matrah * (oran || 0) / 100;
      return { rows: [["Harç matrahı", tl(matrah)], ["Alıcı harcı", tl(h)], ["Satıcı harcı", tl(h)], ["Toplam (döner sermaye dâhil)", tl(2 * h + (doner || 0)), "ok"]], sum: `${tl(matrah)} üzerinden toplam ${tl(2 * h + (doner || 0))}` };
    } },
  { id: "emlak", g: "mali", t: "Emlak vergisi", d: "2026 oranlarıyla yıllık emlak vergisi.",
    f: [["deger", "Emlak vergisi değeri (₺)", 3000000], ["tur", "Taşınmaz türü", "konut", [["konut", "Konut"], ["isyeri", "İşyeri"], ["arsa", "Arsa"], ["arazi", "Arazi"]]], ["bsehir", "Büyükşehir sınırında mı?", "evet", YN]],
    q: () => [{ ref: "1319 sayılı Emlak Vergisi Kanunu md. 8 ve 18 – 2026 oranları (PwC Türkiye derlemesi)", href: "https://www.pwc.com.tr/emlak-vergisi-oranlari", title: "", text: "Normal yörelerde: konut binde 1, işyeri binde 2, arsa binde 3, arazi binde 1. Büyükşehir belediye sınırları ve mücavir alanlarda oranlar iki kat uygulanır: konut binde 2, işyeri binde 4, arsa binde 6, arazi binde 2." }],
    run: ({ deger, tur, bsehir }) => {
      if (!(deger > 0)) return null;
      const r = { konut: 1, isyeri: 2, arsa: 3, arazi: 1 }[tur] * (bsehir === "evet" ? 2 : 1), v = deger * r / 1000;
      return { rows: [["Oran", `binde ${r}`], ["Yıllık vergi", tl(v), "ok"], ["Taksit (Mayıs ve Kasım)", `2 × ${tl(v / 2)}`]], sum: `binde ${r} → yıllık ${tl(v)}` };
    }, note: "Emekli ve tek konut muafiyetleri ile afet riskli alan artışları hesaba katılmamıştır." },
  { id: "ecri", g: "mali", t: "Ecri misil (tahmini)", d: "Haksız kullanım tazminatının emsal kiraya göre kaba tahmini.",
    f: [["kira", "Bugünkü aylık emsal kira (₺)", 20000], ["ay", "Haksız kullanım süresi (ay)", 36], ["hisse", "Davacının hisse oranı (%)", 50], ["artis", "Yıllık kira artışı (%)", 30]],
    q: () => [{ ref: "Yöntem notu", href: "#rehber-ecri-misil", title: "", text: "Ecri misil yasada formülle belirlenmez; mahkemede bilirkişi, emsal kira bedelleri ve yıllık artışlarla hesaplar. Talep genellikle dava tarihinden geriye 5 yılla sınırlıdır. Bu hesap yalnızca ön tahmindir." }],
    run: ({ kira, ay, hisse, artis }) => {
      if (!(kira > 0 && ay > 0)) return null;
      let top = 0; const n = Math.floor(ay);
      // Girilen kira bugünkü değerdir; geriye gidildikçe her yıl için artış oranı kadar düşülür.
      for (let k = 0; k < n; k++) top += kira / Math.pow(1 + (artis || 0) / 100, Math.floor(k / 12));
      const pay = top * (hisse || 0) / 100;
      return { rows: [["Süre", `${n} ay${n > 60 ? " (5 yıl sınırına dikkat)" : ""}`, n > 60 ? "bad" : ""], ["Toplam kira değeri", tl(top)], ["Hisseye düşen", tl(pay), "ok"]], sum: `${n} ay, %${fmt(hisse)} hisse → ${tl(pay)}` };
    } },
  { id: "cogunluk", g: "donusum", t: "Salt çoğunluk kontrolü (arsa payına göre)", d: "Her satıra bir malik: ad; arsa payı; evet veya hayır.",
    f: [["liste", "Malikler", "Daire 1; 1/8; evet\nDaire 2; 1/8; evet\nDaire 3; 1/8; hayır\nDaire 4; 1/8; evet\nDaire 5; 1/8; hayır\nDaire 6; 1/8; evet\nDükkân; 2/8; hayır", "ta"]],
    q: () => [quote("kdkanun", "6", [25], "6306 K. md. 6/16"), quote("kdyon", "15", [1, 3], "6306 Y. md. 15/1 ve 15/3")],
    run: ({ liste }) => {
      const rows = String(liste || "").split(/\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
        const fr = l.match(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/), num = fr ? null : l.split(/[;\t]/).slice(1).join(" ").match(/\d+(?:[.,]\d+)?/);
        const val = fr ? parseFloat(fr[1].replace(",", ".")) / parseFloat(fr[2].replace(",", ".")) : num ? parseFloat(num[0].replace(",", ".")) : 0;
        return { val, yes: /(^|[;\s\t])(evet|kabul|e|\+)\s*$/i.test(l) };
      }).filter((r) => r.val > 0);
      if (!rows.length) return null;
      const tot = rows.reduce((t, r) => t + r.val, 0), yes = rows.filter((r) => r.yes).reduce((t, r) => t + r.val, 0), pct = (yes / tot) * 100;
      const ok = pct > 50, need = ok ? 0 : tot / 2 - yes;
      return { rows: [["Malik sayısı", `${rows.length} (evet: ${rows.filter((r) => r.yes).length})`], ["Evet diyenlerin arsa payı", `%${fmt(pct, 2)}`], ["Sonuç", ok ? "Salt çoğunluk sağlandı; karar alınabilir" : "Salt çoğunluk yok", ok ? "ok" : "bad"], ...(ok ? [] : [["Eksik pay", need > 1e-9 ? `toplamın en az %${fmt((need / tot) * 100, 2)}'si kadar pay daha, artı bir pay` : "Tam yarı; yarıdan fazlası gerekir, bir malik daha katılmalı"]])], sum: `Evet %${fmt(pct, 1)} → ${ok ? "karar alınabilir" : "çoğunluk yok"}` };
    }, note: "Kişi sayısı değil arsa payı sayılır; yarıdan fazlası (%50 + en küçük pay) gerekir. Arsa paylarını tapudan aynen yazın." },
  { id: "paydagilim", g: "donusum", t: "Dönüşümde size kaç m² düşer?", d: "Yeni binada maliklere ve size düşecek net alan.",
    f: [["alan", "Parsel alanı (m², tevhit varsa toplam)", 800], ["kaks", "KAKS (emsal)", 2], ["bonus", "Plan notu emsal artışı (%)", 0], ["yeniNet", "Yeni dairelerin ortalama net m²", 95], ["duvar", "Duvar ve şaft payı (%)", 12], ["pay", "Maliklere verilecek oran (kat karşılığı, %)", 50], ["mevcutDaire", "Mevcut bağımsız bölüm sayısı", 8], ["mevcutNet", "Sizin dairenizin bugünkü net m²", 85], ["arsaPay", "Sizin arsa payınız (%, boşsa eşit pay)", 0]],
    q: () => [quote("kdkanun", "6", [0], "6306 K. md. 6/1"), quote("paiy", "21", [0], "PAİY md. 21/1")],
    run: ({ alan, kaks, bonus, yeniNet, duvar, pay, mevcutDaire, mevcutNet, arsaPay }) => {
      if (!(alan > 0 && kaks > 0 && yeniNet > 0 && pay > 0 && mevcutDaire > 0)) return null;
      const E = alan * kaks * (1 + (bonus || 0) / 100), n = Math.floor(E / (yeniNet * (1 + (duvar || 0) / 100)) + 1e-9), N = n * yeniNet;
      const malik = N * pay / 100, oran = arsaPay > 0 ? arsaPay / 100 : 1 / mevcutDaire, siz = malik * oran, deg = mevcutNet > 0 ? (siz / mevcutNet - 1) * 100 : null;
      const mDaire = Math.round(n * pay / 100);
      return { rows: [["Yeni bina daire sayısı", `${n} daire (${fmt(N, 0)} m² net)`], ["Maliklere düşen", `${mDaire} daire, ${fmt(malik, 0)} m² net`], ["Müteahhide kalan", `${n - mDaire} daire`], ["Size düşen net alan", `${fmt(siz, 0)} m²`, "ok"], ...(deg != null ? [["Bugüne göre", `${deg >= 0 ? "+" : ""}%${fmt(deg, 0)}`, deg >= 0 ? "ok" : "bad"]] : []), ...(mDaire < mevcutDaire ? [["Uyarı", "Maliklere düşen daire sayısı mevcut bağımsız bölüm sayısından az; ek ödeme veya küçülme gündeme gelir", "bad"]] : [])],
        sum: `${n} daire, size ${fmt(siz, 0)} m² net${deg != null ? ` (bugüne göre ${deg >= 0 ? "+" : ""}%${fmt(deg, 0)})` : ""}` };
    }, note: "Oran ve daire büyüklükleri sözleşmeyle belirlenir. Bu hesap pazarlıkta referans içindir." },
  { id: "destek", g: "donusum", t: "Destek tahmini: hibe, kredi, kira yardımı", d: "Bina için Yarısı Bizden ve 6306 kira yardımı toplamı.",
    f: [["konut", "Konut sayısı", 8], ["isyeri", "İşyeri sayısı", 1], ["kiraci", "Kiracı oturan bağımsız bölüm", 2], ["kira", "Aylık kira yardımı tutarı (₺)", 5500], ["sure", "Kira yardımı süresi (ay)", 18]],
    q: () => [{ ref: `Yarısı Bizden tutarları (A Haber, 12.08.2026) – güncelleme ${KD_GUNCEL}`, href: "#donusum-destekler", title: "", text: "Konut başına 875.000 TL hibe, 875.000 TL kredi, 125.000 TL taşınma. İlk işyeri 437.500 TL hibe, 437.500 TL kredi, 125.000 TL taşınma; her ek işyeri 875.000 TL kredi. 31.12.2026'ya kadar riskli tespit edilen İstanbul binaları." }, quote("kdyon", "16", [1, 9], "6306 Y. md. 16/1 ve 16/3")],
    run: ({ konut, isyeri, kiraci, kira, sure }) => {
      konut = Math.floor(konut || 0); isyeri = Math.floor(isyeri || 0); kiraci = Math.floor(kiraci || 0);
      if (!(konut + isyeri > 0)) return null;
      const hibe = konut * 875000 + (isyeri > 0 ? 437500 : 0), kredi = konut * 875000 + (isyeri > 0 ? 437500 + (isyeri - 1) * 875000 : 0), tas = (konut + (isyeri > 0 ? 1 : 0)) * 125000;
      const kMalik = Math.max(0, konut - kiraci) * (kira || 0) * (sure || 0), kKiraci = kiraci * 2 * (kira || 0);
      return { rows: [["Yarısı Bizden hibe", tl(hibe), "ok"], ["Yarısı Bizden kredi", tl(kredi)], ["Taşınma desteği", tl(tas)], ["Malik kira yardımı (oturan malikler)", `${tl(kMalik)} (${Math.max(0, konut - kiraci)} × ${sure} ay)`], ["Kiracılara bir defalık", tl(kKiraci)], ["Geri ödemesiz toplam (hibe + taşınma + kira)", tl(hibe + tas + kMalik + kKiraci), "ok"]],
        sum: `Hibe ${tl(hibe)}, kredi ${tl(kredi)}, kira yardımı ${tl(kMalik + kKiraci)}` };
    }, note: "Kira yardımı alan faiz desteği alamaz; programların bir arada kullanımı başvuru sırasında ayrıca kontrol edilir. Aylık kira tutarını güncel resmî duyuruya göre girin." },
  { id: "kredi", g: "donusum", t: "Kentsel dönüşüm kredisi taksiti", d: "3 milyon TL'ye kadar, 180 ay, ilk yıl ödemesiz kredi.",
    f: [["tutar", "Kredi tutarı (₺, en çok 3.000.000)", 3000000], ["faiz", "Aylık faiz (%)", 0.69], ["vade", "Toplam vade (ay)", 180], ["odemesiz", "Ödemesiz dönem (ay)", 12], ["ekle", "Ödemesiz dönem faizi anaparaya eklensin mi?", "evet", [["hayir", "Hayır"], ["evet", "Evet"]]], ["gelir", "Belgeli aylık hane geliri (₺)", 80000]],
    q: () => [{ ref: "Habertürk, 06.04.2026 – İstanbul'da kentsel dönüşüm kredisi", href: "https://www.haberturk.com/istanbul-da-kentsel-donusum-kredisine-basvurular-basladi-3875190-ekonomi", title: "", text: "3 milyon TL'ye kadar, aylık en çok %0,69 faiz, 180 aya kadar vade, 1 yıl ödemesiz. İndirimlerle faiz %0,59'a iner. Taksit belgeli hane gelirinin %70'ini aşamaz." }],
    run: ({ tutar, faiz, vade, odemesiz, ekle, gelir }) => {
      const P0 = Math.min(tutar || 0, 3000000), r = (faiz || 0) / 100, g = Math.floor(odemesiz || 0), m = Math.floor(vade || 0) - g;
      if (!(P0 > 0 && m > 0)) return null;
      const P = ekle === "evet" ? P0 * Math.pow(1 + r, g) : P0, t = r > 0 ? P * r / (1 - Math.pow(1 + r, -m)) : P / m, lim = (gelir || 0) * 0.7;
      return { rows: [["Kullanılan kredi", tl(P0) + (tutar > 3000000 ? " (3 milyon TL sınırı)" : "")], ["Aylık taksit", tl(t), "ok"], ["Taksit sayısı", `${m} ay`], ["Toplam geri ödeme", tl(t * m)], ["Gelir sınırı (%70)", gelir ? `${tl(lim)} → ${t <= lim ? "uygun" : "aşıyor"}` : "—", gelir ? (t <= lim ? "ok" : "bad") : ""]],
        sum: `${tl(P0)}, ${m} ay → aylık ${tl(t)}` };
    }, note: "Ödemesiz dönemde faizin nasıl işletileceği bankanın sözleşmesine göre değişir; iki seçeneği karşılaştırın." },
  { id: "muafiyet", g: "donusum", t: "Harç muafiyeti alanı (1,5 kat)", d: "Belediye harç ve ücretlerinden muaf olan yeni inşaat alanı.",
    f: [["mevcut", "Mevcut binanın inşaat alanı (m²)", 1200], ["yeni", "Yeni binanın inşaat alanı (m²)", 2100], ["birim", "Harç ve ücretlerin m² başı tutarı (₺, isteğe bağlı)", 0]],
    q: () => [quote("kdyon", "16", [19], "6306 Y. md. 16/10")],
    run: ({ mevcut, yeni, birim }) => {
      if (!(mevcut > 0 && yeni > 0)) return null;
      const muaf = Math.min(yeni, mevcut * 1.5), har = yeni - muaf;
      return { rows: [["Muafiyet sınırı", `${fmt(mevcut * 1.5, 0)} m²`], ["Muaf alan", `${fmt(muaf, 0)} m²`, "ok"], ["Harç alınacak alan", `${fmt(har, 0)} m²`, har > 0 ? "bad" : ""], ...(birim ? [["Tahmini harç", tl(har * birim)]] : [])], sum: `Muaf ${fmt(muaf, 0)} m², harçlı ${fmt(har, 0)} m²` };
    } },
];
const GROUPS = [["imar", "İmar hesapları"], ["yapi", "Yapı ve proje kontrolleri"], ["mali", "Mali hesaplar"], ["donusum", "Kentsel dönüşüm hesapları"]];

// ---------- Parsel dosyası ----------
const ILLER = "Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kırıkkale,Kırklareli,Kırşehir,Kilis,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak".split(",");
const TKGM = "https://parselsorgu.tkgm.gov.tr/";
const files = () => store.get("plannot.parsels", []);
const saveFiles = (l) => store.set("plannot.parsels", l);
const parcelLabel = (p) => `${p.il || "?"} / ${p.ilce || "?"} / ${p.mahalle || "?"} · ${p.ada || "?"} ada ${p.parsel || "?"} parsel`;
const totalArea = (f) => f.parseller.reduce((s, p) => s + (Number(p.alan) || 0), 0);

function fileReport(f) {
  const A = totalArea(f), out = [];
  const kat = Number(f.kat) || (Number(f.yol) > 0 ? YOL.find(([m]) => f.yol <= m)[1] : 0);
  const get = (id) => CALCS.find((c) => c.id === id);
  if (A && f.kaks && f.taks) out.push(["emsal", get("emsal").run({ alan: A, kaks: +f.kaks, taks: +f.taks })]);
  if (!f.kat && f.yol) out.push(["yol", get("yol").run({ yol: +f.yol })]);
  if (kat) {
    const y = get("yukseklik").run({ bolge: f.bolge, kat, asma: "hayir" });
    out.push(["yukseklik", y]);
    const H = Number(f.hmax) || yukseklik(f.bolge, kat, "hayir").H;
    out.push(["bahce", get("bahce").run({ kat, h: H, ek: 0 })]);
    out.push(["asansor", get("asansor").run({ kat, tekbb: "hayir", umumi: "hayir", alan: A * (+f.kaks || 0), konutbb: 0 })]);
  }
  if (A && f.kaks) { const vr = get("verim").run({ alan: A, kaks: +f.kaks, taks: +f.taks || "", kat: kat || 0 }); if (vr) out.push(["verim", vr]); }
  if (A && f.kaks) out.push(["katkarsiligi", get("katkarsiligi").run({ alan: A, kaks: +f.kaks, daire: 100, pay: 45, ek: 30, maliyet: 0 })]);
  return { A, kat, items: out.filter(([, r]) => r) };
}


// ---------- Teklif ön değerlendirmesi ----------
const parsePay = (s) => { const m = String(s || "").match(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/); if (m) return parseFloat(m[1].replace(",", ".")) / parseFloat(m[2].replace(",", ".")); const n = parseFloat(String(s || "").replace(",", ".")); return n > 0 ? (n > 1 ? n / 100 : n) : 0; };
function teklifDeger(o) {
  const A = +o.alan || 0; if (!(A > 0)) return null;
  const kaks = +o.kaks || 0, out = [], lines = [];
  if (!kaks) { out.push(["Emsal", "KAKS girilmedi; daire hesabı için imar durumundaki emsal gerekli", "bad"]); }
  const base = { alan: A, kaks, taks: +o.taks || "", kat: +o.kat || 0, bonus: +o.bonus || 0 };
  const r1 = kaks ? verim(base) : null, r2 = kaks && +o.komsu > 0 ? verim({ ...base, alan: A + +o.komsu }) : null;
  if (r1) { out.push(["Bu parselde", `${r1.n} daire, ${fmt(r1.net, 0)} m² net`, "ok"]); lines.push(`Bu parselde yaklaşık ${r1.n} daire (${fmt(r1.net, 0)} m² net).`); if (r1.kayip > 0.5) out.push(["Kat sınırı", `${fmt(r1.kayip, 0)} m² emsal kullanılamıyor`, "bad"]); }
  if (r2) { out.push(["Tevhitle", `${r2.n} daire (${r2.n - r1.n >= 0 ? "+" : ""}${r2.n - r1.n})`, r2.n > r1.n ? "ok" : ""]); lines.push(`Komşu parsellerle tevhitte ${r2.n} daire.`); }
  else out.push(["Tevhit", "Komşu parsel alanı girilmedi. Riskli yapılı parseller salt çoğunlukla tevhit edilebilir (6306 Y. md. 15/8)"]);
  out.push(["Kat / emsal artışı", +o.bonus > 0 ? `Plan notuna göre %${fmt(+o.bonus)} artış hesaba katıldı` : "Mevzuatta dönüşüme otomatik artış yok; yalnız plan notu verirse. Harç muafiyeti mevcut alanın 1,5 katına kadar."]);
  const r = r2 || r1, md = +o.mevcutDaire || 0;
  if (r && md > 0) {
    const pay = parsePay(o.arsaPay) || 1 / md;
    const sizin = [45, 50, 55].map((k) => r.net * k / 100 * pay);
    out.push(["Size düşebilecek net alan", `${fmt(sizin[0], 0)}–${fmt(sizin[2], 0)} m² (%45–55 kat karşılığı)`, "ok"]);
    if (+o.mevcutNet > 0) { const d = (sizin[1] / +o.mevcutNet - 1) * 100; out.push(["Bugüne göre (%50)", `${d >= 0 ? "+" : ""}%${fmt(d, 0)}`, d >= 0 ? "ok" : "bad"]); }
    lines.push(`Kat karşılığı %45–55 ile size düşebilecek net alan ${fmt(sizin[0], 0)}–${fmt(sizin[2], 0)} m².`);
  }
  const ilce = ISTANBUL.find((i) => norm(i.ad) === norm(o.ilce || "")), ist = o.il === "İstanbul";
  if (ist) { const pr = ilce ? ilce.programlar : ["yarisi", "iadsp"]; out.push(["Destekler", pr.map((p) => DESTEKLER.find((d) => d.id === p).t.split(" (")[0]).join(", ") + ", kira yardımı"]); }
  else out.push(["Destekler", "6306 kira yardımı ve harç muafiyetleri; kredi programı ilinize göre değişir"]);
  if (o.rapor !== "var") out.push(["İlk adım", o.rapor === "basvuru" ? "Rapor kesinleşmesini bekleyin; itiraz süresi 15 gün" : "Lisanslı kuruluşa riskli yapı tespiti yaptırın; maliklerden biri yeterli"]);
  return { rows: out, ozet: lines.join(" ") };
}

// ---------- Rehberler (özgün metin) ----------
const REHBER = [
  { id: "emsal-kaks", t: "Emsal (KAKS) nedir, nasıl hesaplanır?", p: [
    "Emsal ya da KAKS, parselde yapılabilecek toplam kat alanının parsel alanına oranıdır. 1.000 m² parselde KAKS 1,50 ise emsale konu toplam alan 1.500 m²'dir.",
    "Bodrum, asma kat ve çatı arası piyesleri de kullanılabiliyorsa emsale girer. Balkonların bir kısmı, merdiven evi, sığınak ve otopark gibi alanlar ise belirli sınırlarla emsal dışında kalır.",
    "Emsal dışı alanların listesi ve sınırları için md. 22'ye, katlar alanının tanımı için md. 21'e bakın."], refs: [["paiy", "21"], ["paiy", "22"]], calc: "emsal" },
  { id: "taks", t: "TAKS ve taban alanı", p: [
    "TAKS, binanın zemine oturan izdüşüm alanının parsel alanına oranıdır. 1.000 m² parselde TAKS 0,40 ise taban alanı en çok 400 m² olabilir.",
    "Plan aksini söylemiyorsa uygulanacak taban alanı, TAKS ile bulunan alan ile bahçe mesafeleri bırakıldıktan sonra kalan alanın küçüğüdür."], refs: [["paiy", "20"]], calc: "emsal" },
  { id: "cekme-mesafesi", t: "Çekme (bahçe) mesafeleri", p: [
    "Plan aksini söylemiyorsa ön bahçe en az 5 m, yan ve arka bahçe en az 3 m'dir.",
    "Dört kattan yüksek binalarda yan ve arka bahçe, 4 katın üzerindeki her kat için 0,50 m artar. Görünen yüksekliği 60,50 m ve üzeri binalarda tüm cephelerde en az 15 m çekilir.",
    "Plan notlarında farklı çekme mesafesi yazıyorsa plan hükmü uygulanır."], refs: [["paiy", "23"]], calc: "bahce" },
  { id: "imar-durumu", t: "İmar durumu belgesi nasıl okunur?", p: [
    "İmar durumu (çap) belgesi parselin plandaki kullanımını, emsal ve TAKS değerlerini, en çok yükseklik veya kat adedini, yapı nizamını ve çekme mesafelerini gösterir. Belediyenin imar müdürlüğünden alınır.",
    "Belgede yazmayan konularda uygulama imar planı notları, onlarda da hüküm yoksa Planlı Alanlar İmar Yönetmeliği uygulanır.",
    "Parsel dosyasında bu değerleri girerek tüm hesapları tek raporda görebilirsiniz."], refs: [["paiy", "5"], ["kanun", "8"]], calc: null },
  { id: "kat-karsiligi", t: "Kat karşılığı nasıl hesaplanır?", p: [
    "Önce emsale konu toplam alan bulunur (parsel alanı × KAKS). Bu alan ortalama daire alanına bölünerek daire sayısı tahmin edilir.",
    "Arsa sahibi ile müteahhit arasındaki paylaşım oranı sözleşmeyle belirlenir. Emsal dışı alanlar (merdiven, balkon, otopark) toplam inşaat alanını ve maliyeti artırır."], refs: [["paiy", "22"]], calc: "katkarsiligi" },
  { id: "ecri-misil", t: "Ecri misil nedir?", p: [
    "Ecri misil, bir taşınmazın sahibinin izni olmadan kullanılması karşılığında istenebilen haksız işgal tazminatıdır. Hisseli taşınmazlarda paydaşlar arasında da istenebilir.",
    "Tutarı yasada formülle belirlenmez. Mahkeme bilirkişi aracılığıyla emsal kira bedellerine ve yıllık artışlara bakarak hesaplar. Talep genellikle geriye dönük 5 yılla sınırlıdır.",
    "Buradaki hesaplayıcı yalnız ön fikir verir; hukuki işlem için avukata danışın."], refs: [], calc: "ecri" },
  ...KD_REHBER.map((g) => ({ ...g, kd: true })),
];


// ---------- Yapay zekâ, karşılaştırma, PDF ----------
const idLabel = (id) => { const [k, n] = id.startsWith("gecici-") ? ["Geçici md.", id.slice(7)] : id.startsWith("ek-") ? ["Ek md.", id.slice(3)] : ["md.", id]; return `${k} ${n}`; };
const LIMIT = { ucretsiz: 5, bireysel: 100, ofis: 300 };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const usage = () => { const u = store.get("plannot.ai", {}); return u.day === today() ? u.n : 0; };
const plan = () => acct()?.plan || "ucretsiz";
// Canlı asistan: Cloudflare Worker arka ucu (index.html'deki <meta name="plannot-ai">)
const AI_API = (document.querySelector('meta[name="plannot-ai"]')?.content || "").replace(/\/$/, "");
const srvKalan = () => { const k = store.get("plannot.aikalan", {}); return k.day === today() ? k.kalan : null; };
async function aiStream(payload, onText) {
  let r;
  try { r = await fetch(AI_API + "/sor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }); }
  catch { throw { msg: "Asistana bağlanılamadı. İnternet bağlantınızı kontrol edin." }; }
  if (!r.ok) { const j = await r.json().catch(() => ({})); if (j.kalan === 0) store.set("plannot.aikalan", { day: today(), kalan: 0 }); throw { msg: j.hata || "Cevap alınamadı." }; }
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = "", text = "", web = [];
  for (;;) {
    const { value, done } = await rd.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue;
      const ev = JSON.parse(line);
      if (ev.t) { text += ev.t; onText && onText({ text }); }
      if (ev.hata) throw { msg: ev.hata };
      if (ev.bitti) { store.set("plannot.aikalan", { day: today(), kalan: ev.kalan }); web = ev.web || []; }
    }
  }
  if (!text) throw { msg: "Cevap alınamadı." };
  return { text, sources: web };
}
let SAMPLE; const getSample = async () => { if (SAMPLE !== undefined) return SAMPLE; try { SAMPLE = window.claude && window.claude.use ? await Promise.race([window.claude.use("sample"), new Promise((r) => setTimeout(() => r(null), 20000))]) : null; } catch { SAMPLE = null; } return SAMPLE; };
let DL; const getDl = async () => { if (DL !== undefined) return DL; try { DL = window.claude && window.claude.use ? await Promise.race([window.claude.use("downloads"), new Promise((r) => setTimeout(() => r(null), 15000))]) : null; } catch { DL = null; } return DL; };
const STOP = new Set("ve veya ile icin ne nedir nasil kac hangi mi mu midir midir olmali olur olan gerekir gerekiyor var yok bir bu su da de ki en cok az kadar gore ise icinde uzere hakkinda nelerdir neler ne zaman zaman yapilir yapilabilir".split(" "));
async function retrieve(q, il, k = 8) {
  await ensureAll();
  const stems = [...new Set(norm(q).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => /^\d+$/.test(w) ? w : w.length > 5 ? w.slice(0, Math.max(5, w.length - 3)) : w))];
  if (!stems.length) return [];
  const lk = il ? DOCS.find((d) => d.g === "yerel" && d.il === il)?.key : null;
  const scored = [];
  for (const e of IDX) {
    const g = doc(e.doc).g;
    let sc = 0, m = 0;
    for (const t of stems) { const re = wordRe(t), it = re.test(e.nt), c = (e.nx.match(wordRe(t)) || []).length; if (it || c) m++; sc += (it ? 12 : 0) + Math.min(c, 6); }
    if (!m) continue;
    sc *= 0.4 + 0.6 * (m / stems.length);
    if (g === "yerel") sc += e.doc === lk ? 25 : -1000; else if (lk) sc -= 2;
    if (e.doc === "paiy") sc += 3;
    scored.push([sc, e]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  const out = [], per = {};
  for (const [, e] of scored) { if ((per[e.doc] = (per[e.doc] || 0) + 1) > 4) continue; out.push(e); if (out.length >= k) break; }
  const pn = pnRetrieve(q, il, stems);
  const mz = out.slice(0, k - pn.length).map((e) => ({ doc: e.doc, id: e.a.id, ref: `${doc(e.doc).short} ${label(e.a)}${e.a.title ? " – " + e.a.title : ""}`, text: e.tx.slice(0, 2200) }));
  return [...pn, ...mz].map((r, i) => ({ tag: `K${i + 1}`, ...r }));
}
// İlçe adı geçen veya İstanbul seçili + "plan notu" geçen sorularda plan notu kayıtlarını da kaynak yap (en çok 3)
function pnRetrieve(q, il, stems) {
  const nq = norm(q), ilce = ISTANBUL.find((i) => nq.includes(norm(i.ad)));
  if (!ilce && !(il === "İstanbul" && /plan not/.test(nq))) return [];
  const sc = [];
  for (const r of pnAll()) {
    if (ilce && r.ilce !== ilce.ad) continue;
    const t = norm(r.baslik + " " + r.notlar.join(" ")), x = norm(r.metin || "");
    let s = 0;
    for (const w of stems) { if (ilce && norm(ilce.ad).startsWith(w)) continue; s += (t.match(wordRe(w)) || []).length * 3 + Math.min((x.match(wordRe(w)) || []).length, 4); }
    if (!s) continue;
    sc.push([s + (r.notlar.length ? 4 : 0), r]);
  }
  sc.sort((a, b) => b[0] - a[0]);
  return sc.slice(0, 3).map(([, r]) => ({ doc: "pn", id: r.id, href: "#pn-" + r.id, ref: `Plan notu · ${r.ilce} · ${pnKisa(r)}${r.onay ? " (onay " + trDate(r.onay) + ")" : ""}`, text: (r.notlar.length ? r.notlar.map((n) => "“" + n + "”").join("\n").slice(0, 6000) + "\n\nİlan metni: " : "") + (r.metin || "").slice(0, 1600) }));
}
const AI_RULES = `Sen PlanNot'un Türkçe imar ve yapı mevzuatı asistanısın. Kullanıcı mimar, mühendis veya bina malikidir.
Kurallar:
- Cevabı yalnız aşağıdaki MADDELER'e dayandır. Her hükmün sonuna dayandığı maddenin etiketini köşeli parantezle yaz, örnek [K2].
- Maddelerde cevap yoksa bunu açıkça söyle; tahmin etme, madde uydurma.
- Uygulama imar planı ve plan notlarının, büyükşehir imar yönetmeliklerinin farklı hüküm getirebileceğini gerektiğinde hatırlat.
- "Plan notu ·" ile başlayan kaynaklar belediye ilanlarından alınmış plan notlarıdır; kendi plan alanında yönetmelikten önce uygulanır. Bunları kullanırken plan adını ve onay tarihini yaz, sonradan değişmiş olabileceğini ve belediyeden teyit edilmesi gerektiğini belirt.
- Biçim: önce 1-2 cümlelik kısa cevap; sonra "## Ayrıntılar" başlığı altında madde işaretli liste; gerekiyorsa "## Dikkat" başlığı. Sayıları ve süreleri aynen ver. 250 kelimeyi geçme.`;
const refHref = (r) => r.href ? esc(r.href) : `#m-${r.doc}-${esc(r.id)}`;
const mdHtml = (t, refs) => {
  const inl = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[(K\d+)\]/g, (m, k) => { const r = refs.find((z) => z.tag === k); return r ? `<a class="cite" href="${refHref(r)}" title="${esc(r.ref)}">${k}</a>` : m; }).replace(/\[W(\d*)\]/g, '<span class="cite w">web</span>');
  let out = "", ul = false;
  for (const line of t.split("\n")) {
    const l = line.trim();
    if (/^[-*•]\s+/.test(l)) { if (!ul) { out += "<ul>"; ul = true; } out += `<li>${inl(l.replace(/^[-*•]\s+/, ""))}</li>`; continue; }
    if (ul) { out += "</ul>"; ul = false; }
    if (!l) continue;
    out += /^#{1,4}\s/.test(l) ? `<h3>${inl(l.replace(/^#+\s*/, ""))}</h3>` : `<p>${inl(l)}</p>`;
  }
  return out + (ul ? "</ul>" : "");
};
const plain = (t) => t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s*/gm, "").replace(/^[-*•]\s+/gm, "• ");
let JSPDF;
const loadScript = (src) => new Promise((ok, no) => { const e = document.createElement("script"); e.src = src; e.onload = ok; e.onerror = no; document.head.append(e); });
const b64 = (buf) => { let s = ""; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
async function makePdf({ title, meta, sections, sources }) {
  if (!JSPDF) {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    const [r, b] = await Promise.all(["fonts/LiberationSans-Regular.ttf", "fonts/LiberationSans-Bold.ttf"].map((u) => fetch(u).then((x) => x.arrayBuffer())));
    JSPDF = { C: window.jspdf.jsPDF, r: b64(r), b: b64(b) };
  }
  const d = new JSPDF.C({ unit: "mm", format: "a4" });
  d.addFileToVFS("L.ttf", JSPDF.r); d.addFont("L.ttf", "L", "normal"); d.addFileToVFS("LB.ttf", JSPDF.b); d.addFont("LB.ttf", "L", "bold");
  const W = 210, M0 = 18, CW = W - 2 * M0; let y = 20;
  const need = (h) => { if (y + h > 280) { d.addPage(); y = 20; } };
  const text = (t, size, bold, color = [20, 17, 15], gap = 1.6) => { d.setFont("L", bold ? "bold" : "normal"); d.setFontSize(size); d.setTextColor(...color); for (const ln of d.splitTextToSize(String(t), CW)) { need(size * 0.45); d.text(ln, M0, y); y += size * 0.42; } y += gap; };
  d.setFillColor(29, 43, 216); d.rect(0, 0, W, 6, "F");
  text("PlanNot", 10, true, [29, 43, 216], 3); text(title, 17, true, [20, 17, 15], 1.5); if (meta) text(meta, 9, false, [93, 97, 112], 4);
  for (const sc of sections) { if (sc.h) { y += 2; text(sc.h, 12.5, true, [29, 43, 216], 1.5); } for (const para of String(sc.body || "").split("\n")) if (para.trim()) text(para, 10.5, false, [20, 17, 15], 1.4); }
  if (sources?.length) { y += 2; text("Kaynaklar", 12.5, true, [29, 43, 216], 1.5); for (const s2 of sources) text(s2, 9, false, [93, 97, 112], 1); }
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) { d.setPage(i); d.setFont("L", "normal"); d.setFontSize(8); d.setTextColor(120, 120, 130); d.text(`PlanNot · ön bilgidir, resmî görüş değildir · ${new Date().toLocaleDateString("tr-TR")} · ${i}/${n}`, M0, 290); }
  return d.output("blob");
}
async function savePdf(args, filename, statusEl) {
  const say = (t) => statusEl && (statusEl.textContent = t);
  if (!paid()) { say("PDF rapor Bireysel ve üstü paketlerde."); return; }
  say("PDF hazırlanıyor…");
  try {
    const blob = await makePdf(args); window.__pdf = blob;
    const dl = await getDl();
    if (!dl) { say(`PDF hazır (${Math.round(blob.size / 1024)} KB) ama bu görünümde indirme kapalı. Claude'da açtığınızda indirilebilir.`); return; }
    await dl.save({ filename, data: blob }); say("PDF indirildi.");
  } catch (e) { say("PDF indirilemedi" + (e && e.message ? ": " + e.message : ".")); }
}
const karsList = () => store.get("plannot.kars", []);
function addKars(k, id) { const l = karsList().filter((x) => !(x.doc === k && x.id === id)); l.push({ doc: k, id }); store.set("plannot.kars", l.slice(-4)); }
const words = (t) => new Set(norm(t).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !["ile", "veya", "olan", "icin", "dair", "ilgili", "bina", "yapi"].includes(w)));
function bestMatch(lk, a) {
  const tw = words(a.title || ""), xw = words(a.blocks.slice(0, 3).map(btext).join(" "));
  let best = null, bs = 0;
  for (const b of M[lk].articles) {
    if (norm(b.title || "") && norm(b.title) === norm(a.title || "")) return b;
    const bw = words(b.title || ""), bx = words(b.blocks.slice(0, 3).map(btext).join(" "));
    let sc = 0; for (const w of tw) if (bw.has(w)) sc += 3; for (const w of xw) if (bx.has(w)) sc += 0.2;
    if (sc > bs) { bs = sc; best = b; }
  }
  return bs >= 3 ? best : null;
}
const hist = () => store.get("plannot.gecmis", []);

// ---------- Görünümler ----------
const DANIS = (ilce) => `<div class="cta danis"><div><b>Uzman mimar ve mühendislerden dönüşecek yapınıza dair ücretsiz danışmanlık alın</b><br><span class="small">Riskli yapı süreci, kaç daire çıkacağı, tevhit, sözleşme ve destekler hakkında sizi arayalım.</span></div><a class="btn" href="#teklif" data-konu="danisma"${ilce ? ` data-ilce="${esc(ilce)}"` : ""}>Ücretsiz danışmanlık al</a></div>`;
const state = { q: "", qdoc: "", next: "", scroll: null, ilce: "", konu: "" };
const calcCard = (c, open) => `<section class="card calc" id="c-${c.id}"><h2>${esc(c.t)}</h2><p class="lead">${esc(c.d)}</p>
  <div class="fields">${c.f.map(([k, l, v, opts]) => `<label${opts === "ta" ? ' class="wide"' : ""}>${esc(l)}${opts === "ta" ? `<textarea data-k="${k}" rows="8">${esc(v)}</textarea>` : opts ? `<select data-k="${k}">${opts.map(([ov, ol]) => `<option value="${ov}"${ov === v ? " selected" : ""}>${esc(ol)}</option>`).join("")}</select>` : `<input data-k="${k}" type="number" inputmode="decimal" step="any" min="0" value="${v}">`}</label>`).join("")}</div>
  <div class="out"></div>${c.note ? `<p class="note">${esc(c.note)}</p>` : ""}${c.g === "imar" || c.g === "yapi" ? `<p class="note">Uygulama imar planı ve plan notları farklı hüküm getirebilir; plan hükmü önceliklidir.</p>` : ""}
  ${quotesHtml(c.q()).replace("<details", open ? "<details open" : "<details")}<div class="row save"></div></section>`;

const V = {
  ana() {
    const son = DOCS.flatMap((d) => d.changes.slice(0, 2).map((c) => ({ ...c, d }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    return `<div class="hero"><div class="wrap hero-grid"><div><h1>İmar yönetmeliği ve hesaplar, kaynağıyla</h1>
      <p>Mimarlar için: parselinizin dosyasını açın, imar değerlerini girin; emsal, çekme, yükseklik, asansör ve kat karşılığı tek raporda. Her sonucun altında resmî metin.</p>
      <div class="row"><a class="btn inv" href="#parsel">Parsel dosyası aç</a><a class="btn ghost-inv" href="#donusum">Kentsel dönüşüm</a><a class="btn ghost-inv" href="#hesapla">Hesaplayıcılar</a></div></div>
      <form id="hs" class="hs"><label for="hq">Asistana sorun veya mevzuatta arayın</label><div class="row"><input id="hq" placeholder="ör. 6 katlı binada yan bahçe kaç metre?"><button class="btn dark" name="ask" value="1">Asistana sor</button><button class="btn ghost-inv" name="ara" value="1">Ara</button></div>
      <small>${DOCS.length} belge · ${DOCS.reduce((t, d) => t + d.n, 0)} madde · 16 büyükşehir imar yönetmeliği · PAİY son değişiklik ${trDate(doc("paiy").last)}</small></form></div></div>
      <div class="kdband"><div class="wrap"><div class="kdhead"><div><span class="eyebrow">Yeni</span><h2>Kentsel dönüşüm</h2><p>Riskli yapı tespitinden anahtar teslimine: adımlar, haklarınız, hibe ve krediler, size kaç m² daire düşeceği.</p></div><a class="btn" href="#donusum">Kentsel dönüşüme başla</a></div>
        <div class="grid kdlinks"><a class="card" href="#donusum"><b>Adım adım süreç</b><span>10 adım; nereye, hangi belgeyle, ne kadar sürede.</span></a><a class="card" href="#donusum-destekler"><b>Hibe, kredi, kira yardımı</b><span>Yarısı Bizden 1.875.000 TL, 3 milyon TL kredi, kira yardımı.</span></a><a class="card" href="#donusum-istanbul"><b>İstanbul ilçe ilçe</b><span>39 ilçede geçerli programlar ve riskli alanlar.</span></a><a class="card" href="#hesapla" data-go="paydagilim"><b>Size kaç m² düşer?</b><span>Yeni binada daire sayısı ve sizin payınız.</span></a><a class="card" href="#rehber-kd-haklar"><b>50+1 kararında haklarınız</b><span>Çoğunluk, itiraz, pay satışı ve dava yolları.</span></a></div></div></div>
      <main class="wrap">${DANIS()}
      <section><h2>Ne yapabilirsiniz?</h2><div class="grid" style="margin-top:14px">
        <a class="card" href="#parsel"><b>Parsel dosyası</b><span>İl/ilçe/ada/parsel ve plan değerleriyle tüm hesaplar tek raporda. Yan yana parselleri birleştirin.</span></a>
        <a class="card" href="#plannotlari"><b>Plan notları <span class="tag">İstanbul pilotu</span></b><span>İlçe belediyelerinin yayımladığı plan notu kararları, kaynağıyla. Kendi plan notunuzu da ekleyin.</span></a>
        <a class="card" href="#mevzuat"><b>Mevzuat</b><span>PAİY, İmar Kanunu, Otopark, Sığınak ve 6306 Kentsel Dönüşüm mevzuatı; değişiklik tarihleriyle.</span></a>
        <a class="card" href="#hesapla"><b>${CALCS.length} hesaplayıcı</b><span>İmar, yapı kontrolleri ve mali hesaplar; her biri dayanak maddesiyle.</span></a>
        <a class="card" href="#donusum"><b>Kentsel dönüşüm</b><span>Adım adım süreç, hibe ve krediler, İstanbul ilçe ilçe, size kaç m² düşer?</span></a>
        <a class="card" href="#teklif"><b>Ücretsiz teklif ve uzman</b><span>Binanız için ön değerlendirme; mimar, avukat veya danışmandan destek.</span></a>
        <a class="card" href="#rehber"><b>Rehberler</b><span>Emsal, TAKS, çekme mesafesi, imar durumu ve kat karşılığı, kısa ve net.</span></a>
      </div></section>
      <section><h2>Hesaplayıcılar</h2><div class="grid" style="margin-top:14px">${CALCS.map((c) => `<a class="card sm" href="#hesapla" data-go="${c.id}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></a>`).join("")}</div></section>
      <section><h2>Konular</h2><div class="grid" style="margin-top:14px">${KONULAR_LISTE.map((k) => `<a class="card sm" href="#konular-${k.id}"><b>${esc(k.t)}</b><span>${esc(k.d)}</span></a>`).join("")}</div></section>
      <section><h2>Projenin her aşamasında</h2><ol class="dongu">${DONGU.map((x, i) => `<li><b>${esc(x.t)}</b><span>${esc(x.d)}</span></li>`).join("")}</ol><p><a href="#konular">Aşamalara göre mevzuat ve hesaplar</a></p></section>
      <section><h2>Genel bir yapay zekâ sohbetinden farkı</h2><div class="scroll"><table class="t"><thead><tr><th></th><th>PlanNot</th><th>Genel sohbet asistanı</th></tr></thead><tbody>${NEDEN.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td class="small">${esc(c)}</td></tr>`).join("")}</tbody></table></div><p><a class="btn" href="#asistan">Asistanı deneyin</a></p></section>
      <section><h2>Son mevzuat değişiklikleri</h2><ul class="feed">${son.map((c) => `<li><time>${trDate(c.date)}</time><div><a href="#m-${c.d.key}">${esc(c.d.name)}</a><br><span class="small">${c.ids.slice(0, 6).map((id) => idLabel(id)).join(", ")}${c.ids.length > 6 ? "…" : ""}</span></div></li>`).join("")}</ul><p><a href="#degisiklikler">Tüm değişiklikler</a></p></section>
      <section class="band"><div><div class="big">${DOCS.length}</div><b>resmî belge</b><span>Kanun, yönetmelik ve 16 büyükşehir imar yönetmeliği; mevzuat.gov.tr'den birebir.</span></div>
      <div><div class="big">${DOCS.reduce((t, d) => t + d.n, 0).toLocaleString("tr-TR")}</div><b>madde</b><span>Her maddede değişiklik tarihi ve Resmî Gazete bilgisi.</span></div>
      <div><div class="big">${CALCS.length}</div><b>hesaplayıcı</b><span>İmar, yapı, mali ve kentsel dönüşüm; dayanak maddesiyle.</span></div></section>
      <section><h2>Sık sorulanlar</h2>${ANA_SSS.map(([q, c]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(c)}</p></details>`).join("")}</section></main>`;
  },
  mevzuat() {
    return `<main class="wrap"><h1>Mevzuat</h1><p class="lead">Resmî metinler mevzuat.gov.tr'den alınır, maddelere bölünür. Her maddede değişiklik notları ve tarihleri görünür.</p>
      <form id="ys" class="row" style="margin:18px 0"><input id="yq" style="flex:1 1 260px" placeholder="Tüm mevzuatta ara" value="${esc(state.q)}">
      <select id="yd" style="flex:0 1 220px"><option value="">Tümü</option>${DOCS.map((d) => `<option value="${d.key}"${state.qdoc === d.key ? " selected" : ""}>${esc(d.name)}</option>`).join("")}</select><button class="btn">Ara</button></form>
      <div id="hits"></div>
      <p class="small" style="margin-top:12px">${DOCS.length} belge · ${DOCS.reduce((t, d) => t + d.n, 0)} madde · <a href="#degisiklikler">Son değişiklikler</a> · <a href="#karsilastir">Madde karşılaştırma</a></p>
      ${GRUP.map(([g, n]) => `<h2 class="gh">${esc(n)}</h2><div class="grid">${DOCS.filter((d) => d.g === g).map((d) => `<a class="card" href="#m-${d.key}"><b>${esc(d.name)}</b><span>${esc(d.rg || "")} · ${d.n} madde${d.last ? ` · son değişiklik ${trDate(d.last)}` : ""}</span></a>`).join("")}</div>`).join("")}</main>`;
  },
  m(arg) {
    const d = DOCS.find((x) => arg === x.key || arg.startsWith(x.key + "-"));
    if (!d) return V.mevzuat();
    const id = arg.slice(d.key.length + 1);
    if (!M[d.key]) { ensure(d.key).then(render); return `<p class="wrap loading">${esc(d.name)} yükleniyor…</p>`; }
    return id ? V.madde(d, id) : V.toc(d);
  },
  toc(d) {
    const m = M[d.key], secs = [];
    for (const a of m.articles) { const l = secs.at(-1); l && l.n === a.section ? l.i.push(a) : secs.push({ n: a.section, i: [a] }); }
    return `<main class="wrap"><p class="crumb"><a href="#mevzuat">Mevzuat</a></p><h1>${esc(d.name)}</h1>
      <p class="lead">${esc(m.source.rg)} · güncel metin <a href="${esc(m.source.pageUrl)}" target="_blank" rel="noopener">mevzuat.gov.tr</a>'den ${trDate(m.source.fetchedAt)} tarihinde alındı · <a href="${esc(m.source.pdfUrl)}" target="_blank" rel="noopener">resmî PDF</a></p>
      <form id="ys" class="row" style="margin:16px 0"><input id="yq" style="flex:1 1 260px" placeholder="Bu metinde ara" value="${esc(state.q)}"><input type="hidden" id="yd" value="${d.key}"><button class="btn">Ara</button></form>
      <div id="hits"></div>
      <div class="sec">${secs.map((s) => `<h3>${esc(s.n || "Hükümler")}</h3><div class="toc">${s.i.map((a) => `<a href="#m-${d.key}-${a.id}"><em>${label(a)}</em>${esc(a.title)}${a.lastAmended ? ` <span class="am">${trDate(a.lastAmended)}</span>` : ""}</a>`).join("")}</div>`).join("")}</div></main>`;
  },
  madde(d, id) {
    const m = M[d.key], a = m.articles.find((x) => x.id === id); if (!a) return V.toc(d);
    const i = m.articles.indexOf(a), p = m.articles[i - 1], n = m.articles[i + 1];
    const used = new Set();
    for (const b of a.blocks) for (const x of btext(b).matchAll(/⁽([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁾/g)) used.add([...x[1]].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join(""));
    const related = CALCS.filter((c) => { try { return c.q().some((q) => q.href === `#m-${d.key}-${id}`); } catch { return false; } });
    return `<main class="wrap narrow"><p class="crumb"><a href="#mevzuat">Mevzuat</a> / <a href="#m-${d.key}">${esc(d.name)}</a></p>
      <h1 class="h1s">${label(a)}${a.title ? " – " + esc(a.title) : ""}</h1>
      <div class="chips"><span class="chip">${esc(m.source.rg)}</span>${a.lastAmended ? `<span class="chip w">Son değişiklik: ${trDate(a.lastAmended)} (${a.amendments.length} not)</span>` : `<span class="chip">İlk hâliyle</span>`}<span class="chip">Metin ${trDate(m.source.fetchedAt)} tarihinde alındı</span></div>
      <div class="art">${a.blocks.map((b) => b.type === "p" ? `<p class="${/^([a-zçğıöşü]{1,4}|\d+)\)/.test(b.text) ? "in" : ""}">${rich(b.text, state.q)}</p>` : `<p class="trow">${b.cells.map((c) => `<span>${esc(c)}</span>`).join("")}</p>`).join("")}</div>
      ${used.size ? `<details class="q"><summary>Dipnotlar</summary>${[...used].map((u) => `<p>${esc(m.footnotes.find((f) => f.startsWith(`(${u})`)) || `(${u})`)}</p>`).join("")}</details>` : ""}
      <div class="row" style="margin:16px 0"><button class="btn ghost" data-kars="${d.key}|${esc(a.id)}">Karşılaştırmaya ekle</button><a class="btn ghost" href="#asistan" data-sor="${esc(`${d.short} ${label(a)} (${a.title || ""}) ne düzenliyor? Uygulamada nelere dikkat edilmeli?`)}">Asistana sor</a>${d.g !== "yerel" ? `<label class="inl">Büyükşehirdeki karşılığı<select data-yerel="${d.key}|${esc(a.id)}"><option value="">Seçin</option>${DOCS.filter((x) => x.g === "yerel").map((x) => `<option value="${x.key}">${esc(x.il)}</option>`).join("")}</select></label>` : ""}</div>
      ${related.length ? `<p class="rel">Bu maddeyi kullanan hesaplar: ${related.map((c) => `<a href="#hesapla" data-go="${c.id}">${esc(c.t)}</a>`).join(", ")}</p>` : ""}
      <p class="small">Resmî metin: <a href="${esc(m.source.pageUrl)}" target="_blank" rel="noopener">mevzuat.gov.tr</a>. Plan ve plan notları farklı hüküm getirebilir.</p>
      <div class="pager">${p ? `<a href="#m-${d.key}-${p.id}">← ${label(p)} ${esc(p.title)}</a>` : "<span></span>"}${n ? `<a href="#m-${d.key}-${n.id}">${label(n)} ${esc(n.title)} →</a>` : ""}</div></main>`;
  },
  yonetmelik() { return V.toc(doc("paiy")); },
  madde_(id) { return V.madde(doc("paiy"), id); },
  hesapla() {
    return `<main class="wrap"><h1>Hesapla</h1><p class="lead">Plan veya plan notu farklı değer veriyorsa onu girin. Her hesabın altında dayanak metin var.</p>
      <div class="scroll tabs">${GROUPS.map(([g, n]) => `<a href="#hesapla" data-go="g-${g}">${esc(n)}</a>`).join("")}</div>
      ${GROUPS.map(([g, n]) => `<h2 class="gh" id="c-g-${g}">${esc(n)}</h2><div class="calcs">${CALCS.filter((c) => c.g === g).map((c) => calcCard(c)).join("")}</div>`).join("")}</main>`;
  },
  parsel(id) {
    if (id === "yeni") return V.parselForm(null);
    if (id && id.startsWith("duzenle-")) return V.parselForm(files().find((f) => f.id === id.slice(8)));
    if (id) return V.parselRapor(files().find((f) => f.id === id));
    const list = files();
    return `<main class="wrap"><h1>Parsel dosyaları</h1>
      <p class="lead">Parselin kadastro bilgisini <a href="${TKGM}" target="_blank" rel="noopener">TKGM Parsel Sorgu</a>'dan, imar değerlerini belediyenin imar durumu belgesinden alıp buraya girin. Tüm hesaplar o parsel için tek raporda çıkar.</p>
      <div class="row" style="margin:16px 0"><a class="btn" href="#parsel-yeni">Yeni parsel dosyası</a><a class="btn ghost" href="${TKGM}" target="_blank" rel="noopener">TKGM Parsel Sorgu'yu aç ↗</a></div>
      ${list.length ? `<div class="grid">${list.map((f) => `<a class="card" href="#parsel-${esc(f.id)}"><b>${esc(f.ad || "Adsız dosya")}</b><span>${f.parseller.map((p) => esc(parcelLabel(p))).join("<br>")}<br>${fmt(totalArea(f))} m² · KAKS ${esc(f.kaks || "—")} · ${esc(f.kat || "—")} kat</span></a>`).join("")}</div>` : `<p class="empty">Henüz dosya yok. İlk dosyanızı açın; ücretsiz pakette 1 dosya açabilirsiniz.</p>`}
      <p class="small">Otomatik parsel ve imar sorgusu TKGM ve Bakanlık izni gerektirdiği için şimdilik bilgiler elle girilir.</p></main>`;
  },
  parselForm(f) {
    if (!f && !paid() && files().length >= 1) return `<main class="wrap narrow"><h1>Yeni parsel dosyası</h1><p>Ücretsiz pakette 1 parsel dosyası açılabilir. Sınırsız dosya için <a href="#paketler">Bireysel pakete geçin</a>.</p></main>`;
    const v = f || { ad: "", parseller: [{ il: "İstanbul", ilce: "", mahalle: "", ada: "", parsel: "", alan: "" }], bolge: "konut", kaks: "", taks: "", kat: "", hmax: "", yol: "", nizam: "ayrik", planAdi: "", planTarih: "", planNotu: "" };
    const pRow = (p, i) => `<div class="prow" data-i="${i}"><label>İl<select data-p="il">${ILLER.map((il) => `<option${il === p.il ? " selected" : ""}>${il}</option>`).join("")}</select></label>
      <label>İlçe<input data-p="ilce" value="${esc(p.ilce)}"></label><label>Mahalle<input data-p="mahalle" value="${esc(p.mahalle)}"></label>
      <label>Ada<input data-p="ada" inputmode="numeric" value="${esc(p.ada)}"></label><label>Parsel<input data-p="parsel" inputmode="numeric" value="${esc(p.parsel)}"></label>
      <label>Alan (m²)<input data-p="alan" type="number" step="any" min="0" value="${esc(p.alan)}"></label>${i ? `<button type="button" class="btn ghost" data-rmp="${i}">Kaldır</button>` : ""}</div>`;
    return `<main class="wrap narrow"><p class="crumb"><a href="#parsel">Parsel dosyaları</a></p><h1>${f ? "Dosyayı düzenle" : "Yeni parsel dosyası"}</h1>
      <form id="pf" data-id="${esc(f?.id || "")}">
      <label>Dosya adı<input name="ad" value="${esc(v.ad)}" placeholder="ör. Kadıköy konut projesi"></label>
      <h2 class="gh">Parseller</h2><p class="small">Bilgileri <a href="${TKGM}" target="_blank" rel="noopener">TKGM Parsel Sorgu</a>'dan bakarak girin. Yan yana parselleri ekleyerek birleştirilmiş (tevhit) alanla hesap yapabilirsiniz.</p>
      <div id="prows">${v.parseller.map(pRow).join("")}</div>
      <button type="button" class="btn ghost" id="addp">+ Yan yana parsel ekle</button>
      <h2 class="gh">İmar durumu</h2><p class="small">Belediyeden alınan imar durumu belgesindeki değerler. Bilmediğinizi boş bırakın.</p>
      <div class="fields"><label>Plan kullanımı<select name="bolge">${BOLGE.map(([k, l]) => `<option value="${k}"${k === v.bolge ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <label>Yapı nizamı<select name="nizam">${[["ayrik", "Ayrık"], ["bitisik", "Bitişik"], ["blok", "Blok"]].map(([k, l]) => `<option value="${k}"${k === v.nizam ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <label>KAKS (emsal)<input name="kaks" type="number" step="any" min="0" value="${esc(v.kaks)}"></label><label>TAKS<input name="taks" type="number" step="any" min="0" value="${esc(v.taks)}"></label>
        <label>Kat adedi<input name="kat" type="number" step="1" min="0" value="${esc(v.kat)}"></label><label>Hmax (m)<input name="hmax" type="number" step="any" min="0" value="${esc(v.hmax)}"></label>
        <label>Ön cephe yol genişliği (m)<input name="yol" type="number" step="any" min="0" value="${esc(v.yol)}"></label></div>
      <h2 class="gh">Plan ve plan notu</h2>
      <div class="fields"><label>Plan adı<input name="planAdi" value="${esc(v.planAdi)}" placeholder="ör. 1/1000 Uygulama İmar Planı"></label><label>Onay tarihi<input name="planTarih" type="date" value="${esc(v.planTarih)}"></label></div>
      <label>Plan notları (belgeden aynen)<textarea name="planNotu" rows="5">${esc(v.planNotu)}</textarea></label>
      <div class="row" style="margin-top:16px"><button class="btn">Kaydet ve raporu gör</button>${f ? `<button type="button" class="btn ghost" id="delf" data-id="${esc(f.id)}">Dosyayı sil</button>` : ""}</div></form></main>`;
  },
  parselRapor(f) {
    if (!f) return V.parsel();
    const r = fileReport(f), title = CALCS.reduce((o, c) => (o[c.id] = c, o), {});
    return `<main class="wrap"><p class="crumb"><a href="#parsel">Parsel dosyaları</a></p><h1>${esc(f.ad || "Parsel raporu")}</h1>
      <div class="chips">${f.parseller.map((p) => `<span class="chip">${esc(parcelLabel(p))} · ${fmt(Number(p.alan) || 0)} m²</span>`).join("")}</div>
      <div class="res" style="margin:16px 0"><div><dt>Toplam parsel alanı${f.parseller.length > 1 ? " (tevhit varsayımı)" : ""}</dt><dd>${fmt(r.A)} m²</dd></div><div><dt>Kullanım / nizam</dt><dd>${esc(BOLGE.find(([k]) => k === f.bolge)?.[1])} · ${esc({ ayrik: "Ayrık", bitisik: "Bitişik", blok: "Blok" }[f.nizam])}</dd></div><div><dt>KAKS / TAKS</dt><dd>${esc(f.kaks || "—")} / ${esc(f.taks || "—")}</dd></div><div><dt>Kat / Hmax</dt><dd>${esc(r.kat || "—")} kat${f.kat ? "" : r.kat ? " (yol genişliğinden)" : ""} / ${f.hmax ? esc(f.hmax) + " m" : "—"}</dd></div></div>
      <div class="row"><a class="btn ghost" href="#parsel-duzenle-${esc(f.id)}">Düzenle</a><a class="btn ghost" href="${TKGM}" target="_blank" rel="noopener">TKGM'de kontrol et ↗</a><a class="btn ghost" href="#teklif-${esc(f.id)}">Dönüşüm teklifi al</a>${paid() ? `<button class="btn" id="copyr" data-id="${esc(f.id)}">Raporu kopyala</button><button class="btn ghost" data-pdfrapor="${esc(f.id)}">PDF rapor</button><span class="ok" id="copyok"></span>` : `<span class="small">Raporu kopyalamak için <a href="#paketler">Bireysel paket</a></span>`}</div>
      ${f.nizam === "bitisik" ? `<p class="note">Bitişik nizamda yan bahçe mesafesi uygulanmaz; aşağıdaki yan bahçe değeri yalnız ayrık cepheler içindir.</p>` : ""}
      ${r.items.length ? r.items.map(([id, res]) => `<section class="card"><h2>${esc(title[id].t)}</h2>${resHtml(res.rows)}${quotesHtml(title[id].q())}</section>`).join("") : `<p class="empty">Hesap için parsel alanı ile KAKS/TAKS veya kat adedini girin.</p>`}
      ${f.planNotu ? `<section class="card"><h2>Plan notları</h2><p class="small">${esc(f.planAdi || "Plan adı girilmedi")}${f.planTarih ? " · onay " + esc(trDate(f.planTarih)) : ""} · kullanıcı tarafından girildi</p><blockquote>${esc(f.planNotu)}</blockquote><p class="note">Plan notları yönetmelikten önce gelir. Yukarıdaki hesaplarla çelişen bir not varsa plan notu uygulanır.</p><div class="row"><a class="btn ghost" href="#pngonder-${esc(f.id)}">Bu plan notunu havuza gönder</a></div></section>` : ""}${pnIlceKutu(f.parseller[0])}
      <p class="small">Bu rapor ön bilgidir; resmî imar durumu belediyeden alınır.</p>${DANIS(f.parseller[0]?.ilce)}</main>`;
  },
  rehber(id) {
    if (id) {
      const g = REHBER.find((x) => x.id === id); if (!g) return V.rehber();
      return `<main class="wrap narrow"><p class="crumb"><a href="#rehber">Rehberler</a></p><h1 class="h1s">${esc(g.t)}</h1><div class="art">${g.p.map((x) => `<p>${esc(x)}</p>`).join("")}</div>
        ${g.refs.length ? `<p class="rel">İlgili maddeler: ${g.refs.map(([dk, aid]) => { const a = art(dk, aid); return `<a href="#m-${dk}-${aid}">${esc(DOCS.find((d) => d.key === dk).short)} ${label(a)}${a.title ? " – " + esc(a.title) : ""}</a>`; }).join(" · ")}</p>` : ""}
        <div class="row">${g.calc ? `<a class="btn" href="#hesapla" data-go="${g.calc}">Hesaplayıcıyı aç</a>` : `<a class="btn" href="#parsel">Parsel dosyası aç</a>`}${g.link ? `<a class="btn ghost" href="${g.link}">${g.link === "#teklif" ? "Uzmandan destek al" : "Kentsel dönüşüm sayfası"}</a>` : ""}${g.kd && g.link !== "#teklif" ? `<a class="btn ghost" href="#teklif">Uzmandan destek al</a>` : ""}</div>${g.kd ? DANIS() : ""}</main>`;
    }
    return `<main class="wrap"><h1>Rehberler</h1><p class="lead">Mimarlık pratiğinde en çok sorulan imar konuları, ilgili maddeye bağlantıyla.</p>
      <h2 class="gh">İmar</h2><div class="grid">${REHBER.filter((g) => !g.kd).map((g) => `<a class="card" href="#rehber-${g.id}"><b>${esc(g.t)}</b><span>${esc(g.p[0].slice(0, 120))}…</span></a>`).join("")}</div>
      <h2 class="gh">Kentsel dönüşüm</h2><div class="grid">${REHBER.filter((g) => g.kd).map((g) => `<a class="card" href="#rehber-${g.id}"><b>${esc(g.t)}</b><span>${esc(g.p[0].slice(0, 120))}…</span></a>`).join("")}</div></main>`;
  },
  donusum(arg) {
    if (arg === "destekler") return V.destekler();
    if (arg === "istanbul") return V.istanbul();
    if (arg && arg.startsWith("istanbul-")) return V.ilce(arg.slice(9));
    const kd = REHBER.filter((g) => g.kd), kc = CALCS.filter((c) => c.g === "donusum");
    const refLinks = (refs) => refs.map(([dk, aid]) => { const a = art(dk, aid); return a ? `<a href="#m-${dk}-${aid}">${esc(DOCS.find((d) => d.key === dk).short)} ${label(a)}</a>` : ""; }).join(", ");
    return `<main class="wrap"><h1>Kentsel dönüşüm</h1>
      <p class="lead">6306 sayılı Kanun ve Uygulama Yönetmeliği'ne göre süreç, haklar, hibe ve krediler. Mevzuat metinleri ${trDate(M.kdyon.source.fetchedAt)} tarihinde alındı; destek tutarları ${KD_GUNCEL} itibarıyla kaynaklarıyla verilir.</p>
      <div class="tabs scroll"><a href="#donusum-destekler">Hibe, kredi, kira yardımı</a><a href="#donusum-istanbul">İstanbul ilçe ilçe</a><a href="#hesapla" data-go="g-donusum">Hesaplayıcılar</a><a href="#rehber-kd-haklar">Salt çoğunlukta haklarınız</a><a href="#teklif">Ücretsiz teklif al</a></div>${DANIS()}
      <section><h2 class="gh">Adım adım süreç</h2><ol class="steps">${ADIMLAR.map((a) => `<li><h3>${esc(a.t)}</h3><p>${esc(a.ne)}</p>
        <p class="meta">${a.nerede ? `Nerede: ${esc(a.nerede)}` : ""}${a.belge ? ` · Belgeler: ${esc(a.belge)}` : ""}${a.sure ? ` · Süre: ${esc(a.sure)}` : ""}</p>
        <p class="meta">Dayanak: ${refLinks(a.refs)}${a.calc ? ` · <a href="#hesapla" data-go="${a.calc}">Hesapla</a>` : ""}${a.rehber ? ` · <a href="#rehber-${a.rehber}">Rehber</a>` : ""}${a.link ? ` · <a href="${a.link}">Destekler</a>` : ""}</p></li>`).join("")}</ol></section>
      <section><h2 class="gh">Destekler özet</h2><div class="grid">${DESTEKLER.map((d) => `<a class="card" href="#donusum-destekler"><b>${esc(d.t)}<span class="tag ${d.durum}">${{ resmi: "Mevzuat", aktif: "Yürürlükte", duyuru: "Duyuruldu" }[d.durum]}</span></b><span>${esc(d.rows[0][1])}</span></a>`).join("")}</div></section>
      <section><h2 class="gh">Hesaplayıcılar</h2><div class="grid">${[CALCS.find((c) => c.id === "verim"), ...kc].map((c) => `<a class="card sm" href="#hesapla" data-go="${c.id}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></a>`).join("")}</div></section>
      <section><h2 class="gh">Rehberler</h2><div class="grid">${kd.map((g) => `<a class="card sm" href="#rehber-${g.id}"><b>${esc(g.t)}</b><span>${esc(g.p[0].slice(0, 110))}…</span></a>`).join("")}</div></section>
      <section><h2 class="gh">Mevzuat</h2><div class="grid"><a class="card" href="#m-kdkanun"><b>${esc(doc("kdkanun").name)}</b><span>${esc(M.kdkanun.source.rg)} · ${M.kdkanun.articles.length} madde</span></a><a class="card" href="#m-kdyon"><b>${esc(doc("kdyon").name)}</b><span>${esc(M.kdyon.source.rg)} · son değişiklik ${trDate(doc("kdyon").last)}</span></a></div></section>
      <div class="cta"><div><b>Binanız için ücretsiz ön değerlendirme</b><br><span class="small">Kaç daire çıkar, size kaç m² düşer, tevhit ve emsal durumu. Mimar, avukat veya danışmandan destek isteyin.</span></div><a class="btn" href="#teklif">Teklif al</a></div></main>`;
  },
  destekler() {
    return `<main class="wrap"><p class="crumb"><a href="#donusum">Kentsel dönüşüm</a></p><h1>Hibe, kredi ve kira yardımı</h1>
      <p class="lead">Güncelleme: ${KD_GUNCEL}. Her kalemde kaynak ve tarih var. "Mevzuat" kalemleri yönetmelikten, "Yürürlükte" kalemleri Bakanlık uygulamasından (basın ve kılavuz), "Duyuruldu" kalemleri henüz başlamamış programlardandır. Başvurmadan önce ilgili kurumdan teyit edin.</p>
      ${DESTEKLER.map((d) => `<section class="card" id="c-${d.id}" style="margin-top:16px"><h2>${esc(d.t)}<span class="tag ${d.durum}">${{ resmi: "Mevzuat", aktif: "Yürürlükte", duyuru: "Duyuruldu" }[d.durum]}</span></h2>
        <p class="small">${esc(d.kim)} · ${esc(d.kapsam)}</p>${resHtml(d.rows.map(([k, v]) => [k, v]))}
        <ul>${d.kosul.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>
        <p class="small">Kaynak: ${d.src.map(([n, u]) => `<a href="${esc(u)}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(n)}</a>`).join(" · ")}</p></section>`).join("")}
      <div class="row" style="margin-top:20px"><a class="btn" href="#hesapla" data-go="destek">Bina için destek tahmini</a><a class="btn ghost" href="#hesapla" data-go="kredi">Kredi taksiti</a><a class="btn ghost" href="#hesapla" data-go="muafiyet">Harç muafiyeti</a></div>${DANIS()}</main>`;
  },
  istanbul() {
    return `<main class="wrap"><p class="crumb"><a href="#donusum">Kentsel dönüşüm</a></p><h1>İstanbul ilçe ilçe</h1>
      <p class="lead">39 ilçede geçerli programlar, ilan edilmiş riskli ve rezerv alanlar ve belediye bağlantıları. ${esc(IST_OFIS)}</p>
      <div class="scroll"><table class="t"><thead><tr><th>İlçe</th><th>Yaka</th><th>Geçerli programlar</th><th>Riskli / rezerv alan bilgisi</th></tr></thead><tbody>
      ${ISTANBUL.map((i) => `<tr><td><a href="#donusum-istanbul-${i.id}"><b>${esc(i.ad)}</b></a></td><td>${i.yaka}</td><td>${i.programlar.map((p) => esc(DESTEKLER.find((d) => d.id === p).t.split(" (")[0])).join(", ")}</td><td>${esc(i.riskli || "—")}</td></tr>`).join("")}</tbody></table></div>
      <p class="small">Alan bilgileri: ${IST_KAYNAK.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join(", ")}. Raporda ilçe ayrımı verilmeyen ilan edilmiş alanlar "—" görünür; ilçe ilçe Resmî Gazete kararlarıyla tamamlanacak.</p></main>`;
  },
  ilce(id) {
    const i = ISTANBUL.find((x) => x.id === id); if (!i) return V.istanbul();
    return `<main class="wrap narrow"><p class="crumb"><a href="#donusum">Kentsel dönüşüm</a> / <a href="#donusum-istanbul">İstanbul</a></p><h1>${esc(i.ad)}</h1>
      <div class="chips"><span class="chip">${i.yaka} yakası</span>${i.ibb ? `<span class="chip w">İBB yapım desteği ilk etap ilçesi</span>` : ""}</div>
      ${i.riskli ? `<section class="card"><h2>İlan edilmiş alanlar</h2><p>${esc(i.riskli)}</p><p class="small">Kaynak: <a href="${IST_KAYNAK[0][1]}" target="_blank" rel="noopener">${esc(IST_KAYNAK[0][0])}</a></p></section>` : `<p class="empty">Bu ilçe için ilçe bazında ilan edilmiş riskli veya rezerv alan bilgisi henüz eklenmedi. Tek bina dönüşümü (riskli yapı) her ilçede mümkündür.</p>`}
      <section><h2 class="gh">Geçerli destekler</h2>${i.programlar.map((pid) => { const d = DESTEKLER.find((x) => x.id === pid); return `<div class="card" style="margin-top:12px"><b>${esc(d.t)}<span class="tag ${d.durum}">${{ resmi: "Mevzuat", aktif: "Yürürlükte", duyuru: "Duyuruldu" }[d.durum]}</span></b><span>${esc(d.rows[0][1])}</span></div>`; }).join("")}
      <div class="card" style="margin-top:12px"><b>Kira yardımı ve harç muafiyetleri</b><span>Tüm ilçelerde 6306 kapsamında geçerli.</span></div><p><a href="#donusum-destekler">Tüm ayrıntılar ve kaynaklar</a></p></section>
      <section><h2 class="gh">Nereye başvurulur?</h2><ul><li>Riskli yapı işlemleri ve itiraz: Çevre, Şehircilik ve İklim Değişikliği İstanbul İl Müdürlüğü veya yetki devri varsa ${esc(i.ad)} Belediyesi kentsel dönüşüm birimi.</li><li>Yıkım ve yapı ruhsatı: <a href="${i.belediye}" target="_blank" rel="noopener">${esc(i.ad)} Belediyesi</a>.</li><li>Kredi: anlaşmalı bankalar; bilgi için Üsküdar (Kirazlıtepe) ve Küçükçekmece (Halkalı) ofisleri.</li>${i.ibb ? `<li>İBB yapım desteği: "İstanbul Yenileniyor" platformu (onay sonrası, 01.01.2027'den itibaren).</li>` : ""}</ul></section>
      ${DANIS(i.ad)}</main>`;
  },
  teklif(arg) {
    const f = arg ? files().find((x) => x.id === arg) : null, p0 = f?.parseller[0] || {};
    const v = { il: p0.il || "İstanbul", ilce: p0.ilce || state.ilce || "", mahalle: p0.mahalle || "", ada: p0.ada || "", parsel: p0.parsel || "", alan: f ? totalArea(f) : "", kaks: f?.kaks || "", taks: f?.taks || "", kat: f?.kat || "", planNotu: f?.planNotu || "" };
    const konu = state.konu || "danisma"; state.ilce = ""; state.konu = "";
    const a = acct();
    return `<main class="wrap narrow"><h1>Ücretsiz danışmanlık ve teklif</h1>
      <p class="lead">Uzman mimar ve mühendislerden dönüşecek yapınıza dair ücretsiz danışmanlık alın. Bildiğiniz bilgileri girin, ön değerlendirmeyi hemen görün; 2 iş günü içinde sizi arıyoruz. Yalnız ad ve telefon zorunludur.</p>
      <form id="tf" class="stack-form">
      <label>Konu<select name="konu">${KONULAR.map(([k, l]) => `<option value="${k}"${k === konu ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
      <h2 class="gh">İletişim</h2><div class="fields"><label>Ad soyad<input name="ad" required autocomplete="name"></label><label>Telefon<input name="tel" type="tel" required autocomplete="tel" inputmode="tel"></label><label>E-posta<input name="eposta" type="email" autocomplete="email" value="${esc(a?.email || "")}"></label></div>
      <h2 class="gh">Parsel</h2><div class="fields"><label>İl<select name="il">${ILLER.map((il) => `<option${il === v.il ? " selected" : ""}>${il}</option>`).join("")}</select></label>
        <label>İlçe<input name="ilce" list="ist-ilce" value="${esc(v.ilce)}"></label><datalist id="ist-ilce">${ISTANBUL.map((i) => `<option value="${esc(i.ad)}">`).join("")}</datalist>
        <label>Mahalle<input name="mahalle" value="${esc(v.mahalle)}"></label><label>Ada<input name="ada" inputmode="numeric" value="${esc(v.ada)}"></label><label>Parsel<input name="parsel" inputmode="numeric" value="${esc(v.parsel)}"></label>
        <label>Parsel alanı (m²)<input name="alan" type="number" step="any" min="0" value="${esc(v.alan)}"></label><label>Tevhit edilebilecek komşu parsellerin alanı (m², varsa)<input name="komsu" type="number" step="any" min="0"></label></div>
      <p class="small">Ada/parsel ve alanı <a href="${TKGM}" target="_blank" rel="noopener">TKGM Parsel Sorgu</a>'dan bakabilirsiniz.</p>
      <h2 class="gh">İmar ve bina</h2><div class="fields"><label>KAKS (emsal, biliniyorsa)<input name="kaks" type="number" step="any" min="0" value="${esc(v.kaks)}"></label><label>TAKS<input name="taks" type="number" step="any" min="0" value="${esc(v.taks)}"></label><label>Kat adedi (plan)<input name="kat" type="number" step="1" min="0" value="${esc(v.kat)}"></label>
        <label>Plan notunda emsal/kat artışı (%)<input name="bonus" type="number" step="any" min="0" value="0"></label><label>Mevcut bağımsız bölüm sayısı<input name="mevcutDaire" type="number" step="1" min="0"></label><label>Sizin dairenizin net m²<input name="mevcutNet" type="number" step="any" min="0"></label>
        <label>Arsa payınız (ör. 1/8)<input name="arsaPay" placeholder="1/8"></label><label>Riskli yapı raporu<select name="rapor"><option value="yok">Yok</option><option value="basvuru">Başvuruldu</option><option value="var">Var, kesinleşti</option></select></label></div>
      <label>Plan notları veya mesajınız<textarea name="mesaj" rows="4">${esc(v.planNotu)}</textarea></label>
      <section class="card" id="onizleme"><h2>Ön değerlendirme</h2><div id="ondeg"><p class="small">Parsel alanını girin.</p></div></section>
      <label class="chk"><input type="checkbox" name="kvkk" required> <span>${esc(KVKK)}</span></label>
      <div class="row"><button class="btn">Talebi gönder</button><span class="small">Beta: talepler henüz bize otomatik iletilmiyor. Ön değerlendirmeyi görürsünüz; görüşmek için Instagram @plannotcom'a yazın.</span></div></form></main>`;
  },
  talepler() {
    const list = store.get("plannot.talepler", []);
    return `<main class="wrap"><h1>Gelen talepler</h1><p class="lead">Ofis görünümü. Beta sürümde talepler yalnız bu tarayıcıda saklanır; ileride veritabanına yazılıp ofise e-posta ile bildirilecek.</p>
      ${list.length ? list.map((t) => `<section class="card" style="margin-top:12px"><div class="row between"><b>${esc(KONULAR.find(([k]) => k === t.konu)?.[1] || t.konu)}</b><span class="small">${esc(new Date(t.createdAt).toLocaleString("tr-TR"))}</span></div>
        <p>${esc(t.ad)} · ${esc(t.tel)}${t.eposta ? " · " + esc(t.eposta) : ""}<br>${esc([t.il, t.ilce, t.mahalle].filter(Boolean).join(" / "))}${t.ada ? ` · ${esc(t.ada)} ada ${esc(t.parsel)} parsel` : ""}${t.alan ? ` · ${fmt(+t.alan)} m²` : ""}</p>
        ${t.ozet ? `<blockquote>${esc(t.ozet)}</blockquote>` : ""}${t.mesaj ? `<p class="small">${esc(t.mesaj)}</p>` : ""}<button class="btn ghost" data-deltalep="${esc(t.id)}">Sil</button></section>`).join("") : `<p class="empty">Henüz talep yok.</p>`}</main>`;
  },
  asistan(arg) {
    const h = arg ? hist().find((x) => x.id === arg) : null;
    const lim = AI_API ? 5 : LIMIT[plan()], kalan = AI_API ? (srvKalan() ?? lim) : lim - usage();
    return `<main class="wrap narrow"><h1>Mevzuat asistanı</h1>
      <p class="lead">Sorunuzu yazın; asistan ${DOCS.length} belgedeki ${DOCS.reduce((t, d) => t + d.n, 0)} maddeden ilgili olanları bulur ve cevabı madde madde, kaynağıyla verir.</p>
      <form id="af" class="stack-form"><label>Sorunuz<textarea id="aq" rows="3" placeholder="ör. 6 katlı konutta yan bahçe mesafesi kaç metre olmalı?">${esc(h?.q || state.sor || "")}</textarea></label>
        <div class="fields"><label>Kapsam<select id="amod"><option value="mevzuat">Yalnız mevzuat</option><option value="web">Mevzuat + web (güncel duyurular)</option></select></label>
        <label>Büyükşehir (isteğe bağlı)<select id="ail"><option value="">Genel (ulusal mevzuat)</option>${DOCS.filter((d) => d.g === "yerel").map((d) => `<option>${esc(d.il)}</option>`).join("")}</select></label></div>
        <div class="row"><button class="btn" id="ask">Sor</button><span class="small" id="akalan">Bugün kalan: ${Math.max(0, kalan)} / ${lim} soru${AI_API ? " (Beta: herkese günde 5 ücretsiz soru)" : plan() === "ucretsiz" ? ` · <a href="#paketler">daha fazlası</a>` : ""}</span></div></form>
      <div id="aout">${h ? V.cevap(h) : `<div class="chips" style="margin-top:20px">${KONULAR_LISTE.flatMap((k) => k.sor).slice(0, 8).map((q) => `<button class="chip qs" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>`}</div>
      <p class="small" style="margin-top:20px">Cevaplar ön bilgidir; resmî görüş, ruhsat veya hukuki mütalaa değildir. Yapay zekâ yanılabilir: kaynak maddeyi açıp kontrol edin. <a href="#gecmis">Araştırma geçmişi</a></p></main>`;
  },
  cevap(h) {
    return `<section class="card answer"><div class="ans">${mdHtml(h.a, h.refs)}</div>
      ${h.web?.length ? `<h3>Web kaynakları</h3><ul class="small">${h.web.filter((w) => /^https:\/\//.test(w.url)).map((w) => `<li><a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.title || w.url)}</a></li>`).join("")}</ul>` : ""}
      <h3>İlgili mevzuat</h3><div class="srcs">${h.refs.map((r) => `<div class="src${h.a.includes("[" + r.tag + "]") ? " used" : ""}"><span class="cite">${r.tag}</span> <a href="${refHref(r)}">${esc(r.ref)}</a> <button class="lnk" data-kars="${r.doc}|${esc(r.id)}">karşılaştır</button></div>`).join("")}</div>
      <div class="row" style="margin-top:14px"><button class="btn ghost" data-copyans="${esc(h.id)}">Kopyala</button><button class="btn ghost" data-pdfans="${esc(h.id)}">PDF rapor</button>${paid() ? `<input id="arsp" placeholder="Proje adı" style="flex:0 1 200px"><button class="btn ghost" data-arsiv="${esc(h.id)}">Arşive kaydet</button>` : `<a class="small" href="#paketler">Arşiv ve PDF: Bireysel paket</a>`}<span class="small" id="anst"></span></div></section>`;
  },
  gecmis() {
    const l = hist();
    return `<main class="wrap narrow"><p class="crumb"><a href="#asistan">Asistan</a></p><h1>Araştırma geçmişi</h1><p class="lead">Son ${l.length} soru. Yalnız bu tarayıcıda tutulur.</p>
      ${l.length ? `<ul class="hits">${l.map((x) => `<li><a href="#asistan-${esc(x.id)}">${esc(x.q)}</a><br><span class="small">${esc(new Date(x.at).toLocaleString("tr-TR"))}${x.il ? " · " + esc(x.il) : ""}${x.mod === "web" ? " · web" : ""}</span></li>`).join("")}</ul>` : `<p class="empty">Henüz soru sorulmadı. <a href="#asistan">Asistana sorun</a>.</p>`}</main>`;
  },
  karsilastir() {
    const l = karsList(), miss = l.filter((x) => !M[x.doc]);
    if (miss.length) { Promise.all(miss.map((x) => ensure(x.doc))).then(render); return `<p class="wrap loading">Maddeler yükleniyor…</p>`; }
    const items = l.map((x) => ({ ...x, d: doc(x.doc), a: M[x.doc].articles.find((y) => y.id === x.id) })).filter((x) => x.a);
    return `<main class="wrap"><h1>Madde karşılaştırma</h1><p class="lead">En çok 4 maddeyi yan yana okuyun. Madde sayfalarındaki "Karşılaştırmaya ekle" düğmesiyle veya büyükşehir karşılığını seçerek ekleyin.</p>
      ${items.length ? `<div class="row" style="margin:16px 0"><button class="btn" id="kai">Farkları yapay zekâyla özetle</button><button class="btn ghost" id="kpdf">PDF rapor</button><button class="btn ghost" id="kclr">Temizle</button><span class="small" id="kst"></span></div><div id="kozet"></div>
      <div class="kgrid scroll">${items.map((x) => `<article class="kcol"><p class="small"><b>${esc(x.d.short)}</b> · <a href="#m-${x.doc}-${esc(x.id)}">${label(x.a)}</a> <button class="lnk" data-krm="${x.doc}|${esc(x.id)}">kaldır</button></p><h3>${esc(x.a.title || "")}</h3><div class="art">${x.a.blocks.map((b) => `<p>${rich(btext(b), "")}</p>`).join("")}</div></article>`).join("")}</div>`
        : `<p class="empty">Henüz madde eklenmedi. Örnek: <a href="#m-paiy-23">PAİY md. 23 (bahçe mesafeleri)</a> sayfasında büyükşehir karşılığını seçin.</p>`}</main>`;
  },
  konular(arg) {
    const k = KONULAR_LISTE.find((x) => x.id === arg);
    if (k) return `<main class="wrap narrow"><p class="crumb"><a href="#konular">Konular</a></p><h1>${esc(k.t)}</h1><p class="lead">${esc(k.d)}</p>
      <h2 class="gh">Mevzuat</h2><div class="grid">${k.docs.map(doc).filter(Boolean).map((d) => `<a class="card sm" href="#m-${d.key}"><b>${esc(d.name)}</b><span>${d.n} madde</span></a>`).join("")}</div>
      ${k.calcs.length ? `<h2 class="gh">Hesaplayıcılar</h2><div class="grid">${k.calcs.map((id) => CALCS.find((c) => c.id === id)).filter(Boolean).map((c) => `<a class="card sm" href="#hesapla" data-go="${c.id}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></a>`).join("")}</div>` : ""}
      <h2 class="gh">Asistana sorun</h2><div class="chips">${k.sor.map((q) => `<a class="chip qs" href="#asistan" data-sor="${esc(q)}">${esc(q)}</a>`).join("")}</div>${k.link ? `<p><a class="btn" href="${k.link}">Bölüme git</a></p>` : ""}</main>`;
    return `<main class="wrap"><h1>Konular</h1><p class="lead">İmar ve yapı mevzuatı konu konu: ilgili kanun ve yönetmelikler, hesaplayıcılar ve hazır sorular.</p>
      <div class="grid" style="margin-top:16px">${KONULAR_LISTE.map((x) => `<a class="card" href="#konular-${x.id}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span></a>`).join("")}</div>
      <h2 class="gh">Projenin her aşamasında</h2><ol class="steps">${DONGU.map((x) => `<li><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p><p class="meta">Mevzuat: ${x.docs.map(doc).filter(Boolean).map((d) => `<a href="#m-${d.key}">${esc(d.short)}</a>`).join(", ")}${x.calcs.length ? ` · Hesap: ${x.calcs.map((id) => CALCS.find((c) => c.id === id)).filter(Boolean).map((c) => `<a href="#hesapla" data-go="${c.id}">${esc(c.t)}</a>`).join(", ")}` : ""}${x.link ? ` · <a href="${x.link}">Aç</a>` : ""}</p></li>`).join("")}</ol></main>`;
  },
  degisiklikler(arg) {
    const g = GRUP.some(([k]) => k === arg) ? arg : "";
    const all = DOCS.filter((d) => !g || d.g === g).flatMap((d) => d.changes.map((c) => ({ ...c, d }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 80);
    const tur = (t) => Object.entries(t).map(([k, v]) => `${v} ${({ "Değişik": "değişiklik", "Ek": "ekleme", "Mülga": "yürürlükten kaldırma", "İptal": "iptal" })[k] || k.toLocaleLowerCase("tr")}`).join(", ");
    return `<main class="wrap narrow"><p class="crumb"><a href="#mevzuat">Mevzuat</a></p><h1>Mevzuat değişiklikleri</h1><p class="lead">Kütüphanedeki belgelerde yapılan değişiklikler, en yeniden eskiye. Madde bağlantıları güncel metni açar.</p>
      <div class="tabs scroll"><a href="#degisiklikler"${!g ? ' class="on"' : ""}>Tümü</a>${GRUP.map(([k, n]) => `<a href="#degisiklikler-${k}"${g === k ? ' class="on"' : ""}>${esc(n)}</a>`).join("")}</div>
      <ul class="feed">${all.map((c) => `<li><time>${trDate(c.date)}</time><div><b><a href="#m-${c.d.key}">${esc(c.d.name)}</a></b><br><span class="small">${tur(c.types)}: ${c.ids.slice(0, 12).map((id) => `<a href="#m-${c.d.key}-${esc(id)}">${idLabel(id)}</a>`).join(", ")}${c.ids.length > 12 ? ` ve ${c.ids.length - 12} madde daha` : ""}</span></div></li>`).join("")}</ul></main>`;
  },
  gizlilik() { return V.hukuk("gizlilik"); },
  kullanim() { return V.hukuk("kullanim"); },
  kvkk() { return V.hukuk("kvkk"); },
  hukuk(k) { const h = HUKUK[k]; return `<main class="wrap narrow"><h1>${esc(h.t)}</h1><div class="art">${h.p.map((x, i) => `<p${i === 0 ? ' class="note"' : ""}>${esc(x)}</p>`).join("")}</div></main>`; },
  paketler() {
    const a = acct();
    const cell = (v) => v === true ? `<span class="yes" aria-label="Var">✓</span>` : v === false ? `<span class="no" aria-label="Yok">–</span>` : String(v).startsWith("yakında") ? `<span class="soon">${esc(v)}</span>` : esc(v);
    const tablo = `<h2 class="gh">Paketler neler içeriyor?</h2><div class="scroll"><table class="t cmp"><thead><tr><th></th>${PLAN_KOLON.map(([k, n]) => `<th${a && a.plan === k ? ' class="cur"' : ""}>${n}<br><small>${k === "kurumsal" ? "Teklif" : "₺" + PLANS.find((p) => p.id === k).price.toLocaleString("tr-TR") + "/ay"}</small></th>`).join("")}</tr></thead>
      ${PLAN_TABLO.map(([g, rows]) => `<tbody><tr class="grp"><th colspan="5">${esc(g)}</th></tr>${rows.map(([n, ...v]) => `<tr><td>${esc(n)}</td>${v.map((x) => `<td>${cell(x)}</td>`).join("")}</tr>`).join("")}</tbody>`).join("")}</table></div>
      <p class="small">"Yakında" yazan özellikler henüz yoktur; hazır olduğunda paketinize ek ücretsiz açılır.</p>
      <h2 class="gh">Sık sorulanlar</h2>${SSS.map(([q, c]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(c)}</p></details>`).join("")}`;
    return `<main class="wrap"><h1>Paketler ve üyelik hakları</h1><p class="lead">Aylık ödeme, taahhüt yok, fiyatlara KDV dahil. Kentsel dönüşüm rehberleri ve hesapları tüm paketlerde ücretsizdir.</p>
      <div class="grid plans" style="margin-top:20px">${PLANS.map((p) => `<div class="card ${p.id === "bireysel" ? "best" : ""}"><span>${esc(p.tag)}</span><h2>${esc(p.name)}</h2><div class="big">₺${p.price.toLocaleString("tr-TR")}<small>/ay</small></div>
        <ul>${p.f.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${a && a.plan === p.id ? `<span class="chip">Mevcut paketiniz</span>` : `<a class="btn" href="${p.price ? (a ? `#odeme-${p.id}` : "#giris") : a ? "#hesabim" : "#giris"}" data-next="${p.price ? `odeme-${p.id}` : "hesabim"}">${p.price ? "Abone ol" : "Ücretsiz başla"}</a>`}</div>`).join("")}
        <div class="card"><span>Belediye, müteahhit, büyük ofis</span><h2>Kurumsal</h2><div class="big" style="font-size:30px">Teklif</div><ul><li>Ofis paketindeki her şey</li><li>İhtiyaca göre kullanıcı sayısı</li><li>Size atanmış temsilci</li><li>Toplu dönüşüm projeleri için destek</li></ul><a class="btn ghost" href="#teklif" data-konu="kurumsal">Teklif iste</a></div></div>
      ${tablo}</main>`;
  },
  giris(arg) {
    if (!AUTH_ACIK) return `<main class="wrap narrow"><h1>Giriş yap</h1><p class="lead">Beta sürümde şifre yoktur; hesabınız yalnızca bu tarayıcıda tutulur. E-posta ve Google ile giriş yakında.</p>
      <form id="gf" class="stack-form"><label>E-posta<input id="ge" type="email" required></label><label>Ofis adı (isteğe bağlı)<input id="go"></label><button class="btn">Devam et</button></form></main>`;
    if (acct() && arg !== "sifre") return V.hesabim();
    const not = authNot(), sekme = (k, n) => `<a href="#giris${k ? "-" + k : ""}"${(arg || "") === k ? ' class="on"' : ""}>${n}</a>`;
    const tabs = `<div class="tabs">${sekme("", "Giriş yap")}${sekme("kayit", "Üye ol")}</div>`;
    const sifreAlan = (id, ac) => `<label>Şifre<input id="${id}" type="password" minlength="8" autocomplete="${ac}" required></label>`;
    if (arg === "kayit") return `<main class="wrap narrow"><h1>Üye ol</h1>${tabs}${not}
      <form id="rf" class="stack-form"><label>E-posta<input id="re" type="email" autocomplete="email" required></label>${sifreAlan("rp", "new-password")}<label>Şifre (tekrar)<input id="rp2" type="password" minlength="8" autocomplete="new-password" required></label><label>Ofis adı (isteğe bağlı)<input id="ro" autocomplete="organization"></label>
      <label class="row" style="gap:8px;align-items:flex-start"><input type="checkbox" required style="width:auto;min-height:0;margin-top:5px"><span class="small"><a href="#kullanim">Kullanım şartlarını</a> okudum, kabul ediyorum. Kişisel verilerim <a href="#kvkk">KVKK aydınlatma metnine</a> göre işlenir.</span></label>
      <button class="btn">Üye ol</button><p class="small">Kayıttan sonra e-posta adresinize bir doğrulama bağlantısı gelir. Bağlantıya tıklayınca hesabınız açılır.</p></form></main>`;
    if (arg === "sifre") return `<main class="wrap narrow"><h1>Şifremi unuttum</h1>${not}<p class="lead">E-posta adresinizi yazın, şifre yenileme bağlantısı gönderelim.</p>
      <form id="ff" class="stack-form"><label>E-posta<input id="fe" type="email" autocomplete="email" required></label><button class="btn">Bağlantı gönder</button><p class="small"><a href="#giris">Girişe dön</a></p></form></main>`;
    return `<main class="wrap narrow"><h1>Giriş yap</h1>${tabs}${not}
      <form id="lf" class="stack-form"><label>E-posta<input id="le" type="email" autocomplete="email" required></label>${sifreAlan("lp", "current-password")}<button class="btn">Giriş yap</button>
      <p class="small"><a href="#giris-sifre">Şifremi unuttum</a> · Hesabınız yok mu? <a href="#giris-kayit">Üye olun</a></p></form></main>`;
  },
  yenisifre() {
    if (!AUTH_ACIK) return V.giris();
    if (!acct()) return `<main class="wrap narrow"><h1>Yeni şifre</h1><p class="note err">Şifre yenileme bağlantısının süresi dolmuş olabilir. <a href="#giris-sifre">Yeni bağlantı isteyin</a>.</p></main>`;
    return `<main class="wrap narrow"><h1>Yeni şifre belirleyin</h1>${authNot()}<p class="lead">${esc(acct().email)} hesabı için yeni şifrenizi yazın.</p>
      <form id="nf" class="stack-form"><label>Yeni şifre<input id="np" type="password" minlength="8" autocomplete="new-password" required></label><label>Yeni şifre (tekrar)<input id="np2" type="password" minlength="8" autocomplete="new-password" required></label><button class="btn">Şifreyi kaydet</button></form></main>`;
  },
  odeme(id) {
    const p = PLANS.find((x) => x.id === id); if (!p || !p.price) return V.paketler();
    if (!acct()) { state.next = `odeme-${id}`; return V.giris(); }
    return `<main class="wrap narrow"><h1>Ödeme</h1><div class="res"><div><dt>${esc(p.name)} paketi, aylık</dt><dd>₺${p.price.toLocaleString("tr-TR")}</dd></div></div>
      <p>Canlı sürümde bu adımda iyzico veya PayTR'nin güvenli ödeme sayfası açılır; kart bilgisi bizde tutulmaz. Abonelik her ay yenilenir, Hesabım'dan tek adımda iptal edilir.</p>
      <p class="note">Beta: ödeme alınmaz, paket ücretsiz olarak yalnızca bu tarayıcıda açılır.</p><button class="btn" id="pay" data-plan="${p.id}">Beta paketini ücretsiz aç</button></main>`;
  },
  hesabim() {
    const a = acct(); if (!a) return V.giris();
    const p = PLANS.find((x) => x.id === a.plan);
    return `<main class="wrap narrow"><h1>Hesabım</h1><dl class="res"><div><dt>E-posta</dt><dd class="sm">${esc(a.email)}</dd></div>${a.office ? `<div><dt>Ofis</dt><dd class="sm">${esc(a.office)}</dd></div>` : ""}<div><dt>Paket</dt><dd>${esc(p.name)}${p.price ? ` · ₺${p.price.toLocaleString("tr-TR")}/ay` : ""}</dd></div></dl>
      <div class="row" style="margin-top:16px">${a.plan === "ucretsiz" ? `<a class="btn" href="#paketler">Paket yükselt</a>` : `<button class="btn ghost" id="cancel">Aboneliği iptal et</button>`}<a class="btn ghost" href="#projelerim">Projelerim</a><a class="btn ghost" href="#talepler">Gelen talepler</a>${AUTH_ACIK ? `<a class="btn ghost" href="#yenisifre">Şifre değiştir</a>` : ""}<button class="btn ghost" id="out">Çıkış</button></div>${authNot()}</main>`;
  },
  projelerim() {
    const list = store.get("plannot.calcs", []), g = {};
    for (const c of list) (g[c.project] ||= []).push(c);
    return `<main class="wrap"><h1>Arşiv</h1><p class="lead">Projelere kaydettiğiniz hesaplar ve asistan araştırmaları. <a href="#gecmis">Tüm soru geçmişi</a> · <a href="#karsilastir">Karşılaştırma listesi</a></p>${paid() ? "" : `<p>Hesapları projelere kaydetmek Bireysel ve Ofis paketlerinde. <a href="#paketler">Paketler</a></p>`}
      ${paid() && !list.length ? `<p class="empty">Henüz kayıt yok. <a href="#hesapla">Hesapla</a> sayfasından ekleyin.</p>` : ""}
      ${Object.entries(g).map(([pr, items]) => `<section class="card"><h2>${esc(pr)}</h2>${items.map((c) => `<div class="row between line"><div><b>${c.link ? `<a href="${esc(c.link)}">${esc(c.kind)}</a>` : esc(c.kind)}</b><br>${esc(c.summary)}<br><small>${esc(new Date(c.createdAt).toLocaleString("tr-TR"))}</small></div><button class="btn ghost" data-del="${esc(c.id)}">Sil</button></div>`).join("")}</section>`).join("")}</main>`;
  },
};

// ---------- Plan notları (İstanbul pilotu) ----------
let PN = { guncel: "", kayitlar: [], kaynaklar: {} }; // data/plannotlari.json
const havuz = () => store.get("plannot.pnhavuz", []);
const saveHavuz = (l) => store.set("plannot.pnhavuz", l);
// Onaylanan kullanıcı katkıları da kütüphanede görünür
const pnAll = () => [...havuz().filter((h) => h.durum === "onaylandi").map((h) => ({
  id: "u" + h.id, il: "İstanbul", ilce: h.ilce, baslik: h.planAdi || "Kullanıcı katkısı", tur: "Kullanıcı katkısı", olcek: h.olcek, bolgeler: [], pin: [],
  onay: h.onay || null, aski: null, mahalle: h.mahalle, notlar: h.notlar.split(/\n\s*\n|\n(?=\s*\d+[.)-])/).map((x) => x.trim().replace(/^\d+[.)-]\s*/, "")).filter(Boolean), metin: "",
  kaynak: /^https:\/\//.test(h.kaynak) ? h.kaynak : "", kaynakAd: h.kaynakTur, katki: true, dogrulama: "Kullanıcı gönderdi, editör onayladı.",
})), ...PN.kayitlar];
const pnKisa = (r) => { const t = r.baslik.length < 25 && r.metin ? r.metin.slice(0, 140) + "…" : r.baslik; return t.length > 160 ? t.slice(0, 157) + "…" : t; };
const pnAskida = (r) => r.aski?.[1] && r.aski[1] >= new Date().toISOString().slice(0, 10);
const pnTarih = (r) => r.onay ? "Onay " + trDate(r.onay) : r.aski?.[0] ? "Askı " + trDate(r.aski[0]) : "Tarih yok";
const pnKart = (r, q) => `<a class="card pnk" href="#pn-${esc(r.id)}"><span class="small">${esc(r.ilce)} · ${esc(r.tur)} · ${esc(pnTarih(r))}${r.bolgeler.length ? " · " + esc(r.bolgeler.join(", ")) : ""}</span><b>${q ? hl(pnKisa(r), q) : esc(pnKisa(r))}</b>${r.notlar.length ? `<span>${q ? hl(r.notlar[0].slice(0, 220), q) : esc(r.notlar[0].slice(0, 220))}${r.notlar[0].length > 220 ? "…" : ""}</span><span class="tag">${r.notlar.length} plan notu</span>` : `<span class="small">${r.ibb ? "Plan notu belgesi İBB Plan Askı'da; metni henüz işlenmedi." : "Not metni ilan ekinde; künye işlendi."}</span>`}${pnAskida(r) ? ` <span class="tag">Askıda · son gün ${esc(trDate(r.aski[1]))}</span>` : ""}${r.katki ? ` <span class="tag">Kullanıcı katkısı</span>` : ""}</a>`;
function pnAra(q, ilce) {
  const ws = norm(q).split(/\s+/).filter((w) => w.length > 1);
  return pnAll().filter((r) => (!ilce || r.ilce === ilce) && ws.every((w) => norm(`${r.ilce} ${r.baslik} ${r.notlar.join(" ")} ${r.metin} ${r.bolgeler.join(" ")} ${r.mahalle || ""}`).includes(w)));
}
function pnIlceKutu(p) {
  if (!p || p.il !== "İstanbul" || !p.ilce) return "";
  const i = ISTANBUL.find((x) => norm(x.ad) === norm(p.ilce)); if (!i) return "";
  const n = pnAll().filter((r) => r.ilce === i.ad).length;
  return `<section class="card"><h2>${esc(i.ad)} plan notları</h2>${n ? `<p>Kütüphanede ${esc(i.ad)} için ${n} plan kararı var. Parselinizin plan bölgesine ait olanları kontrol edin.</p><a class="btn ghost" href="#plannotlari-${i.id}">${esc(i.ad)} plan notlarını aç</a>` : `<p>${esc(i.ad)} için henüz kayıt yok. İmar durumunuzdaki plan notlarını gönderirseniz doğrulandıktan sonra herkes için eklenir.</p><a class="btn ghost" href="#pngonder">Plan notu gönder</a>`}</section>`;
}
const PN_NASIL = [
  ["İlçe belediyesi ilanları", "Plan ve plan notu değişiklikleri onaylandıktan sonra bir ay askıya çıkar ve belediye sitesinde ilan edilir. Bu ilanları kaynağıyla birlikte işliyoruz."],
  ["İBB Plan Askı", "İstanbul'da askıya çıkan nazım ve uygulama imar planı değişiklikleri; plan notu, pafta, rapor ve meclis kararıyla. Askıdaki planların künyesi işlendi."],
  ["Kullanıcı katkısı", "Mimarların imar durumu belgesindeki plan notları. Editör kaynağı kontrol edip onaylayınca kütüphaneye girer."],
  ["Bilgi edinme başvurusu", "Yayımlanmamış plan notları için 4982 sayılı Kanun kapsamında belediyeye yazılı başvuru."],
];
Object.assign(V, {
  plannotlari(arg) {
    const all = pnAll();
    if (arg) {
      const i = ISTANBUL.find((x) => x.id === arg); if (!i) return V.plannotlari();
      const l = all.filter((r) => r.ilce === i.ad), src = PN.kaynaklar[i.ad];
      const bol = [...new Set(l.flatMap((r) => r.bolgeler))].sort();
      return `<main class="wrap"><p class="crumb"><a href="#plannotlari">Plan notları</a></p><h1>${esc(i.ad)} plan notları</h1>
        <p class="lead">${l.length ? `${l.length} plan kararı, ${l.reduce((a, r) => a + r.notlar.length, 0)} plan notu metni. En yeni karar üstte.` : "Bu ilçe için henüz kayıt yok."}</p>
        <div class="row">${src ? `<a class="btn ghost" href="${esc(src)}" target="_blank" rel="noopener">Belediyenin ilan sayfası ↗</a>` : ""}<a class="btn ghost" href="${esc(i.belediye)}" target="_blank" rel="noopener">${esc(i.ad)} Belediyesi ↗</a><a class="btn" href="#pngonder">Plan notu gönder</a></div>
        ${l.length ? `<form id="pnf" class="search" data-ilce="${esc(i.ad)}"><input id="pnq" placeholder="${esc(i.ad)} plan notlarında ara (ör. otopark, çekme, emsal)" aria-label="Plan notlarında ara"></form>
        ${bol.length ? `<div class="chips">${bol.map((b) => `<button class="chip" data-pnb="${esc(b)}">${esc(b)} bölgesi</button>`).join("")}</div>` : ""}
        <div id="pnl" class="grid1">${l.map((r) => pnKart(r)).join("")}</div>` : `<p class="empty">Plan notlarını imar durumu belgenizden veya belediyenin ilanından ekleyebilirsiniz.</p>`}
        <p class="note">Aynı plan alanında sonraki tarihli bir karar öncekini değiştirmiş olabilir. Uygulamadan önce güncel hâlini belediyeden teyit edin.</p></main>`;
    }
    const by = {}; for (const r of all) (by[r.ilce] ||= []).push(r);
    const dolu = ISTANBUL.filter((i) => by[i.ad]), bos = ISTANBUL.filter((i) => !by[i.ad]);
    const ben = havuz();
    return `<main class="wrap"><span class="eyebrow">İstanbul pilotu</span><h1>Plan notları</h1>
      <p class="lead">Her plan alanının notları farklıdır ve yönetmelikten önce uygulanır. İlçe belediyelerinin yayımladığı plan notu kararlarını kaynağı ve onay tarihiyle burada topluyoruz.</p>
      <form id="pnf" class="search"><input id="pnq" placeholder="Tüm plan notlarında ara (ör. tevhit otopark, orman yaklaşma, 8 kat)" aria-label="Plan notlarında ara"></form>
      <div id="pnl"></div>
      <div class="res" style="margin:16px 0"><div><dt>Plan kararı</dt><dd>${all.length}</dd></div><div><dt>Plan notu metni</dt><dd>${all.reduce((a, r) => a + r.notlar.length, 0)}</dd></div><div><dt>İlçe</dt><dd>${dolu.length} / 39</dd></div><div><dt>Son güncelleme</dt><dd>${esc(PN.guncel)}</dd></div></div>
      <div class="row"><a class="btn" href="#pngonder">Plan notu gönder</a><a class="btn ghost" href="#pnkuyruk">Gönderilerim${ben.length ? " (" + ben.length + ")" : ""}</a></div>
      <h2 class="gh">Kayıt olan ilçeler</h2><div class="grid">${dolu.map((i) => `<a class="card sm" href="#plannotlari-${i.id}"><b>${esc(i.ad)}</b><span>${by[i.ad].length} karar · ${by[i.ad].reduce((a, r) => a + r.notlar.length, 0)} not metni</span></a>`).join("")}</div>
      <h2 class="gh">Sıradaki ilçeler</h2><p class="small">Bu ilçeler için kayıt henüz yok. İmar durumunuzdaki plan notunu göndererek ilk kaydı siz ekleyebilirsiniz.</p>
      <div class="chips">${bos.map((i) => `<a class="chip" href="#plannotlari-${i.id}">${esc(i.ad)}</a>`).join("")}</div>
      <h2 class="gh">Plan notlarını nereden topluyoruz?</h2><div class="grid">${PN_NASIL.map(([t, d]) => `<div class="card sm"><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}</div>
      <p class="note">e-İmar ve KEOS sistemlerinden otomatik veri çekmiyoruz; yalnız herkese açık yayımlanmış belgeleri ve kullanıcıların gönderdiklerini işliyoruz. Kayıtlar ön bilgidir; resmî imar durumu belediyeden alınır.</p></main>`;
  },
  pn(id) {
    const r = pnAll().find((x) => x.id === id); if (!r) return V.plannotlari();
    const i = ISTANBUL.find((x) => x.ad === r.ilce);
    const ayni = pnAll().filter((x) => x.id !== r.id && x.ilce === r.ilce && r.bolgeler.length && x.bolgeler.some((b) => r.bolgeler.includes(b)) && x.notlar.length).slice(0, 6);
    return `<main class="wrap narrow"><p class="crumb"><a href="#plannotlari">Plan notları</a> · <a href="#plannotlari-${i?.id || ""}">${esc(r.ilce)}</a></p>
      <h1 class="h1s">${esc(pnKisa(r))}</h1>
      <div class="res" style="margin:16px 0"><div><dt>Tür</dt><dd>${esc(r.tur)}</dd></div><div><dt>Ölçek</dt><dd>${esc(r.olcek || "—")}</dd></div><div><dt>Onay</dt><dd>${r.onay ? esc(trDate(r.onay)) : "—"}</dd></div><div><dt>Askı</dt><dd>${r.aski ? esc(r.aski.filter(Boolean).map(trDate).join(" – ")) : "—"}</dd></div></div>
      ${r.bolgeler.length || r.mahalle ? `<p>${r.bolgeler.length ? `<b>Plan bölgeleri:</b> ${esc(r.bolgeler.join(", "))}. ` : ""}${r.mahalle ? `<b>Mahalle:</b> ${esc(r.mahalle)}.` : ""}</p>` : ""}
      ${r.pin.length ? `<p class="small">Plan işlem numaraları: ${esc(r.pin.join(", "))}</p>` : ""}
      ${r.notlar.length ? `<h2 class="gh">Plan notları</h2>${r.ibb ? `<p class="small">Belgedeki numaralandırma korunmuştur. [okunamadı], [üstü çizili] ve [plan değişikliğiyle eklenmiş] işaretleri taranmış belgede görülen durumu anlatır.</p>` + r.notlar.map((n) => /^\[Pafta /.test(n) ? `<h3>${esc(n.slice(1, -1))}</h3>` : `<blockquote>${esc(n)}</blockquote>`).join("") : r.notlar.map((n, k) => `<blockquote><b>${k + 1}.</b> ${esc(n)}</blockquote>`).join("")}` : ""}
      <div class="row"><button class="btn" data-sor="${esc(`${r.ilce} ${r.bolgeler.join(" ")} plan notu: ${pnKisa(r).slice(0, 90)} ne getiriyor, yönetmelikle farkı nedir?`)}">Asistana sor</button>${r.belgeler ? r.belgeler.map(([t, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↓</a>`).join("") : r.kaynak ? `<a class="btn ghost" href="${esc(r.kaynak)}" target="_blank" rel="noopener">Kaynak belge ↗</a>` : ""}<button class="btn ghost" id="pncopy" data-id="${esc(r.id)}">Kopyala</button><span class="ok" id="pnok"></span></div>
      ${r.metin ? `<details class="card"><summary><b>İlan metninin tamamı</b></summary><p class="small" style="white-space:pre-wrap">${esc(r.metin)}</p></details>` : ""}
      ${pnAskida(r) ? `<p class="note">Bu plan şu an askıda. İtiraz için son gün ${esc(trDate(r.aski[1]))}. İtiraz, askı süresi içinde planı onaylayan idareye yazılı dilekçeyle yapılır.</p>` : ""}<p class="small">Kaynak: ${r.kaynak ? `<a href="${esc(r.kaynak)}" target="_blank" rel="noopener">${esc(r.kaynakAd || r.ilce + " Belediyesi ilanı")}</a>` : esc(r.kaynakAd || "kullanıcı")}. ${esc(r.dogrulama || "")}</p>
      ${ayni.length ? `<h2 class="gh">Aynı bölgelerdeki diğer plan notu kararları</h2><div class="grid1">${ayni.map((x) => pnKart(x)).join("")}</div>` : ""}
      <p class="note">Bu karar daha sonra değiştirilmiş veya yargı kararıyla iptal edilmiş olabilir. Uygulamadan önce belediyeden güncel imar durumunu alın.</p></main>`;
  },
  pngonder(fid) {
    const f = fid ? files().find((x) => x.id === fid) : null, p0 = f?.parseller[0] || {};
    return `<main class="wrap narrow"><p class="crumb"><a href="#plannotlari">Plan notları</a></p><h1>Plan notu gönder</h1>
      <p class="lead">İmar durumu belgenizdeki veya belediye ilanındaki plan notlarını ekleyin. Editör kaynağı kontrol ettikten sonra kütüphanede herkesin kullanımına açılır.</p>
      <form id="pngf"><div class="fields">
        <label>İlçe<input name="ilce" list="pn-ilce" required value="${esc(p0.il === "İstanbul" ? p0.ilce || "" : "")}"></label><datalist id="pn-ilce">${ISTANBUL.map((i) => `<option value="${esc(i.ad)}">`).join("")}</datalist>
        <label>Mahalle<input name="mahalle" value="${esc(p0.mahalle || "")}"></label>
        <label>Plan adı<input name="planAdi" required value="${esc(f?.planAdi || "")}" placeholder="ör. K-1 Bölgesi 1/1000 UİP"></label>
        <label>Ölçek<select name="olcek"><option>1/1000</option><option>1/5000</option><option>Koruma amaçlı</option><option>Bilmiyorum</option></select></label>
        <label>Onay tarihi<input name="onay" type="date" value="${esc(f?.planTarih || "")}"></label>
        <label>Kaynak<select name="kaynakTur"><option>İmar durumu belgesi</option><option>Belediye ilanı</option><option>Plan paftası</option><option>Bilgi edinme cevabı</option></select></label></div>
        <label>Kaynak bağlantısı (varsa)<input name="kaynak" type="url" placeholder="https://"></label>
        <label>Plan notları (belgeden aynen; her notu ayrı satıra veya numarayla)<textarea name="notlar" rows="8" required>${esc(f?.planNotu || "")}</textarea></label>
        <p class="small">Ada/parsel numarası, malik adı gibi kişisel bilgileri yazmayın; yalnız plan notu metni paylaşılır.</p>
        <label class="inl"><input type="checkbox" name="onayli" required> Metnin resmî belgeden aynen alındığını ve yayımlanmasına izin verdiğimi onaylıyorum.</label>
        <div class="row" style="margin-top:16px"><button class="btn">Gönder</button></div></form>
      <p class="note">Beta sürümde gönderiler yalnız bu tarayıcıda tutulur ve bize iletilmez. Plan notu göndermek için Instagram @plannotcom’a yazın.</p></main>`;
  },
  pnkuyruk() {
    const l = havuz(), D = { inceleniyor: "İnceleniyor", onaylandi: "Yayında", reddedildi: "Reddedildi" };
    return `<main class="wrap narrow"><p class="crumb"><a href="#plannotlari">Plan notları</a></p><h1>Gönderilerim</h1>
      ${l.length ? l.map((h) => `<section class="card"><div class="row between"><b>${esc(h.ilce)} · ${esc(h.planAdi)}</b><span class="tag">${D[h.durum]}</span></div>
        <p class="small">${esc(h.olcek)} · ${h.onay ? "onay " + esc(trDate(h.onay)) + " · " : ""}${esc(h.kaynakTur)} · gönderim ${esc(new Date(h.at).toLocaleDateString("tr-TR"))}</p><blockquote>${esc(h.notlar.slice(0, 400))}${h.notlar.length > 400 ? "…" : ""}</blockquote>
        ${h.durum === "onaylandi" ? `<a href="#pn-u${esc(h.id)}">Kütüphanede gör</a>` : ""}
        <div class="row"><span class="small">Editör (deneme):</span>${h.durum !== "onaylandi" ? `<button class="btn ghost" data-pnok="${esc(h.id)}">Onayla</button>` : ""}${h.durum !== "reddedildi" ? `<button class="btn ghost" data-pnred="${esc(h.id)}">Reddet</button>` : ""}<button class="btn ghost" data-pnsil="${esc(h.id)}">Sil</button></div></section>`).join("")
      : `<p class="empty">Henüz gönderiniz yok. <a href="#pngonder">Plan notu gönder</a></p>`}
      <p class="note">Editör kontrolü: kaynak belgeyle karşılaştırma, kişisel veri temizliği, aynı plan için daha yeni karar olup olmadığı. Beta sürümde bu düğmeler sizde görünür; canlıda yalnız editörlerde olur.</p></main>`;
  },
});

// ---------- Üyelik formları (Supabase) ----------
const authNot = () => { const n = state.authNot && state.authNot.yer === (location.hash.slice(1) || "ana") ? state.authNot : null; return n ? `<p class="note${n.hata ? " err" : ""}" role="status">${esc(n.metin)}${n.tekrar ? ` <button class="btn ghost" id="dtekrar" data-email="${esc(n.tekrar)}" style="min-height:32px;margin-left:6px">Doğrulama e-postasını tekrar gönder</button>` : ""}</p>` : ""; };
const authGoster = (n, hash) => { state.authNot = n && { ...n, yer: hash || location.hash.slice(1) || "ana" }; if (hash && location.hash !== "#" + hash) location.hash = hash; else render(); };
async function authGonder(f) {
  const v = (id) => f.querySelector("#" + id)?.value || "", btn = f.querySelector("button.btn");
  if (f.id === "rf" && v("rp") !== v("rp2")) { alertBox(f, "Şifreler aynı değil."); return; }
  if (f.id === "nf" && v("np") !== v("np2")) { alertBox(f, "Şifreler aynı değil."); return; }
  const pw = f.id === "rf" ? v("rp") : f.id === "nf" ? v("np") : "";
  if (pw && !(/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(pw) && /\d/.test(pw))) { alertBox(f, "Şifre en az 8 karakter olmalı; harf ve rakam içermeli."); return; }
  btn.disabled = true; state.authNot = null; f.closest("main")?.querySelectorAll(":scope > .note").forEach((x) => x.remove());
  try {
    if (f.id === "lf") {
      const email = v("le").trim();
      try { await girisYap(email, v("lp")); }
      catch (err) { if (/doğrulanmadı/.test(String(err))) { authGoster({ hata: true, metin: String(err), tekrar: email }); return; } throw err; }
      const n = state.next || "hesabim"; state.next = ""; authGoster(null, n);
    }
    if (f.id === "rf") {
      const email = v("re").trim(), r = await kayitOl(email, v("rp"), v("ro").trim());
      if (r.oturum) { const n = state.next || "hesabim"; state.next = ""; authGoster({ metin: "Hesabınız açıldı, hoş geldiniz." }, n); }
      else authGoster({ metin: `${email} adresine doğrulama bağlantısı gönderdik. Bağlantıya tıklayınca hesabınız açılır. E-posta gelmezse gereksiz klasörüne bakın.`, tekrar: email }, "giris");
    }
    if (f.id === "ff") {
      await sifreSifirla(v("fe").trim());
      authGoster({ metin: "Bu e-postayla bir hesap varsa şifre yenileme bağlantısı gönderdik. Bağlantı bir saat geçerlidir." }, "giris-sifre");
    }
    if (f.id === "nf") {
      await yeniSifre(v("np"));
      authGoster({ metin: "Şifreniz değiştirildi." }, "hesabim");
    }
  } catch (err) { alertBox(f, String(err)); btn.disabled = false; }
}
async function authTik(t) {
  t.disabled = true;
  try {
    if (t.id === "pay") { await bilgiGuncelle({ plan: t.dataset.plan, since: new Date().toISOString() }); location.hash = "hesabim"; render(); }
    if (t.id === "cancel") { await bilgiGuncelle({ plan: "ucretsiz" }); render(); }
    if (t.id === "out") { await cikisYap(); location.hash = "ana"; render(); }
    if (t.id === "dtekrar") { await dogrulamaTekrar(t.dataset.email); authGoster({ metin: "Doğrulama e-postası tekrar gönderildi." }, "giris"); }
  } catch (err) { authGoster({ hata: true, metin: String(err) }); }
}

// ---------- Yönlendirme ----------
function render() {
  const h = location.hash.slice(1) || "ana";
  const i = h.indexOf("-"), r = i < 0 ? h : h.slice(0, i), arg = i < 0 ? "" : h.slice(i + 1);
  let html;
  if (r === "madde") html = V.madde_(arg);
  else html = (V[r] || V.ana)(arg);
  $("#view").innerHTML = html;
  const sect = r === "m" || r === "madde" || r === "yonetmelik" || r === "degisiklikler" || r === "karsilastir" ? "mevzuat" : r === "talepler" ? "teklif" : r === "gecmis" ? "asistan" : r === "konular" ? "konular" : r === "pn" || r === "pngonder" || r === "pnkuyruk" ? "plannotlari" : r;
  for (const a of document.querySelectorAll("#nav a")) a.classList.toggle("on", a.getAttribute("href") === "#" + sect);
  const ac = acct(); $("#acct").textContent = ac ? `${PLANS.find((p) => p.id === ac.plan).name} · Hesabım` : "Giriş"; $("#acct").href = ac ? "#hesabim" : "#giris";
  if (state.q && $("#hits")) showHits();
  if (r === "hesapla") CALCS.forEach(runCalc);
  window.dispatchEvent(new CustomEvent("plannot:render", { detail: r }));
  if (r === "teklif" && $("#tf")) updTeklif();
  if (r === "asistan") { state.sor = ""; if (state.autoask) { state.autoask = false; ask(); } }
  if (state.scroll) { document.getElementById("c-" + state.scroll)?.scrollIntoView(); state.scroll = null; } else window.scrollTo(0, 0);
}
function showHits() {
  const only = $("#yd")?.value || "";
  if (only ? !M[only] : !allLoaded()) { $("#hits").innerHTML = `<p class="small" id="ldp">Tüm mevzuat yükleniyor…</p>`; (only ? ensure(only) : ensureAll((i, n) => { const e = $("#ldp"); if (e) e.textContent = `Tüm mevzuat yükleniyor… ${i}/${n}`; })).then(() => $("#hits") && showHits()); return; }
  const hits = search(state.q, only);
  $("#hits").innerHTML = `<p class="small">"${esc(state.q)}" için ${hits.length} madde bulundu.</p><ul class="hits">${hits.map((x) => `<li><a href="#m-${x.doc}-${x.a.id}">${esc(doc(x.doc).short)} · ${label(x.a)}${x.a.title ? " – " + esc(x.a.title) : ""}</a><br><span>${hl(x.snip, state.q)}</span></li>`).join("")}</ul>`;
}
function runCalc(c) {
  const box = document.getElementById("c-" + c.id); if (!box) return;
  const v = {};
  for (const el of box.querySelectorAll("[data-k]")) v[el.dataset.k] = el.tagName !== "INPUT" ? el.value : Number(String(el.value).replace(",", "."));
  const r = c.run(v);
  box.querySelector(".out").innerHTML = r ? resHtml(r.rows) : `<p class="note">Değerleri girin.</p>`;
  box._sum = r && r.sum;
  box.querySelector(".save").innerHTML = paid()
    ? `<input placeholder="Proje adı (ör. Ataşehir konut)" aria-label="Proje adı"><button class="btn" data-save="${c.id}">Projeye kaydet</button><span class="ok"></span>`
    : `<span class="small">Hesabı projeye kaydetmek için <a href="${acct() ? "#paketler" : "#giris"}">Bireysel pakete geçin</a>.</span>`;
}
async function ask() {
  const q = ($("#aq")?.value || "").trim(), mod = $("#amod").value, il = $("#ail").value, out = $("#aout");
  if (q.length < 5) { out.innerHTML = `<p class="note">Sorunuzu biraz daha açık yazın.</p>`; return; }
  if (AI_API ? srvKalan() === 0 : usage() >= LIMIT[plan()]) { out.innerHTML = `<p class="note">Bugünkü soru hakkınız doldu. <a href="#paketler">Paketlere bakın</a>.</p>`; return; }
  if (mod === "web" && !paid() && !AI_API) { out.innerHTML = `<p class="note">Mevzuat + web araştırması Bireysel ve üstü paketlerde. Yalnız mevzuat seçeneğiyle sorabilirsiniz.</p>`; return; }
  $("#ask").disabled = true;
  out.innerHTML = `<p class="small">İlgili maddeler aranıyor…</p>`;
  const refs = await retrieve(q, il);
  if (!refs.length) { out.innerHTML = `<p class="note">Kütüphanede bu soruyla eşleşen madde bulunamadı. Farklı kelimelerle deneyin.</p>`; $("#ask").disabled = false; return; }
  const srcHtml = `<h3>Bulunan maddeler</h3><div class="srcs">${refs.map((r) => `<div class="src"><span class="cite">${r.tag}</span> <a href="${refHref(r)}">${esc(r.ref)}</a></div>`).join("")}</div>`;
  out.innerHTML = `<section class="card answer"><div class="ans small">Cevap yazılıyor…</div>${srcHtml}</section>`;
  const sample = AI_API ? (prompt, o) => aiStream({ tur: "sor", q, il, mod, refs: refs.map((r) => ({ doc: r.doc, id: r.id })) }, o.onText) : await getSample();
  if (!sample) { out.innerHTML = `<section class="card answer"><p class="note">Yapay zekâ cevabı bu görünümde kullanılamıyor (yakında açılacak). Sorunuzla ilgili maddeler aşağıda.</p>${srcHtml}</section>`; $("#ask").disabled = false; return; }
  const prompt = `${AI_RULES}${mod === "web" ? `\n- Ayrıca web araması yaparak güncel uygulama ve duyuruları kontrol et; webden gelen bilgiyi [W] ile işaretle ve mevzuattan ayrı tut.` : ""}${il ? `\n- Kullanıcı ${il} için soruyor; o büyükşehrin imar yönetmeliği ile PAİY farklıysa farkı belirt.` : ""}\n\nMADDELER:\n${refs.map((r) => `[${r.tag}] ${r.ref}\n${r.text}`).join("\n\n")}\n\nSORU: ${q}`;
  const box = out.querySelector(".ans");
  try {
    const res = await sample(prompt, { webSearch: mod === "web", cache: false, onText: ({ text }) => { box.classList.remove("small"); box.innerHTML = mdHtml(text, refs); } });
    const h = { id: uid(), at: new Date().toISOString(), q, mod, il, a: res.text, refs: refs.map(({ text, ...r }) => r), web: (res.sources || []).slice(0, 8) };
    store.set("plannot.gecmis", [h, ...hist()].slice(0, 100));
    const u = store.get("plannot.ai", {}); store.set("plannot.ai", { day: today(), n: (u.day === today() ? u.n : 0) + 1 });
    out.innerHTML = V.cevap(h);
    if (AI_API && $("#akalan")) $("#akalan").textContent = `Bugün kalan: ${srvKalan() ?? 0} / 5 soru (Beta: herkese günde 5 ücretsiz soru)`;
  } catch (err) {
    out.innerHTML = `<section class="card answer"><p class="note">${err && err.msg ? esc(err.msg) : err && err.code === "rate_limited" ? "Çok sık soruldu; biraz sonra tekrar deneyin." : err && err.code === "not_granted" ? "Yapay zekâ izni verilmedi." : "Cevap alınamadı."}</p>${srcHtml}</section>`;
  }
  $("#ask").disabled = false;
}
function updTeklif() {
  const o = Object.fromEntries(new FormData($("#tf")).entries()), r = teklifDeger(o);
  $("#ondeg").innerHTML = r ? resHtml(r.rows) + `<p class="note">Ön tahmindir; kesin sonuç imar durumu, plan notları ve mimari avan projeyle belirlenir.</p>` : `<p class="small">Parsel alanını girin.</p>`;
  return r;
}
function readParcelForm(form) {
  const fd = new FormData(form), o = Object.fromEntries(fd.entries());
  o.parseller = [...form.querySelectorAll(".prow")].map((row) => Object.fromEntries([...row.querySelectorAll("[data-p]")].map((el) => [el.dataset.p, el.value.trim()])));
  return o;
}

document.addEventListener("submit", (e) => {
  e.preventDefault();
  const t = e.target;
  if (t.id === "pnf") { pnListe(); return; }
  if (t.id === "pngf") {
    const o = Object.fromEntries(new FormData(t).entries());
    if (!ISTANBUL.some((i) => i.ad === o.ilce)) { alertBox(t, "Pilot şimdilik İstanbul ilçeleri için; listeden bir ilçe seçin."); return; }
    if (o.kaynak && !/^https:\/\//.test(o.kaynak)) o.kaynak = "";
    saveHavuz([{ id: uid(), at: new Date().toISOString(), durum: "inceleniyor", ilce: o.ilce, mahalle: o.mahalle.trim(), planAdi: o.planAdi.trim(), olcek: o.olcek, onay: o.onay, kaynakTur: o.kaynakTur, kaynak: o.kaynak, notlar: o.notlar.trim() }, ...havuz()]);
    location.hash = "pnkuyruk"; return;
  }
  if (t.id === "hs" && e.submitter && e.submitter.name === "ask") { state.sor = t.querySelector("input").value.trim(); state.autoask = !!state.sor; location.hash = "asistan"; return; }
  if (t.id === "af") { ask(); return; }
  if (t.id === "hs" || t.id === "ys") {
    state.q = (t.querySelector("input").value || "").trim();
    state.qdoc = $("#yd")?.value || "";
    if (t.id === "hs") { if (location.hash === "#mevzuat") render(); else location.hash = "mevzuat"; } else showHits();
  }
  if (AUTH_ACIK && ["lf", "rf", "ff", "nf"].includes(t.id)) { authGonder(t); return; }
  if (t.id === "gf") {
    const email = $("#ge").value.trim(), office = $("#go").value.trim(), cur = acct();
    store.set("plannot.account", { email, office, plan: cur && cur.email === email ? cur.plan : "ucretsiz", since: new Date().toISOString() });
    const n = state.next || "hesabim"; state.next = "";
    if (location.hash === "#" + n) render(); else location.hash = n;
  }
  if (t.id === "tf") {
    const o = Object.fromEntries(new FormData(t).entries()), r = updTeklif(), list = store.get("plannot.talepler", []);
    const id = uid(); list.unshift({ id, createdAt: new Date().toISOString(), ...o, ozet: r?.ozet || "" }); store.set("plannot.talepler", list);
    $("#view").innerHTML = `<main class="wrap narrow"><h1>Talebiniz alındı</h1><p class="lead">Talep no: ${esc(id.toUpperCase())}. Beta sürümde talepler bize otomatik iletilmiyor. Görüşmek için <a href="https://www.instagram.com/plannotcom/" target="_blank" rel="noopener">Instagram @plannotcom</a> hesabımıza bu talep numarasıyla yazın.</p>${r ? `<section class="card"><h2>Ön değerlendirmeniz</h2>${resHtml(r.rows)}</section>` : ""}<p class="note">Talep yalnız bu tarayıcıda saklandı.</p><div class="row" style="margin-top:16px"><a class="btn" href="#donusum">Kentsel dönüşüm</a><a class="btn ghost" href="#talepler">Gelen talepler (ofis görünümü)</a></div></main>`;
    window.scrollTo(0, 0);
  }
  if (t.id === "pf") {
    const o = readParcelForm(t), list = files(), id = t.dataset.id;
    if (id) { const k = list.findIndex((f) => f.id === id); list[k] = { ...list[k], ...o }; } else list.unshift({ id: uid(), createdAt: new Date().toISOString(), ...o });
    saveFiles(list); location.hash = "parsel-" + (id || list[0].id);
  }
});
document.addEventListener("input", (e) => { if (e.target.closest("#tf")) updTeklif(); if (e.target.id === "pnq") pnListe(); });
function alertBox(form, msg) { let n = form.querySelector(".note.err"); if (!n) { n = document.createElement("p"); n.className = "note err"; form.prepend(n); } n.textContent = msg; }
function pnListe() {
  const box = $("#pnl"), q = ($("#pnq")?.value || "").trim(), ilce = $("#pnf")?.dataset.ilce || "";
  if (!box) return;
  if (!q) { box.innerHTML = ilce ? pnAll().filter((r) => r.ilce === ilce).map((r) => pnKart(r)).join("") : ""; return; }
  const l = pnAra(q, ilce);
  box.innerHTML = `<p class="small">"${esc(q)}" için ${l.length} plan kararı.</p><div class="grid1">${l.slice(0, 40).map((r) => pnKart(r, q)).join("")}</div>`;
}
document.addEventListener("input", (e) => { const s = e.target.closest(".calc"); if (s && e.target.dataset.k) runCalc(CALCS.find((c) => "c-" + c.id === s.id)); });
document.addEventListener("change", async (e) => {
  const y = e.target.dataset && e.target.dataset.yerel; if (!y || !e.target.value) return;
  const [k, id] = y.split("|"), lk = e.target.value; e.target.disabled = true;
  await ensure(lk); const a = M[k].articles.find((x) => x.id === id), b = bestMatch(lk, a);
  addKars(k, id); if (b) addKars(lk, b.id);
  e.target.insertAdjacentHTML("afterend", b ? "" : `<span class="small"> Eşleşen madde bulunamadı; yönetmeliği açıp elle ekleyin.</span>`);
  if (b) location.hash = "karsilastir"; else e.target.disabled = false;
});
document.addEventListener("change", (e) => { const s = e.target.closest(".calc"); if (s && e.target.dataset.k) runCalc(CALCS.find((c) => "c-" + c.id === s.id)); });
document.addEventListener("click", async (e) => {
  const pt = e.target.closest("[data-pnb],[data-pnok],[data-pnred],[data-pnsil],#pncopy");
  if (pt) {
    if (pt.dataset.pnb) { const q = $("#pnq"); q.value = pt.dataset.pnb; pnListe(); return; }
    if (pt.id === "pncopy") { const r = pnAll().find((x) => x.id === pt.dataset.id); const txt = [`${r.ilce} · ${pnKisa(r)}`, pnTarih(r), ...r.notlar.map((n, i) => (r.ibb ? n : `${i + 1}. ${n}`)), r.kaynak ? "Kaynak: " + r.kaynak : ""].filter(Boolean).join("\n"); try { await navigator.clipboard.writeText(txt); $("#pnok").textContent = "Kopyalandı"; } catch { $("#pnok").textContent = "Kopyalanamadı"; } return; }
    const id = pt.dataset.pnok || pt.dataset.pnred || pt.dataset.pnsil;
    saveHavuz(pt.dataset.pnsil ? havuz().filter((h) => h.id !== id) : havuz().map((h) => h.id === id ? { ...h, durum: pt.dataset.pnok ? "onaylandi" : "reddedildi" } : h));
    render(); return;
  }
  const t = e.target.closest("[data-sor],[data-q],[data-kars],[data-krm],#kclr,#kai,#kpdf,[data-copyans],[data-pdfans],[data-arsiv],[data-pdfrapor],[data-konu],[data-ilce],[data-deltalep],[data-go],[data-next],#pay,#cancel,#out,[data-save],[data-del],#addp,[data-rmp],#delf,#copyr"); if (!t) return;
  if (t.dataset.sor) { state.sor = t.dataset.sor; state.autoask = true; if (location.hash === "#asistan") { e.preventDefault(); render(); } }
  if (t.dataset.q && $("#aq")) { $("#aq").value = t.dataset.q; ask(); }
  if (t.dataset.kars) { const [k, id] = t.dataset.kars.split("|"); addKars(k, id); t.textContent = "Eklendi ✓"; if (t.classList.contains("btn")) { t.insertAdjacentHTML("afterend", ` <a href="#karsilastir" class="small">Karşılaştırmaya git</a>`); } }
  if (t.dataset.krm) { const [k, id] = t.dataset.krm.split("|"); store.set("plannot.kars", karsList().filter((x) => !(x.doc === k && x.id === id))); render(); }
  if (t.id === "kclr") { store.set("plannot.kars", []); render(); }
  if (t.id === "kai" || t.id === "kpdf") {
    const items = karsList().map((x) => ({ d: doc(x.doc), a: M[x.doc]?.articles.find((y) => y.id === x.id) })).filter((x) => x.a);
    const st = $("#kst");
    if (t.id === "kpdf") { savePdf({ title: "Madde karşılaştırması", meta: items.map((x) => `${x.d.short} ${label(x.a)}`).join(" · "), sections: [...($("#kozet").dataset.txt ? [{ h: "Farklar (yapay zekâ özeti)", body: plain($("#kozet").dataset.txt) }] : []), ...items.map((x) => ({ h: `${x.d.name} – ${label(x.a)} ${x.a.title || ""}`, body: x.a.blocks.map(btext).join("\n") }))], sources: items.map((x) => `${x.d.name}, ${x.d.rg}: ${x.d.pageUrl}`) }, "karsilastirma.pdf", st); return; }
    if (!paid()) { st.textContent = "Yapay zekâ fark özeti Bireysel ve üstü paketlerde."; return; }
    const sample = AI_API ? (prompt, o) => aiStream({ tur: "karsilastir", refs: items.map((x) => ({ doc: x.d.key, id: x.a.id })) }, o.onText) : await getSample(); if (!sample) { st.textContent = "Yapay zekâ bu görünümde kullanılamıyor."; return; }
    st.textContent = "Özetleniyor…";
    const refs = items.map((x, i) => ({ tag: `K${i + 1}`, doc: x.d.key, id: x.a.id, ref: `${x.d.short} ${label(x.a)}` }));
    const prompt = `Aşağıdaki mevzuat maddelerini karşılaştır. Önce 1-2 cümlelik özet; sonra "## Farklar" başlığı altında madde işaretli liste (sayı, oran, mesafe ve şart farklarını aynen ver); sonra "## Ortak hükümler". Her hükümde kaynağı [K1] gibi göster. Yalnız verilen metne dayan.\n\n${items.map((x, i) => `[K${i + 1}] ${x.d.name} ${label(x.a)} ${x.a.title || ""}\n${x.a.blocks.map(btext).join("\n").slice(0, 5000)}`).join("\n\n")}`;
    try { const r = await sample(prompt, { cache: false, onText: ({ text }) => { $("#kozet").innerHTML = `<section class="card answer">${mdHtml(text, refs)}</section>`; } }); $("#kozet").dataset.txt = r.text; st.textContent = ""; } catch (err) { st.textContent = err && err.msg ? err.msg : "Özet alınamadı."; }
  }
  if (t.dataset.copyans || t.dataset.pdfans || t.dataset.arsiv) {
    const h = hist().find((x) => x.id === (t.dataset.copyans || t.dataset.pdfans || t.dataset.arsiv)), st = $("#anst"); if (!h) return;
    const srcs = h.refs.map((r) => `[${r.tag}] ${r.ref}`), webs = (h.web || []).map((w) => `${w.title || ""} ${w.url}`);
    if (t.dataset.copyans) { try { await navigator.clipboard.writeText(`Soru: ${h.q}\n\n${plain(h.a)}\n\nKaynaklar:\n${[...srcs, ...webs].join("\n")}\n\nPlanNot · ön bilgidir`); st.textContent = "Kopyalandı."; } catch { st.textContent = "Kopyalanamadı."; } }
    if (t.dataset.pdfans) savePdf({ title: h.q, meta: `${new Date(h.at).toLocaleString("tr-TR")}${h.il ? " · " + h.il : ""} · ${h.mod === "web" ? "mevzuat + web" : "mevzuat"}`, sections: [{ h: "Cevap", body: plain(h.a) }], sources: [...srcs, ...webs] }, "planNot-arastirma.pdf", st);
    if (t.dataset.arsiv) { const list = store.get("plannot.calcs", []); list.unshift({ id: uid(), createdAt: new Date().toISOString(), project: $("#arsp")?.value.trim() || "Genel", kind: "Araştırma: " + h.q, summary: plain(h.a).replace(/\s*\[(K\d+|W\d*)\]/g, "").split("\n")[0].slice(0, 220), link: "#asistan-" + h.id }); store.set("plannot.calcs", list); st.textContent = "Arşive kaydedildi."; }
  }
  if (t.dataset.pdfrapor) {
    const f = files().find((x) => x.id === t.dataset.pdfrapor), r = fileReport(f), ac = acct();
    savePdf({ title: f.ad || "Parsel raporu", meta: [ac?.plan === "ofis" && ac.office ? ac.office : "", f.parseller.map((p) => parcelLabel(p) + ` (${p.alan} m²)`).join(" · ")].filter(Boolean).join(" · "), sections: [{ h: "Özet", body: `Toplam alan: ${fmt(r.A)} m² · KAKS ${f.kaks || "—"} · TAKS ${f.taks || "—"} · ${r.kat || "—"} kat` }, ...r.items.map(([id, res]) => ({ h: CALCS.find((c) => c.id === id).t, body: res.rows.map(([k, v]) => `${k}: ${v}`).join("\n") })), ...(f.planNotu ? [{ h: "Plan notları", body: f.planNotu }] : [])], sources: ["Planlı Alanlar İmar Yönetmeliği ve ilgili mevzuat, mevzuat.gov.tr"] }, "parsel-raporu.pdf", $("#copyok"));
  }
  if (t.dataset.ilce) state.ilce = t.dataset.ilce;
  if (t.dataset.konu) state.konu = t.dataset.konu;
  if (t.dataset.deltalep) { store.set("plannot.talepler", store.get("plannot.talepler", []).filter((x) => x.id !== t.dataset.deltalep)); render(); }
  if (t.dataset.go) { state.scroll = t.dataset.go; if (location.hash === "#hesapla") { e.preventDefault(); render(); } }
  if (t.dataset.next && !acct()) state.next = t.dataset.next;
  if (AUTH_ACIK && (t.id === "pay" || t.id === "cancel" || t.id === "out" || t.id === "dtekrar")) { authTik(t); return; }
  if (t.id === "pay") { store.set("plannot.account", { ...acct(), plan: t.dataset.plan, since: new Date().toISOString() }); location.hash = "hesabim"; }
  if (t.id === "cancel") { store.set("plannot.account", { ...acct(), plan: "ucretsiz" }); render(); }
  if (t.id === "out") { store.del("plannot.account"); location.hash = "ana"; }
  if (t.dataset.save) {
    const box = document.getElementById("c-" + t.dataset.save); if (!box._sum) return;
    const c = CALCS.find((x) => x.id === t.dataset.save), list = store.get("plannot.calcs", []);
    list.unshift({ id: uid(), createdAt: new Date().toISOString(), project: box.querySelector(".save input").value.trim() || "Genel", kind: c.t, summary: box._sum });
    store.set("plannot.calcs", list); box.querySelector(".ok").textContent = "Projelerim'e kaydedildi.";
  }
  if (t.dataset.del) { store.set("plannot.calcs", store.get("plannot.calcs", []).filter((c) => c.id !== t.dataset.del)); render(); }
  if (t.id === "addp") {
    const rows = $("#prows"), first = rows.querySelector(".prow"), clone = first.cloneNode(true), i = rows.children.length;
    clone.dataset.i = i;
    for (const el of clone.querySelectorAll("input")) if (el.dataset.p !== "ilce" && el.dataset.p !== "mahalle") el.value = "";
    clone.querySelector("[data-p=il]").value = first.querySelector("[data-p=il]").value;
    clone.insertAdjacentHTML("beforeend", `<button type="button" class="btn ghost" data-rmp="${i}">Kaldır</button>`);
    rows.append(clone);
  }
  if (t.dataset.rmp) t.closest(".prow").remove();
  if (t.id === "delf") { saveFiles(files().filter((f) => f.id !== t.dataset.id)); location.hash = "parsel"; }
  if (t.id === "copyr") {
    const f = files().find((x) => x.id === t.dataset.id), r = fileReport(f);
    const ac = acct(), ofis = ac && ac.plan === "ofis" && ac.office ? ac.office : "";
    const txt = [ofis, f.ad || "Parsel raporu", ...f.parseller.map((p) => parcelLabel(p) + ` (${p.alan} m²)`), `Toplam alan: ${fmt(r.A)} m²`,
      ...r.items.map(([id, res]) => `${CALCS.find((c) => c.id === id).t}: ${res.sum}`), f.planNotu ? `Plan notları: ${f.planNotu}` : "", "Kaynak: PlanNot, ön bilgidir."].filter(Boolean).join("\n");
    try { await navigator.clipboard.writeText(txt); $("#copyok").textContent = "Kopyalandı."; } catch { $("#copyok").textContent = "Kopyalanamadı; metni seçip kopyalayın."; }
  }
});
window.addEventListener("hashchange", render);
ekKur({ CALCS, V, M, ensure, quote, quotesHtml, resHtml, calcCard, runCalc, render, fmt, esc, store, uid, doc, trDate, norm, loadScript, b64 });

// ---------- Başlat ----------
(async () => {
  try {
    [DOCS, PN] = await Promise.all([fetch("data/index.json").then((r) => r.json()), fetch("data/plannotlari.json").then((r) => r.json()).catch(() => PN)]);
    let done = 0;
    await Promise.all(CORE.map((k) => ensure(k).then(() => { $("#view").innerHTML = `<p class="wrap loading">Mevzuat yükleniyor… ${++done}/${CORE.length}</p>`; })));
    // Üyelik (uyelik.js): doğrulama / şifre yenileme bağlantılarını işle
    let ilk = {};
    try { ilk = await authBaslat(() => { if (state.hazir) render(); }); }
    catch (err) { console.error(err); ilk = AUTH_ACIK ? { hata: "Üyelik sistemine bağlanılamadı. Sayfayı yenileyin." } : {}; }
    state.hazir = true;
    if (ilk.git && location.hash !== "#" + ilk.git) history.replaceState(null, "", "#" + ilk.git);
    if (ilk.mesaj || ilk.hata) state.authNot = { metin: ilk.mesaj || ilk.hata, hata: !!ilk.hata, yer: location.hash.slice(1) || "ana" };
    $("#foot").innerHTML = `<div class="fgrid"><div><b>PlanNot</b><p>Mevzuat metinleri <a href="https://www.mevzuat.gov.tr" target="_blank" rel="noopener">mevzuat.gov.tr</a>'den alınır. Sonuçlar ön bilgidir; resmî imar durumu belediyeden alınır, plan ve plan notları yönetmelikten farklı hüküm getirebilir.</p></div>
      <div><b>Ürün</b><a href="#asistan">Asistan</a><a href="#donusum">Kentsel dönüşüm</a><a href="#konular">Konular</a><a href="#degisiklikler">Mevzuat değişiklikleri</a><a href="#paketler">Üyelik</a></div>
      <div><b>Kurumsal</b><a href="#teklif">İletişim ve danışmanlık</a><a href="#gizlilik">Gizlilik ve çerezler</a><a href="#kullanim">Kullanım şartları</a><a href="#kvkk">KVKK aydınlatma metni</a></div>
      <div><b>Takip edin</b><a href="https://www.instagram.com/plannotcom/" target="_blank" rel="noopener">Instagram: @plannotcom</a></div></div>`;
    render();
  } catch (err) {
    $("#view").innerHTML = `<p class="wrap loading">Mevzuat yüklenemedi. Sayfayı yenileyin.</p>`;
    console.error(err);
  }
})();
