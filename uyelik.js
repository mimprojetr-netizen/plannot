// PlanNot üyelik: Supabase Auth ile e-posta + şifre.
// index.html'deki <meta name="plannot-auth" content="SUPABASE_URL|ANON_KEY"> doluysa açılır.
// Boşsa site eski deneme moduna (yalnız bu tarayıcıda hesap) döner.
const ayar = (document.querySelector('meta[name="plannot-auth"]')?.content || "").trim();
const [URL_, KEY] = ayar.split("|").map((s) => (s || "").trim());
export const AUTH_ACIK = !!(URL_ && KEY);

let sb = null, kullanici = null, olay = "";
const KOK = location.origin + location.pathname; // https://plannot.com.tr/

// Supabase hata kodlarını Türkçeye çevir.
export function hataMetni(e) {
  const k = e?.code || "", m = String(e?.message || "");
  if (k === "invalid_credentials" || /Invalid login credentials/i.test(m)) return "E-posta veya şifre hatalı.";
  if (k === "email_not_confirmed" || /Email not confirmed/i.test(m)) return "E-posta adresiniz henüz doğrulanmadı. Gelen kutunuzdaki (ve gereksiz klasöründeki) doğrulama bağlantısına tıklayın.";
  if (k === "user_already_exists" || /already registered/i.test(m)) return "Bu e-posta ile zaten bir hesap var. Giriş yapın ya da şifrenizi sıfırlayın.";
  if (k === "weak_password" || /Password should/i.test(m)) return "Şifre en az 8 karakter olmalı; harf ve rakam içermeli.";
  if (k === "same_password") return "Yeni şifre eskisiyle aynı olamaz.";
  if (k === "over_email_send_rate_limit" || k === "over_request_rate_limit" || /rate limit|only request this after/i.test(m)) return "Çok sık deneme yapıldı. Birkaç dakika sonra tekrar deneyin.";
  if (k === "otp_expired" || /expired|invalid/i.test(m)) return "Bağlantının süresi dolmuş ya da daha önce kullanılmış. Yeni bir bağlantı isteyin.";
  if (k === "email_address_invalid" || /invalid format|Unable to validate email/i.test(m)) return "Geçerli bir e-posta adresi yazın.";
  if (/fetch|network/i.test(m)) return "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.";
  return "İşlem tamamlanamadı. Lütfen tekrar deneyin.";
}

// Hesap bilgisi (app.js'teki acct() ile aynı biçim).
export function authHesap() {
  if (!kullanici) return null;
  const md = kullanici.user_metadata || {};
  return { email: kullanici.email, office: md.office || "", plan: md.plan || "ucretsiz", since: md.since || kullanici.created_at, id: kullanici.id };
}

// Sayfa açılışında çağrılır. Doğrulama / şifre sıfırlama bağlantılarını işler.
// Dönüş: { mesaj, git } (bağlantıdan gelindiyse gösterilecek not ve gidilecek sayfa)
export async function authBaslat(degisti) {
  if (!AUTH_ACIK) return {};
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  sb = createClient(URL_, KEY, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  sb.auth.onAuthStateChange((ev, s) => {
    kullanici = s?.user || null; if (ev === "PASSWORD_RECOVERY") olay = "recovery";
    // Supabase kilidi içinde başka çağrı yapmamak için ertele
    setTimeout(() => degisti(ev), 0);
  });
  const q = new URLSearchParams(location.search);
  let sonuc = {};
  const th = q.get("token_hash"), tip = q.get("type");
  if (th && tip) {
    // E-posta şablonlarındaki {{ .TokenHash }} bağlantıları: farklı tarayıcıda açılsa da çalışır
    const { error } = await sb.auth.verifyOtp({ token_hash: th, type: tip });
    if (error) sonuc = { hata: hataMetni(error), git: tip === "recovery" ? "giris-sifre" : "giris" };
    else if (tip === "recovery") sonuc = { git: "yenisifre" };
    else sonuc = { mesaj: "E-posta adresiniz doğrulandı, hoş geldiniz.", git: "hesabim" };
  } else if (q.get("error_description") || q.get("error")) {
    sonuc = { hata: hataMetni({ code: q.get("error_code"), message: q.get("error_description") || q.get("error") }), git: "giris" };
  }
  const { data } = await sb.auth.getSession();
  kullanici = data.session?.user || null;
  if (!th && q.get("code")) {
    // PKCE bağlantısı (varsayılan şablon): oturum supabase-js tarafından açıldı
    if (q.get("r") === "sifre" || olay === "recovery") sonuc = { git: "yenisifre" };
    else if (kullanici) sonuc = { mesaj: "E-posta adresiniz doğrulandı, hoş geldiniz.", git: "hesabim" };
    else sonuc = { hata: "Bağlantı bu tarayıcıda açılamadı. E-posta ve şifrenizle giriş yapın.", git: "giris" };
  }
  if ([...q.keys()].some((k) => ["token_hash", "type", "code", "r", "error", "error_code", "error_description"].includes(k))) {
    history.replaceState(null, "", location.pathname + (sonuc.git ? "#" + sonuc.git : location.hash));
  }
  return sonuc;
}

export async function kayitOl(email, sifre, office) {
  const { data, error } = await sb.auth.signUp({ email, password: sifre, options: { emailRedirectTo: KOK, data: { office, plan: "ucretsiz", since: new Date().toISOString() } } });
  if (error) throw hataMetni(error);
  // Doğrulama kapalıysa oturum hemen açılır
  return { oturum: !!data.session };
}
export async function girisYap(email, sifre) {
  const { error } = await sb.auth.signInWithPassword({ email, password: sifre });
  if (error) throw hataMetni(error);
}
export async function sifreSifirla(email) {
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: KOK + "?r=sifre" });
  if (error) throw hataMetni(error);
}
export async function yeniSifre(sifre) {
  const { error } = await sb.auth.updateUser({ password: sifre });
  if (error) throw hataMetni(error);
}
export async function dogrulamaTekrar(email) {
  const { error } = await sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: KOK } });
  if (error) throw hataMetni(error);
}
export async function bilgiGuncelle(veri) {
  const { data, error } = await sb.auth.updateUser({ data: veri });
  if (error) throw hataMetni(error);
  kullanici = data.user;
}
export async function cikisYap() { await sb.auth.signOut(); kullanici = null; }
