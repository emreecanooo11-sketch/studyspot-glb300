# StudySpot – BA015 Yüz Yüze Sunum ve Demo Rehberi (27.11.2026)

**Ders:** GLB 300 – Societal Impact (Section 9)  
**Öğretim Elemanı:** Kadir Zengin  
**Tarih ve Saat:** 27 Kasım 2026 Cuma, 09:00 – 12:00  
**Derslik:** BA015 (Yüz yüze ilerleme sunumu)  
**Grup:** Group 6 — StudySpot (*Accessible Campus Navigator & Study Space Availability*)

---

## 1. Sabah Kontrol Listesi (27.11.2026, 09:00 Öncesi)

- [ ] **BA015 Katılımı ve Sunucu Teyidi:** Eylül Sena Altunsaray raporlu olduğu için derse katılamayacaktır. **Tuna Öcal, Ceren Nur Karabulutlu, Emre Can Günaltay ve Burak Ölçücü** arasından sunumu yapacak temsilci (ve mümkün olan tüm ekip üyeleri) **saat 09:00'dan önce BA015'te** hazır olmalıdır.
- [ ] **Canvas Yoklama (Attendance):** Derse giren her ekip üyesi, sınıf içinde açılan **Canvas Attendance** aracından yoklamasını bireysel olarak işaretlemelidir (dönem sonu *Implementation Process* portfolyosu ve devamsızlık kuralı için kritiktir).
- [ ] **Canvas Week 3 Raporunun Yüklenmesi:** `docs/Week3_Team_Progress_Report.md` dosyasının ekipçe son kontrolü yapılıp ekran görüntüleri/test kanıtları eklenerek **12:00'den önce** tek bir grup gönderimi olarak Canvas'a yüklenmelidir.
- [ ] **Bireysel Akran Değerlendirmesi (Confidential Teammate Evaluation):** Her ekip üyesi Canvas'taki **Confidential Teammate Evaluation** formunu **bireysel olarak** güncellemeli; paylaşılan grup raporuna kesinlikle puan yazmamalıdır.
- [ ] **Sunum Cihazı ve Telefon QR Testi:** Sunumu yapacak dizüstü bilgisayarda Python 3 kurulu olduğundan emin olun. Telefondan QR okutmayı canlı göstermek isterseniz bilgisayar ve telefonun **aynı Wi-Fi / kişisel erişim noktası (hotspot)** ağına bağlı olduğundan emin olun (kampüs ağı cihazlar arası yerel trafiği engellerse telefon hotspotu kullanın).

---

## 2. Tek Komutla Demo Başlatma

Terminalde proje klasörüne girip sunucuyu başlatın:

```bash
cd studyspot-glb300 && python3 server.py
```

- **Bilgisayardan erişim:** Tarayıcıda `http://localhost:8080` adresini açın.
- **Telefondan QR okutarak canlı Check-In göstermek için (opsiyonel):**
  1. Bilgisayarın yerel IP adresini öğrenin (macOS için `ipconfig getifaddr en0` veya Sistem Ayarları → Wi-Fi).
  2. Uygulamadaki **Printable QR Labels** sekmesindeki **Base URL** alanına `http://<MAC-IP>:8080` yazın.
  3. Ekrandaki QR kodunu telefon kamerasıyla okutun; doğrudan `/desk/RL-21` (veya `/desk/RL-24`) mobil check-in ekranı açılacaktır.
- *(Varsayılan port `8080` meşgulse `PORT=8090 python3 server.py` komutuyla farklı porttan başlatabilirsiniz.)*

---

## 3. Ekran Ekran Canlı Demo Akışı (Toplam ~3 Dakika)

