# Takora — Test Notu (11 Aralık 2026)

Bu not, 11 Aralık 2026'da güncellenen kodlar için uygulanan test planını, bulunan hataları ve sonuçları içerir. Testler gerçek tarayıcıda (in-app browser) ve gerçek Neon veritabanı üzerinde çalıştırılmıştır.

## Kapsam

1. **İki tip kayıt**: Atölye sahibi (`ATOLYE` → `/dashboard`) ve araç sahibi/çalışan (`ARAC_SAHIBI` → `/garaj`).
2. **Garaj portalı** (`/garaj`): profil bilgileri, e-posta/telefonla eşleşen araçlar, plaka ile servis geçmişi sorgulama, hesap silme.
3. **Profil güncelleme**: ad soyad, telefon (10 hane doğrulaması), şehir, adres.
4. **Hesap silme**: `SIL` onayı + mevcut şifre; 30 gün saklama; silinme sürecindeki hesapla giriş engeli; aynı e-posta ile yeniden kayıt mesajı; işletme üyeliklerinin pasife alınması.
5. **Süper admin** (`/admin`): istatistikler, arama/plan filtresi, plan değiştirme, destek modu, denetim logları (`/admin/loglar`).
6. **AuditLog**: kayıt, giriş, profil, plan, üye, destek modu, hesap silme olayları.
7. **Cron temizlik** (`/api/cron/hesap-temizle`): 30 günü dolmuş hesapları kalıcı silme; yetkisiz erişim 401.
8. **Regresyon**: bildirim zili + toast + borç defteri + premium yetkilendirme.

## Otomatik Kontroller

| # | Komut | Sonuç |
|---|-------|-------|
| S1 | `npm run test` | ✅ 8 dosya / **28 test** geçti |
| S2 | `npm run lint` | ✅ Hatasız |
| S3 | `npm run build` | ✅ Başarılı (tüm rotalar derlendi) |

## E2E Test Matrisi ve Sonuçlar

| # | Senaryo | Sonuç | Kanıt / Not |
|---|---------|-------|-------------|
| B1 | Atölye kaydı (`ATOLYE`) | ✅ | `/dashboard` açıldı; `IsletmeUye.rol=SAHIP`, `User.hesapTipi=ATOLYE`; `KULLANICI_KAYIT` logu yazıldı |
| B2 | Araç sahibi kaydı (`ARAC_SAHIBI`) | ✅ | `/garaj` açıldı; işletme üyeliği oluşmadı; "Telefon Eksik" uyarısı |
| G1 | Profilde geçersiz telefon | ✅ | 3 haneli numara reddedildi: "Lütfen geçerli bir 10 haneli telefon numarası girin" |
| G2 | Profilde geçerli bilgiler | ✅ | "Profil bilgileriniz kaydedildi" + rozet "Tamamlandı"; telefon `0532 777 88 99` biçiminde; `PROFIL_GUNCELLENDI` logu |
| G3 | Aynı telefonla müşteri+araç+iş | ✅ | Garajda **Araçlarım (1)** → `34 GRJ 001`, "1 İşlem" otomatik eşleşti |
| G4 | Plaka ile manuel sorgu | ✅ | `34 GRJ 001` → servis geçmişi: iş adı, işletme, tarih, km, aşama; `PLAKA_SORGULANDI` logu |
| A1 | Admin olmayan `/admin` | ✅ | "Yetkisiz Erişim" ekranı |
| A2 | Admin `/admin` | ✅ | 4 atölye / 2 premium / 0 demo / 8 kullanıcı istatistikleri, atölye kartları |
| A3 | Admin arama + plan filtresi | ✅ | `q=e2e&plan=FREE` yalnız 3 E2E Free atölye; `plan=PREMIUM` yalnız Demo + Takora Premium |
| A4 | Plan değiştir (FREE→AYLIK→FREE) | ✅ | Kart "Aylık Premium (30 gün, 10 Ocak 2027)" oldu; DB `plan=PREMIUM`, `planTipiDetay=AYLIK`; geri FREE'ye alındı; 2 adet `PLAN_GUNCELLENDI` logu |
| A5 | Destek moduna gir/çık | ✅ | Amber "Destek Modu: E2E Oto Servis" bandı; o işletmenin 2 işi göründü; "Admin Paneline Dön" ile `/admin`'e dönüldü; `DESTEK_MODU_BASLADI/BITTI` logları |
| A6 | `/admin/loglar` | ✅ | 45 kayıt, sayfalama 1/2; `HESAP_SILME_TALEBI` filtresi → 1 kayıt; servis/eylem filtreleri çalışıyor |
| D1 | Hesap silme: yanlış onay / yanlış şifre | ✅ | "…büyük harflerle SIL yazmalısınız." ve "Şifreniz hatalı." mesajları; kayıt değişmedi |
| D2 | Hesap silme: doğru bilgiler | ✅ | Oturum kapatıldı; `silinmeTalepTarihi` ve `kaliciSilinmeTarihi` tam **30 gün** farklı; ATOLYE hesabında üyelik `aktif=false`; `HESAP_SILME_TALEBI` logu; aynı hesapla giriş "E-posta veya şifre hatalı." ile engellendi |
| D3 | Silinme sürecindeki e-posta ile kayıt | ✅ | "…10.01.2027 tarihinde kalıcı olarak silinecek…" mesajı + `mailto:` destek linki |
| C1 | Cron: yetkisiz erişim | ✅ | `GET /api/cron/hesap-temizle` → **401** `{"hata":"Yetkisiz"}` |
| C2 | Cron: admin oturumu, süresi dolmuş hesap | ✅ | `{"silinenKullaniciSayisi":1,"silinenIsletmeSayisi":1}`; kullanıcı + işletme + üyelikler silindi; `HESAP_KALICI_SILINDI` logu |
| R1 | Bildirim / toast / borç defteri regresyonu | ✅ | Zil rozeti `1` → "Tümünü oku" → API `okunmamis=0`; ödeme toast'ı "Kalan bakiye: 1.500 ₺"; FREE'de CSV "CSV Dışa Aktar (Premium)" olarak kilitli; PREMIUM'da aktif |
| P1 | PREMIUM regresyon | ✅ | Plan sayfası "Mevcut: Premium", 11 Aralık 2026 – 11 Aralık 2027; fatura arşivi `FATURALAR (1)`; `/api/fotograf` 200 `image/png`; borç defteri CSV aktif |

