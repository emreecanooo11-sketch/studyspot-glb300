# Boş Masa Bildirimi (Vacant Desk Report)

**Durum:** Geliştirildi ve test edildi — `claude/vacant-report` branch'inde. `main`'e merge edilmedi, Railway'e dağıtılmadı.

## Zaman çizelgesi (ne zaman ne yapıldı)

| Tarih | Ne yapıldı |
|---|---|
| Week 3 raporu | Özellik Week 4 planına yazıldı: bildirim → check-in yapan öğrenciye haber → 30 dk dönüş süresi → dönmezse check-in biter, ban uygulanır, masa müsait olur. Ban süresi ve dönüşün nasıl doğrulanacağı açık bırakıldı. |
| 27 Kasım 2026 | Bu doküman ilk kez yazıldı (açık sorular listesi). O tarihte arayüzde "Boş Bildir" butonu zaten vardı ve masayı **tek tıkla, hemen** boşaltıyordu; koruma yoktu. |
| 2 Aralık 2026 | Tasarım kararları ekipçe netleştirildi ve özellik Week 3 raporundaki akışa göre yeniden yazıldı (aşağıda). 12 otomatik test geçiyor. |

## Amaç

Sistemde **dolu** görünen ama gerçekte **boş** olan bir masayı başka bir öğrencinin bildirebilmesi. Check-in gönüllüdür ve süreye bağlıdır; biri erken kalkıp check-out yapmazsa masa süre bitene kadar dolu görünür.

## Akış (Week 3 raporundaki plan, hesap olmadan uygulanmış hali)

1. Öğrenci B, dolu görünen masada **Boş Bildir**'e basar ve onay penceresini kabul eder.
2. Masa hemen boşalmaz. Durumu **"⚠ Boş bildirildi"** olur ve **30 dakikalık** süre başlar (`REPORT_GRACE_MINUTES = 30`).
3. Check-in yapan öğrenci A'nın cihazında (sayfa açıksa) uyarı bandı çıkar; tarayıcı bildirimine izin verdiyse bildirim de gelir.
4. A, 30 dakika içinde **masadaki QR kodu okutup "Buradayım"a basarsa** bildirim kapanır ve masa onda kalır.
5. Onay gelmezse süre dolduğunda masa **müsait** olur ve A'nın cihazı **60 dakika** check-in yapamaz (`DEVICE_COOLDOWN_MINUTES = 60`).
6. A bu sürede kendi isteğiyle check-out yaparsa masa boşalır, ceza uygulanmaz.

## Kararlar

| # | Soru | Karar | Gerekçe |
|---|---|---|---|
| 1 | Bildirim eşiği | Tek bildirim yeterli, ama masa hemen boşalmaz; 30 dk onay süresi başlar. | Yanlış bildirimin masadaki kişiye bedeli yalnızca "Buradayım" demek. 4 koltuklu pilotta "2 kişi bildirsin" şartı pratikte dolmazdı. |
| 2 | Ban | **(a) Cihaz bazlı bekleme süresi, 60 dk.** | Kullanıcı hesabı ve kişisel veri yok; gerçek bir hesap banı mümkün değil. Sınırlama: gizli sekme veya tarayıcı verisini silmek bunu aşar. Raporda bu açıkça yazılmalı. |
| 3 | Dönüş nasıl doğrulanır | "Buradayım" butonu **yalnızca check-in yapan cihazda** ve **masanın QR sayfasında** (`/desk/RL-xx`) çıkar. Sunucu token kontrolü yapar. | Sensörsüz alınabilecek en iyi "fiziksel olarak orada" işareti. Kesin kanıt değildir: QR adresi sabittir ve kaydedilip uzaktan açılabilir. |
| 4 | Kalan süre ≤ 30 dk ise | Bildirim kabul edilmez: "X dk içinde kendiliğinden boşalacak". | 30 dakikalık onay süresi oturumdan uzun sürerdi; bildirim anlamsız olurdu. |
| 5 | Butonun yeri | Masa detay paneli, erişilebilir metin listesi ve QR sayfası — üçünde de. | Metin listesi WCAG alternatifi; ekran okuyucu kullanıcıları aynı işlevlere erişebilmeli (SDG 10.2). |
| 6 | Kayıt ve raporlama | Ayrı metrikler: `vacant_report`, `presence_confirmed`, `report_timeout`, `report_rejected` (`/api/state` → `report_metrics`). | Bunlar olay sayılarıdır; bildirimlerin doğru olup olmadığını ölçmez. Saha doğrulaması yapılmadan "doğruluk oranı" diye sunulmamalı. |

