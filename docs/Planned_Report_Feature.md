# Planlanan Özellik: Boş Masa Bildirimi (Report)

**Durum:** Planlandı, henüz geliştirilmedi
**Hedef:** Week 5
**Not alınma tarihi:** 27 Kasım 2026

## Amaç

Diğer kullanıcılar, sistemde **dolu** görünen ama gerçekte **boş** olan bir masayı sistem üzerinden bildirebilecek.

## Neden gerekli?

Check-in gönüllü ve süreye bağlı: süre dolunca kendiliğinden bitiyor. Biri masadan erken kalkıp check-out yapmazsa masa, süre bitene kadar haritada dolu görünür. Diğer öğrencilerin bu durumu düzeltebilmesi gerekiyor.

## Mevcut altyapı

Arka uçta bunun için bir zemin zaten var:

- `POST /api/desks/<id>/checkout` uç noktası `reason` alanını kabul ediyor.
- İzin verilen nedenler `db.py` içindeki `ALLOWED_CHECKOUT_REASONS` listesinde: `"user_checkout"` ve `"vacant_report"`.
- `vacant_report` nedeniyle yapılan çıkış masayı boşaltıyor ve aktivite kaydına (`/api/logs`) yazılıyor.

Yani özellik büyük ölçüde bu uç noktanın üzerine kurulabilir. Asıl iş, arayüz ve kötüye kullanıma karşı önlemler.

## Karar verilmesi gerekenler

1. **Bildirim eşiği:** Tek bir bildirim masayı hemen boşaltsın mı, yoksa birden fazla kişinin (örneğin 2) bildirmesi mi gereksin?
2. **Kötüye kullanım:** Sistemde kullanıcı hesabı ve kişisel veri (PII) yok. Sahte veya art arda bildirimler nasıl sınırlanacak? (Örneğin aynı masa için bekleme süresi, check-in'den sonraki ilk X dakika bildirime kapalı olması vb.)
3. **Butonun yeri:** Masa detay panelinde mi, QR sayfasında (`/desk/RL-21`) mı, yoksa ikisinde de mi?
4. **Masadaki kişiye etkisi:** Bildirim sonrası masa boşaltılırsa, check-in yapan kişi bunu görecek mi, itiraz edebilecek mi?
5. **Kayıt ve raporlama:** Bildirimler saha denetiminde (Field Audit) veya pilot değerlendirmesinde ayrı bir metrik olarak kullanılacak mı?

## Kapsam dışı (şimdilik)

- Kullanıcı hesabı veya kimlik doğrulama eklemek
- Masa dışındaki tesisler (asansör, WC vb.) için arıza bildirimi