| Adım | Süre | Gösterilecek Ekran / Etkileşim | Vurgulanacak Nokta |
|---|---|---|---|
| **1. Açılış ve Dürüstlük Bandı** | 25 sn | Ana sayfa üst başlığı, SDG 10.2 vurgusu ve bilgi uyarı bandı (`Pending On-Site Verification`) | Resmi öneriye (*Final Proposal*) sadık, hesapsız/sensörsüz, düşük maliyetli web uygulaması; saha doğrulaması yapılmamış verilerin açıkça "Pending On-Site Audit / Doğrulama Bekliyor" olarak işaretlenmesi. |
| **2. Live Pilot Map & Desks (3D Model + Filtreler)** | 55 sn | **AGÜ Sümer Campus** görünümünden **Rectorate Library**'ye tıklayarak geçiş; fare/dokunmatik ile 3D döndürme; `Available Only`, `With Outlet ⚡`, `Wheelchair Accessible ♿` filtreleri; `RL-24` (24 No Engelli Erişim Alanı) veya `RL-21` masasına tıklayıp Check-In (ör. 1 saat) yapma | Kütüphanenin bize tahsis ettiği **Masa M-03 doğu tarafındaki 4 sandalye (`RL-21`–`RL-24`)**, `P-06`/`P-05` masaüstü prizleri, `24` numaranın engelli erişim alanı olması, adım-serbest (step-free) rota çizimi ve canlı geri sayım sayacı. |
| **3. Erişilebilirlik & WCAG 2.2 AA** | 40 sn | Üst çubuktan **High Contrast**, **Large Text** ve **EN / TR** geçişlerini açma; ardından **Accessible Text List** sekmesine geçme | Renk körlüğü ve ekran okuyucu desteği; 3D haritayı veya QR kamerasını kullanamayan öğrenciler için tam metin/tablo alternatifi (`RL-21`–`RL-24` ve 5 erişilebilirlik tesisi). |
| **4. QR Check-In & Basılabilir Etiketler** | 35 sn | **QR Check-In / Deep Link** sekmesi (veya doğrudan `/desk/RL-24` URL'i) ile check-out; **Printable QR Labels** sekmesinde 4 masa için üretilen SVG QR kodları | Gerçek ISO QR kod üretimi, ön rezervasyon olmadığı ve oturmanın gönüllü olduğu uyarısı (`P-06`/`P-05` ve 24 No erişim etiketi). |
| **5. Saha Denetimi & Sonraki Adımlar** | 25 sn | **Field Audit & Activity Log** sekmesinde denetim formu ve canlı log tablosu | Masa M-03 doğu tarafındaki 21–24 numaralı koltuklarda ve `P-05`/`P-06` prizlerinde saha ekibimizin (Burak, Ceren, Emre Can) fiziksel ölçüm sonrası verileri `Verified On-Site` durumuna çekeceği. |

---

## 4. 3 Dakikalık Sunum Konuşma Metni (Hazır Akış)

> **Giriş (0:00 – 0:30):**  
> "Merhaba Hocam, ben Group 6 adına [Adınız]. Projemiz **StudySpot**, AGÜ kampüsünde öğrencilerin boş çalışma masalarını, yakındaki prizleri ve özellikle hareket kısıtlılığı veya erişilebilirlik ihtiyacı olan öğrencilerin bina girişi, rampa, asansör ve erişilebilir tuvalet gibi bilgileri kampüse gelmeden görebilmesini sağlayan bir web uygulaması. Doğrudan **SDG 10 – Hedef 10.2** kapsamında mekânsal ve bilgisel erişim eşitsizliğini azaltmayı hedefliyoruz."
>
> **Durum Özeti ve Şeffaflık (0:30 – 1:10):**  
> "Week 2'de pilot alanımızı Rektörlük Kütüphanesi olarak belirledik ve 13 Kasım'da imzaladığınız izin belgesini Kütüphane Koordinatörlüğü'ne teslim ettik. Kütüphane yönetimi pilot uygulama için çalışma alanında en sağdaki **Masa M-03'ün doğu tarafındaki 21, 22, 23 ve 24 numaralı 4 koltuğu** (`RL-21`–`RL-24`) tahsis etti; bunlardan **24 numaralı alan (`RL-24`) engelliler için ayrılmış bölge** olup masa üzerinde `P-06` (21–22) ve `P-05` (23–24) priz grupları yer alıyor. Ancak vize haftası araya girdiği için yerinde fiziksel ölçümleri (diz mesafesi, canlı priz kontrolü, QR etiket yapıştırma teyidi) henüz tamamlayamadık; bugün saha ve etiketleme koordinasyonu için takip e-postamızı gönderiyoruz. Anketimizde de şu ana kadar 15 yanıt topladık, hedefimiz olan 25'e çıkarmak için bu hafta devam ediyoruz. Sizin 13 Kasım'daki *'izni beklemeyin, projeye devam edin'* yönlendirmeniz doğrultusunda hiçbir saha ölçümünü uydurmadan çalışan prototipimizi doğrudan tahsis edilen bu 4 koltuk üzerine kurduk."
>
> **Canlı Demo (1:10 – 2:30):**  
> *(Ekranı göstererek)*  
> "Şu an yerel sunucumuzda çalışan StudySpot prototipini görüyorsunuz. Bilerek tüm masaları ve tesisleri şu an **Pending On-Site Verification (Saha Doğrulaması Bekliyor)** etiketiyle işaretledik; gerçek ölçüm yapılmadan hiçbir yeri 'kesin erişilebilir' göstermiyoruz.  
> Burada **AGÜ Sümer Kampüsü** görünümünden **Rektörlük Kütüphanesi** pilot alanına geçiyoruz. Kütüphane yerleşim planındaki `M-01`, `M-02` ve `M-03` masalarını, cam cepheyi, sirkülasyon alanını ve girişten doğrudan **Masa M-03 doğu tarafındaki `RL-21`–`RL-24` koltuklarına** ve özellikle **24 numaralı engelli erişim alanına (`RL-24`)** uzanan engelsiz rotayı görebiliyoruz. Örneğin `RL-24` koltuğunu seçip 60 dakikalık Check-In yapalım — sistem kalan süreyi anlık sayıyor ve süre dolduğunda masayı otomatik boşa çıkarıyor. Ön rezervasyon yok, tamamen gönüllü bildirim esaslı.  
> **WCAG 2.2 AA** için üstte Yüksek Kontrast, Büyük Metin ve Türkçe/İngilizce geçişlerimiz var. 3D modeli kullanamayan öğrenciler için **Accessible Text List** sekmesinde tüm koltuklar ve tesisler ekran okuyucu uyumlu tablo olarak sunuluyor. Ayrıca **QR Check-In** akışımız (`/desk/RL-24`) ve **Printable QR Labels** sekmesinde 4 koltuk için doğrudan basılabilir gerçek QR etiketlerimiz hazır. Son sekmede ise saha ekibimizin ölçüm sonrası kayıtları güncelleyeceği **Field Audit & Activity Log** ekranı yer alıyor."
>
> **Önümüzdeki 7 Gün Planı (2:30 – 3:00):**  
> "4 Aralık Proje Fuarı Seçmeleri'ne kadar kalan 7 günlük sprint planımız net: (1) Kütüphane Koordinatörlüğü ile fiziksel etiketleme ve son onay teyidini netleştirip, (2) Burak, Ceren ve Emre Can ile Masa M-03'teki 21–24 koltuklarının, 24 numaralı engelli alanının, `P-05`/`P-06` prizlerinin ve rampa/giriş/tuvalet noktalarının gerçek ölçümlerini tamamlayıp uygulamaya işleyeceğiz; (3) Eylül'ün koordinasyonunda anketi 15'ten en az 25 kişiye çıkaracağız ve (4) 4 koltukta QR etiket testi ile ön kullanılabilirlik testlerine başlayacağız. Dinlediğiniz için teşekkürler, sorularınızı alabilirim."

---

## 5. Kadir Zengin'in Olası Soruları ve Hazır Cevaplar (Q&A)

1. **"Kütüphane izni ve saha ölçümleri neden henüz tamamlanmadı?"**  
   *Cevap:* 13 Kasım'da imzaladığınız belgeyi Kütüphane Koordinatörlüğü'ne teslim ettik; koordinatör bir sonraki hafta (16–20 Kasım) izinli olacağını iletmişti. Kütüphane yerleşiminde bize **Masa M-03'ün en sağındaki 21, 22, 23 ve 24 numaralı koltuklar (24 numara engelliler için ayrılmış bölge)** tahsis edildi, ancak vize haftası nedeniyle fiziksel saha ölçümü ve QR yerleştirme teyidimiz gecikti. Bugün (27 Kasım) kütüphaneye resmi takip e-postamızı iletiyoruz. Ancak sizin 13 Kasım'daki yönlendirmeniz üzerine beklemek yerine yazılım altyapısını, `M-01`–`M-03` kat planlı 3D modeli, QR üretimini ve saha doğrulama formunu tamamladık.

2. **"Önerinizde yaklaşık 10 masa yazıyordu, neden prototipte 4 koltuk (`RL-21`–`RL-24`) var?"**  
   *Cevap:* Kütüphane yönetimi pilot uygulamalar için alan kısıtı koydu ve Rektörlük Kütüphanesi'nde bize **Masa M-03'ün doğu kenarındaki 21–24 numaralı 4 koltuk** (`RL-24` engelli erişim alanı dahil) ayrıldı. Bunu Week 3 raporumuzda gerekçeli kapsam değişikliği (*justified change*) olarak belgeledik. Mimari yapı veritabanı tabanlı olduğu için onay genişletilirse yeni masalar kolayca eklenebiliyor.

3. **"Saha ölçümlerini yapmadıysanız haritadaki priz ve erişilebilirlik verileri nereden geliyor?"**  
   *Cevap:* Hiçbir ölçüm uydurmadık. Yerleşim planına göre Masa M-03'ün merkezinde `P-06` ve `P-05` priz grupları, 24 numaralı konumda ise engelliler için ayrılmış bölge bulunuyor; ancak hem arayüzde hem veritabanında tüm öğeler açıkça **`Pending On-Site Audit / Doğrulama Bekliyor`** şeklinde etiketli. Bu hafta yapacağımız fiziksel saha denetimiyle birlikte `Field Audit` ekranından gerçek diz mesafesi, priz çalışma durumu ve rampa eğimi ölçümleriyle güncellenecekler.

4. **"Öneride NFC veya sensör var mıydı? Neden sadece QR kullanıyorsunuz?"**  
   *Cevap:* 30 Ekim'de Canvas'a yüklenen resmi *Final Proposal* formumuzda (`GLB300Project.Proposal.Form.Final.docx`) hiçbir donanım sensörü veya NFC yoktur; sistemimiz tamamen düşük maliyetli basılı QR kodlar, gönüllü check-in/out ve otomatik zaman aşımı üzerine kuruludur. Sunulan sistem resmi önerimizle birebir uyumludur.

5. **"4 Aralık Proje Fuarı Seçmeleri'ne kadar neyi tamamlamış olacaksınız?"**  
   *Cevap:* İlk olarak anketi 15'ten ≥25 katılımcıya tamamlayıp analiz edeceğiz. İkinci olarak Masa M-03'teki 21–24 numaralı koltuklar, `P-05`/`P-06` prizleri ve tüm rampa/asansör/tuvalet noktaları için fiziksel saha denetimini yapıp uygulamaya işleyeceğiz. Üçüncü olarak QR etiketlerin akıllı telefonlarla tarama/dayanıklılık testini ve ilk kullanıcı görev/SUS pilot testlerini gerçekleştireceğiz.

6. **"Anket neden 15'te kaldı?"**  
   *Cevap:* 13 Kasım'daki Week 2 raporumuzda 15 yanıta ulaştığımızı dürüstçe raporlamıştık; ardından vize sınav haftası nedeniyle yeni veri toplanamadı. Bu hafta anket paylaşımını yeniden başlatarak ≥25 hedefine ulaşıyoruz.