## Bu özellik için kapatılan açıklar

- **Check-out artık token istiyor.** Önceden herkes herhangi bir dolu masaya "Check Out" yapabiliyordu; bu, 30 dakikalık süreyi anlamsız kılardı. Artık yalnızca check-in yapan cihaz check-out yapabilir (`403`).
- **Dolu masaya başkası check-in yapamıyor** (`409`). Önceden "Tekrar check-in" başkasının oturumunun üzerine yazıyordu. Masanın sahibi süresini yenileyebilir, ama açık bir bildirim varken yenileme yerine "Buradayım" demek zorundadır.
- `checkout` uç noktasındaki `reason: "vacant_report"` kaldırıldı; masayı doğrudan boşaltmaz, `400` döner ve yeni uç noktayı gösterir.

## Gizlilik

- Token, check-in sırasında üretilen rastgele bir değerdir; yalnızca o tarayıcının `localStorage`'ında ve masa kaydında tutulur. Loglara yazılmaz, URL'de taşınmaz (oturum durumu `POST` gövdesiyle sorulur).
- Bekleme süresi tablosu (`session_cooldowns`) yalnızca sona eren token'ın **SHA-256 özetini** tutar ve süre bitince satırı siler.
- IP adresi, cihaz parmak izi veya isim/e-posta toplanmaz.

## API

| Uç nokta | Gövde | Sonuç |
|---|---|---|
| `POST /api/desks/<id>/checkin` | `duration_minutes`, `session_token` (varsa son token) | `200` + `session_token`; dolu masa `409`; bekleme süresinde `429` + `cooldown_until` |
| `POST /api/desks/<id>/checkout` | `session_token` | `200`; token yok/yanlış `403`; masa boş `409` |
| `POST /api/desks/<id>/report` | `session_token` (varsa, kendi masasını bildirmeyi engellemek için) | `200` + `report_deadline`; boş masa, açık bildirim, ≤30 dk kalan süre veya kendi masası `409` |
| `POST /api/desks/<id>/confirm` | `session_token` | `200`; token yok/yanlış `403`; açık bildirim yok `409` |
| `POST /api/session/status` | `session_token` | `active` / `reported` / `ended` / `ended_by_report` |

Masa nesnesine eklenen alanlar: `report_pending`, `reported_at`, `report_deadline`, `report_remaining_seconds`. `/api/state` ayrıca `summary.reported_desks`, `report_policy` ve `report_metrics` döner.

## Veritabanı

- `desks` tablosuna `reported_at` ve `report_deadline` sütunları eklendi. Mevcut canlı veritabanında `ALTER TABLE ... ADD COLUMN` ile **yıkıcı olmadan** eklenir; süren oturumlar korunur (test: `test_migration_adds_report_columns_to_existing_db`).
- Yeni tablo: `session_cooldowns(token_hash, desk_id, reason, created_at, cooldown_until)`.

## Bilinen sınırlamalar (raporda dürüstçe belirtilmeli)

- Bildirim yalnızca sayfa açıkken (veya tarayıcı bildirimine izin verildiyse tarayıcı açıkken) ulaşır; telefona push bildirimi için harici servis gerekir ve sıfır bağımlılık kuralına aykırıdır.
- "Buradayım" fiziksel varlığı kanıtlamaz; yalnızca QR sayfasını açmayı gerektirir.
- Cihaz bazlı bekleme süresi gizli sekmeyle aşılabilir.
- Check-in yapan kişi başka bir cihazdan bakarsa ya da tarayıcı verisini silerse kendi oturumunu yönetemez; masa süre sonunda veya bildirimle boşalır.

## Kapsam dışı (şimdilik)

- Kullanıcı hesabı veya kimlik doğrulama
- Masa dışındaki tesisler (asansör, WC vb.) için arıza bildirimi
- Gerçek push bildirimi (SMS, e-posta, Web Push)