## Bulunan ve Düzeltilen Hatalar

1. **Telefon biçimlendirme hatası** (`src/lib/utils.ts`)
   - `formatTelefon("05327778899")` numarayı boşluksuz döndürüyordu (11 hane nedeniyle biçimlendirme atlanıyordu).
   - `telefonAboneNo()` kullanılacak şekilde düzeltildi; `formatTelefon` için birim testleri eklendi (0'lı, +90'lı, 10 haneli ve geçersiz girişler).

2. **İç içe `<a>` / hydration hatası** (`PortalHeader` + `TakoraLogo`)
   - `PortalHeader` içinde `Link` → `TakoraLogo` (kendi içinde tekrar `Link`) kullanılıyordu; tarayıcı konsolunda "`<a>` cannot be a descendant of `<a>`" hatası vardı.
   - `TakoraLogo` bileşenine `href` prop'u eklendi ve dış `Link` kaldırıldı. Garaj/admin/loglar sayfalarında konsol temiz.

3. **Ayarlar > Üye Ekle sessiz başarısızlığı** (`/ayarlar`)
   - FREE planda üye limiti aşıldığında server action `{ hata }` döndürüyor ancak form bunu göstermiyordu; kullanıcı hiçbir geri bildirim almıyordu.
   - `UyeEkleForm` client bileşeni (`useActionState` + toast) eklendi. Artık:
     - FREE limitinde: **"Üye eklenemedi – Ücretsiz planda yalnızca 1 kullanıcı bulunabilir. Ekip eklemek için Premium'a geçin."**
     - Başarılı eklemede: **"Üye eklendi"** toast'ı ve form sıfırlama.
   - `uyeEkle` başarı durumunda `{ basarili: true }` dönecek şekilde güncellendi.

## Doğrulanan Veritabanı Durumları

- `User` tablosunda `silinmeTalepTarihi`, `kaliciSilinmeTarihi` alanları; 30 günlük fark.
- `IsletmeUye.aktif=false` (hesap silme sonrası).
- `AuditLog` eylemleri: `KULLANICI_KAYIT`, `GIRIS_BASARILI`, `PROFIL_GUNCELLENDI`, `PLAKA_SORGULANDI`, `UYE_EKLENDI`, `UYE_ROL_GUNCELLENDI`, `UYE_CIKARILDI`, `PLAN_GUNCELLENDI`, `DESTEK_MODU_BASLADI`, `DESTEK_MODU_BITTI`, `HESAP_SILME_TALEBI`, `HESAP_KALICI_SILINDI`.
- Yetkisiz `/api/fotograf` ve `/api/cron/hesap-temizle` istekleri reddedildi.

## Test Sonrası Temizlik

- Test için geçici eklenen `ADMIN_EMAILS` değeri geri alındı (`.env.local` yedeğinden restore edildi).
- Geçici hesaplar ve test verileri silindi: `e2eadmin@takora.app`, `e2esil@takora.app`, `e2egaraj@takora.app`, `e2euye@takora.app`, "E2E Admin Servis", "E2E Sil Servis Güncel", `E2E Garaj Bakımı` işi, `34 GRJ 001` aracı ve `E2E Garaj Müşteri` kaydı.
- Denetim kayıtları (AuditLog) silinmedi; denetim izinin korunması amaçlandı.

## Ortam

- Next.js 16 App Router, React 19, Prisma 8 RC, Neon Postgres.
- Geliştirme sunucusu: `http://localhost:3000`.
- Testler sırasında tarayıcı konsolunda hata ve 4xx/5xx ağ isteği gözlenmedi (bilinen test artefaktları hariç).
- **Not:** Tüm değişiklikler yerel çalışma ağacındadır; commit/push yapılmamıştır.
