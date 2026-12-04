(function () {
  'use strict';

  var I18N = {
    en: {
      pageTitle: 'StudySpot — AGÜ Inclusive Study Space Availability Pilot',
      skipLink: 'Skip to main content',
      siteTitle: 'StudySpot AGÜ',
      siteSubtitle: 'Inclusive Study Space Availability & Accessibility Pilot',
      highContrast: 'High Contrast',
      largeText: 'Large Text',
      disclaimer:
        "Reported availability (voluntary QR check-in, no advance reservations) • Outlet locations are informational • Items marked 'Pending On-Site Audit' await physical verification in Rectorate Library — Table M-03 East Side (Seats 21–24; Seat 24 designated accessible area).",
      sumAvailable: 'Available Desks',
      sumOccupied: 'Occupied Desks',
      sumOutlets: 'With Power Outlet',
      sumWheelchair: 'Wheelchair Accessible',
      sumVerified: 'On-Site Audit',
      sumPilot: 'Pilot Scope',
      tabMap: 'Live Pilot Map & Desks',
      tabList: 'Accessible Text List',
      tabQr: 'QR Check-In / Deep Link',
      tabPrint: 'Printable QR Labels',
      tabAudit: 'Field Audit & Log',
      sceneLibrary: 'Rectorate Library (Pilot)',
      sceneCampus: 'AGÜ Sümer Campus',
      filterAll: 'All (4)',
      filterAvailable: 'Available Only',
      filterOutlet: 'With Outlet ⚡',
      filterWheelchair: 'Wheelchair Accessible ♿',
      mapHeading: 'Interactive 3D Pilot Floorplan',
      resetView: 'Reset View',
      legendFree: 'Free (Reported)',
      legendBusy: 'Occupied',
      legendOutlet: 'Power Outlet',
      legendWheelchair: 'Wheelchair Accessible',
      legendPending: 'Pending On-Site Audit',
      canvasHint: 'Mouse wheel / pinch: zoom to where you point · Drag: orbit · Right-drag, Shift+drag or two fingers: pan · Keyboard: arrows orbit, Shift+arrows pan, + / − zoom, 0 reset, F full screen.',
      quickDesksHeading: 'Pilot Desks (Quick Select)',
      selectPrompt: 'Select a desk or accessibility facility on the 3D map or quick selector to inspect details and check in/out.',
      directionsHeading: 'Directions',
      wcDirections: [
        'Leave the library through the Study Area Entrance (ENT-1) on the West side.',
        'Walk straight South along the outdoor corridor.',
        'Past the Information Desk, turn left (East) onto the outdoor road.',
        'Follow the road to its end: WC-1 is right next to the outdoor elevator, on its North side.'
      ],
      pthDirections: [
        'Coming from the outdoor corridor, enter the library through the Study Area Entrance (ENT-1) on the West side.',
        'Turn right (East) and follow the blue step-free route along the South Circulation Area.',
        'Pass the PTH-1 marker and continue to the East aisle beside Table M-03.',
        'Turn left (North) into the East aisle: Seat 24 (RL-24, accessible area) is the first seat on the East side of M-03.'
      ],
      tableSeatsLabel: 'Seats',
      tableStripsLabel: 'Power strips',
      tablePilotBadge: 'Pilot table',
      tableContextBadge: 'Not in pilot',
      tablePilotNote: 'Seats 21–24 on the east side are part of the StudySpot pilot. Pick a seat to check in/out.',
      tableContextNote: 'This table is not part of the StudySpot pilot, so its seats cannot be checked in/out yet.',
      listDesksHeading: 'Non-Visual Accessible Desk Directory (Rectorate Library Pilot)',
      listIntro: 'Complete screen-reader and keyboard alternative to the 3D floorplan and camera QR scan.',
      listFacilitiesHeading: 'Campus & Library Accessibility Facilities',
      colDesk: 'Desk',
      colStatus: 'Reported Status & Timer',
      colOutlet: 'Power Outlet',
      colWheelchair: 'Wheelchair Access',
      colVerification: 'Verification',
      colActions: 'Actions',
      colFacility: 'Facility',
      colBuilding: 'Building',
      colStepFree: 'Step-Free Status',
      colNotes: 'Notes',
      qrHeading: 'Mobile QR Check-In / Deep Link View',
      qrSubtitle: 'Direct desk link (/desk/RL-21 or /desk/RL-24) for scanning physical QR stickers or testing from desktop.',
      printHeading: 'Printable Bilingual Desk QR Labels (RL-21 – RL-24)',
      printSubtitle: 'Edit the Base URL to match your local LAN IP (e.g., http://192.168.1.10:8080) before printing for mobile QR scanning.',
      baseUrlLabel: 'QR Base URL',
      btnPrintLabels: 'Print Labels',
      auditFormHeading: 'On-Site Field Audit Update',
      auditFormDesc: 'Record physical verification from Rectorate Library and update desk or facility metadata in SQLite.',
      auditItemLabel: 'Desk or Facility',
      auditStatusLabel: 'Verification Status',
      auditHasOutlet: 'Power outlet present at desk (⚡)',
      auditOutletReach: 'Outlet Reachability',
      auditWheelchair: 'Wheelchair accessible knee clearance & route (♿)',
      auditFacAccessible: 'Facility is step-free & operational (♿)',
      auditVerifierLabel: 'Verified By (Team Member Name)',
      auditNotesLabel: 'Field Audit Notes',
      btnSubmitAudit: 'Save Audit Verification',
      logsHeading: 'Recent Activity & Audit Log',
      btnRefreshLogs: 'Refresh Log',
      colTime: 'Time',
      colEvent: 'Event',
      colTarget: 'Item',
      colDetails: 'Details',
      statusAvailable: '✓ Available',
      statusOccupied: '● Occupied',
      pendingAudit: '⏳ Pending On-Site Audit',
      verifiedOnSite: '✓ Verified On-Site',
      outletYes: '⚡ Outlet Available',
      outletNo: 'No Outlet',
      wheelchairYes: '♿ Wheelchair Accessible',
      wheelchairNo: 'Not Step-Free',
      stepFreeYes: '♿ Step-Free / Accessible',
      stepFreeNo: 'Barrier Reported',
      checkInBtn: 'Check In',
      deskModeExit: 'See all desks & map',
      extendBtn: 'Update Duration',
      checkOutBtn: 'Check Out (Finished)',
      vacantBtn: 'Report Vacant',
      highlight3dBtn: 'Highlight in 3D',
      openAuditBtn: 'Update in Field Audit',
      openQrBtn: 'Open QR View',
      durationLabel: 'Planned study duration (auto-expires):',
      remainingLabel: 'Auto-expires in',
      zoneLabel: 'Zone',
      outletDetailLabel: 'Power Outlet',
      verificationDetailLabel: 'Audit Status',
      verifiedByLabel: 'Verified by',
      voluntaryNotice: 'Voluntary check-in — not a reservation. Anyone may sit if physically vacant.',
      noMatchingDesks: 'No desks match the active filter.',
      campusNote: 'Selected Campus Building',
      switchToLibraryBtn: 'Open Rectorate Library 3D Pilot',
      footer1: 'GLB 300 Group 6 — StudySpot Inclusive Campus Pilot • Abdullah Gül University (AGÜ) Sümer Campus',
      footer2: 'Aligned with UN SDG 10.2 (Inclusive Access) • Voluntary QR Check-In Prototype (No sensors, no advance booking)',
      readyMsg: 'Live pilot state synced.',
      checkedInMsg: 'Checked in to {id} for {dur} minutes (voluntary report).',
      checkedOutMsg: 'Checked out from {id}; desk marked available.',
      reportedMsg: '{id} reported vacant. If the person who checked in does not confirm by {time}, the desk becomes available.',
      presenceConfirmedMsg: 'Thanks — {id} stays checked in to you.',
      statusReported: '⚠ Reported vacant',
      ownSessionBadge: 'Your session',
      confirmPresenceBtn: "I'm here",
      reportConfirmPrompt: 'Report {id} as physically empty?\n\nThe person who checked in gets {grace} minutes to confirm they are still here. The desk is released only if they do not.',
      reportPendingNote: 'Reported vacant — waiting until {time} for the person who checked in to confirm.',
      expiringSoonNote: 'Releases automatically in {min} min — no report needed.',
      ownerGoToQrNote: 'Your desk was reported vacant. Scan the QR on the desk and tap "I\'m here" by {time}.',
      ownerReportedBanner: 'Your desk {id} was reported vacant. Scan the QR code on the desk and tap "I\'m here" by {time}. Otherwise the desk is released and this device cannot check in for {cool} minutes.',
      endedByReportBanner: 'Your session at {id} ended because a vacant report was not answered. This device can check in again after {time}.',
      cooldownMsg: 'This device can check in again after {time} (an earlier vacant report was not answered).',
      oneDeskMsg: 'You are already checked in at {id}. Check out there first — one desk per device.',
      openDeskQrBtn: 'Open desk QR page',
      notifTitle: 'StudySpot: your desk was reported vacant',
      auditSavedMsg: 'Saved on-site audit update for {id}.',
      errorMsg: 'Action failed: {err}',
      teamHeading: 'Team tools',
      teamIntro: 'For the project team only. Clears test sessions on the live pilot.',
      teamKeyLabel: 'Team key',
      teamResetBtn: 'Free all occupied desks',
      teamResetConfirm: 'Free ALL occupied desks and clear device cooldowns? This ends every current session.',
      teamResetDone: 'Done: {n} desk(s) freed ({list}), {c} cooldown(s) cleared.',
      teamResetNone: 'Done: no desk was occupied; {c} cooldown(s) cleared.',
      teamKeyWrong: 'Wrong team key.',
      teamNotConfigured: 'Team reset is not set up on the server yet.',
      fullscreenBtn: 'Full screen',
      fullscreenExit: 'Exit full screen'
    },
    tr: {
      pageTitle: 'StudySpot — AGÜ Kapsayıcı Çalışma Alanı Müsaitlik Pilotu',
      skipLink: 'Ana içeriğe atla',
      siteTitle: 'StudySpot AGÜ',
      siteSubtitle: 'Kapsayıcı Çalışma Alanı Müsaitlik ve Erişilebilirlik Pilotu',
      highContrast: 'Yüksek Kontrast',
      largeText: 'Büyük Metin',
      disclaimer:
        "Bildirilen müsaitlik (gönüllü QR girişi, ön rezervasyon yok) • Priz bilgileri bilgilendirme amaçlıdır • 'Saha Doğrulaması Bekliyor' etiketli öğeler Rektörlük Kütüphanesi Masa M-03 Doğu Tarafı (21–24 No'lu Masalar; 24 No Engelliler İçin Ayrılmış Alan) fiziksel kontrolünü beklemektedir.",
      sumAvailable: 'Müsait Masa',
      sumOccupied: 'Dolu Masa',
      sumOutlets: 'Prizli Masa',
      sumWheelchair: 'Tekerlekli Sandalye Erişimi',
      sumVerified: 'Saha Doğrulaması',
      sumPilot: 'Pilot Kapsamı',
      tabMap: 'Canlı Pilot Haritası',
      tabList: 'Erişilebilir Metin Listesi',
      tabQr: 'QR Giriş / Bağlantı',
      tabPrint: 'Yazdırılabilir QR Etiketler',
      tabAudit: 'Saha Doğrulama & Kayıt',
      sceneLibrary: 'Rektörlük Kütüphanesi (Pilot)',
      sceneCampus: 'AGÜ Sümer Kampüsü',
      filterAll: 'Tümü (4)',
      filterAvailable: 'Sadece Müsait',
      filterOutlet: 'Prizli ⚡',
      filterWheelchair: 'Erişilebilir ♿',
      mapHeading: 'Etkileşimli 3B Pilot Kat Planı',
      resetView: 'Görünümü Sıfırla',
      legendFree: 'Müsait (Bildirilen)',
      legendBusy: 'Dolu',
      legendOutlet: 'Elektrik Prizi',
      legendWheelchair: 'Tekerlekli Sandalye Erişimi',
      legendPending: 'Saha Doğrulaması Bekliyor',
      canvasHint: 'Tekerlek / iki parmak: gösterdiğin yere yakınlaş · Sürükle: döndür · Sağ tık, Shift+sürükle veya iki parmak: kaydır · Klavye: oklar döndürür, Shift+oklar kaydırır, + / − yakınlaştırır, 0 sıfırlar, F tam ekran.',
      quickDesksHeading: 'Pilot Masalar (Hızlı Seçim)',
      selectPrompt: 'Detayları görmek ve giriş/çıkış bildirmek için 3B haritadan veya hızlı seçimden bir masa ya da erişim noktası seçin.',
      directionsHeading: 'Yol Tarifi',
      wcDirections: [
        'Kütüphaneden batı taraftaki Çalışma Alanı Girişi (ENT-1) ile çıkın.',
        'Dış koridor boyunca dümdüz güneye yürüyün.',
        'Danışmayı geçince sola (doğuya), dış yola dönün.',
        'Yolun sonuna kadar ilerleyin: WC-1, dış asansörün hemen yanında (kuzey tarafında).'
      ],
      pthDirections: [
        'Dış koridordan gelerek kütüphaneye batı taraftaki Çalışma Alanı Girişi (ENT-1) ile girin.',
        'Sağa (doğuya) dönün ve güneydeki Sirkülasyon Alanı boyunca mavi basamaksız rotayı izleyin.',
        'PTH-1 işaretini geçip M-03 masasının yanındaki doğu koridoruna kadar devam edin.',
        'Doğu koridoruna sola (kuzeye) dönün: 24 numaralı koltuk (RL-24, engelli erişim alanı) M-03\'ün doğu tarafındaki ilk koltuktur.'
      ],
      tableSeatsLabel: 'Koltuklar',
      tableStripsLabel: 'Priz grupları',
      tablePilotBadge: 'Pilot masa',
      tableContextBadge: 'Pilot dışı',
      tablePilotNote: 'Doğu taraftaki 21–24 numaralı koltuklar StudySpot pilotuna dahildir. Giriş/çıkış için bir koltuk seçin.',
      tableContextNote: 'Bu masa StudySpot pilotuna dahil değildir; koltuklarında henüz giriş/çıkış yapılamaz.',
      listDesksHeading: 'Görsel Olmayan Erişilebilir Masa Listesi (Rektörlük Kütüphanesi Pilotu)',
      listIntro: '3B harita ve kamera QR okutma yerine tam ekran okuyucu ve klavye alternatifi.',
      listFacilitiesHeading: 'Kampüs ve Kütüphane Erişilebilirlik Olanakları',
      colDesk: 'Masa',
      colStatus: 'Bildirilen Durum & Sayaç',
      colOutlet: 'Priz Durumu',
      colWheelchair: 'Tekerlekli Sandalye',
      colVerification: 'Doğrulama',
      colActions: 'İşlemler',
      colFacility: 'Olanak',
      colBuilding: 'Bina',
      colStepFree: 'Basamaksız Erişim',
      colNotes: 'Notlar',
      qrHeading: 'Mobil QR Giriş / Doğrudan Masa Bağlantısı',
      qrSubtitle: 'Fiziksel QR etiketleri için doğrudan masa bağlantısı (/desk/RL-21 veya /desk/RL-24) ya da masaüstü test görünümü.',
      printHeading: 'Yazdırılabilir Çift Dilli Masa QR Etiketleri (RL-21 – RL-24)',
      printSubtitle: 'Telefonla okutmadan önce Taban URL alanını yerel ağ IP adresinize göre düzenleyin (örn. http://192.168.1.10:8080).',
      baseUrlLabel: 'QR Taban URL',
      btnPrintLabels: 'Etiketleri Yazdır',
      auditFormHeading: 'Saha Doğrulama Güncellemesi',
      auditFormDesc: 'Rektörlük Kütüphanesindeki fiziksel incelemeleri kaydedin ve SQLite veritabanını güncelleyin.',
      auditItemLabel: 'Masa veya Olanak',
      auditStatusLabel: 'Doğrulama Durumu',
      auditHasOutlet: 'Masada elektrik prizi mevcut (⚡)',
      auditOutletReach: 'Priz Erişilebilirliği',
      auditWheelchair: 'Tekerlekli sandalye diz mesafesi & basamaksız rota uygun (♿)',
      auditFacAccessible: 'Olanak basamaksız ve çalışır durumda (♿)',
      auditVerifierLabel: 'Doğrulayan Kişi (Ekip Üyesi)',
      auditNotesLabel: 'Saha İnceleme Notları',
      btnSubmitAudit: 'Doğrulamayı Kaydet',
      logsHeading: 'Son Etkinlik & Denetim Kaydı',
      btnRefreshLogs: 'Kaydı Yenile',
      colTime: 'Zaman',
      colEvent: 'Olay',
      colTarget: 'Öğe',
      colDetails: 'Detaylar',
      statusAvailable: '✓ Müsait',
      statusOccupied: '● Dolu',
      pendingAudit: '⏳ Saha Doğrulaması Bekliyor',
      verifiedOnSite: '✓ Sahada Doğrulandı',
      outletYes: '⚡ Priz Mevcut',
      outletNo: 'Priz Yok',
      wheelchairYes: '♿ Tekerlekli Sandalyeye Uygun',
      wheelchairNo: 'Basamaksız Değil',
      stepFreeYes: '♿ Basamaksız / Erişilebilir',
      stepFreeNo: 'Erişim Engeli Bildirildi',
      checkInBtn: 'Giriş Yap (Meşgul)',
      deskModeExit: 'Tüm masaları ve haritayı gör',
      extendBtn: 'Süreyi Güncelle',
      checkOutBtn: 'Çıkış Yap (Boşaldı)',
      vacantBtn: 'Boş Bildir',
      highlight3dBtn: '3B Haritada Göster',
      openAuditBtn: 'Saha Formunda Aç',
      openQrBtn: 'QR Görünümünü Aç',
      durationLabel: 'Planlanan çalışma süresi (otomatik sona erer):',
      remainingLabel: 'Kalan otomatik süre',
      zoneLabel: 'Bölge',
      outletDetailLabel: 'Elektrik Prizi',
      verificationDetailLabel: 'Doğrulama Durumu',
      verifiedByLabel: 'Doğrulayan',
      voluntaryNotice: 'Gönüllü QR bildirimidir — ön rezervasyon değildir, oturmak için zorunlu değildir.',
      noMatchingDesks: 'Seçili filtreye uygun masa bulunamadı.',
      campusNote: 'Seçili Kampüs Binası',
      switchToLibraryBtn: 'Rektörlük Kütüphanesi 3B Pilotunu Aç',
      footer1: 'GLB 300 Grup 6 — StudySpot Kapsayıcı Kampüs Pilotu • Abdullah Gül Üniversitesi (AGÜ) Sümer Kampüsü',
      footer2: 'BM SKA 10.2 (Kapsayıcı Erişim) ile uyumlu • Gönüllü QR Giriş Prototipi (Sensör ve ön rezervasyon içermez)',
      readyMsg: 'Canlı pilot verileri güncellendi.',
      checkedInMsg: '{id} masası {dur} dakika için meşgul olarak bildirildi.',
      checkedOutMsg: '{id} masasından çıkış yapıldı; masa müsait olarak işaretlendi.',
      reportedMsg: '{id} boş olarak bildirildi. Check-in yapan kişi {time} saatine kadar onay vermezse masa müsait olur.',
      presenceConfirmedMsg: 'Teşekkürler — {id} sende kalmaya devam ediyor.',
      statusReported: '⚠ Boş bildirildi',
      ownSessionBadge: 'Senin oturumun',
      confirmPresenceBtn: 'Buradayım',
      reportConfirmPrompt: '{id} masasını fiziksel olarak boş diye bildirmek istiyor musun?\n\nCheck-in yapan kişinin hâlâ orada olduğunu onaylaması için {grace} dakikası var. Masa ancak onay gelmezse boşaltılır.',
      reportPendingNote: 'Boş bildirildi — check-in yapan kişinin onayı {time} saatine kadar bekleniyor.',
      expiringSoonNote: '{min} dk içinde kendiliğinden boşalacak — bildirime gerek yok.',
      ownerGoToQrNote: 'Masan boş bildirildi. {time} saatine kadar masadaki QR kodu okut ve "Buradayım"a bas.',
      ownerReportedBanner: '{id} masan boş bildirildi. {time} saatine kadar masadaki QR kodu okutup "Buradayım"a bas. Aksi halde masa boşaltılır ve bu cihaz {cool} dakika check-in yapamaz.',
      endedByReportBanner: '{id} oturumun, boş bildirimi yanıtlanmadığı için sonlandırıldı. Bu cihaz {time} saatinden sonra tekrar check-in yapabilir.',
      cooldownMsg: 'Bu cihaz {time} saatinden sonra tekrar check-in yapabilir (önceki bir boş bildirimi yanıtlanmadı).',
      oneDeskMsg: 'Zaten {id} masasında check-in yapmışsın. Önce oradan check-out yap — bir cihaz, bir masa.',
      openDeskQrBtn: 'Masanın QR sayfasını aç',
      notifTitle: 'StudySpot: masan boş bildirildi',
      auditSavedMsg: '{id} için saha doğrulama kaydı güncellendi.',
      errorMsg: 'İşlem başarısız: {err}',
      teamHeading: 'Ekip araçları',
      teamIntro: 'Sadece proje ekibi için. Canlı pilottaki test oturumlarını temizler.',
      teamKeyLabel: 'Ekip anahtarı',
      teamResetBtn: 'Dolu masaların hepsini boşalt',
      teamResetConfirm: 'TÜM dolu masalar boşaltılsın ve cihaz bekleme süreleri silinsin mi? Bu, mevcut bütün oturumları bitirir.',
      teamResetDone: 'Tamam: {n} masa boşaltıldı ({list}), {c} bekleme süresi silindi.',
      teamResetNone: 'Tamam: dolu masa yoktu; {c} bekleme süresi silindi.',
      teamKeyWrong: 'Ekip anahtarı yanlış.',
      teamNotConfigured: 'Ekip sıfırlaması sunucuda henüz ayarlanmamış.',
      fullscreenBtn: 'Tam ekran',
      fullscreenExit: 'Tam ekrandan çık'
    }
  };

  // 30 min to 3 h in 15-minute steps (must match ALLOWED_DURATIONS in db.py)
  var DURATIONS = [30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180];

  var state = {
    lang: 'en',
    highContrast: false,
    largeText: false,
    activeTab: 'map',
    scene: 'library',
    filter: 'all',
    selectedItem: null, // { itemType: 'desk'|'facility'|'building', id: ... }
    qrDeskId: 'RL-21',
    selectedDuration: 60,
    desks: [],
    facilities: [],
    pilot: null,
    summary: null,
    logs: [],
    expiresClientMsById: {},
    baseUrl: window.location.origin,
    reportPolicy: { grace_minutes: 30, device_cooldown_minutes: 60 },
    session: null, // { token, desk_id } kept in localStorage on this device only
    mySession: null // server view of this device's session: active|reported|ended|ended_by_report
  };

  // ---- This device's session token (random, no personal data) ----
  var SESSION_KEY = 'studyspot.session.v1';

  function loadSession() {
    try {
      var raw = window.localStorage.getItem(SESSION_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed.token === 'string' ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(session) {
    state.session = session;
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch (e) {
      /* storage unavailable: session lives in memory for this page only */
    }
  }

  function sessionToken() {
    return state.session ? state.session.token : null;
  }

  function isMyDesk(desk) {
    var ms = state.mySession;
    return !!(
      desk &&
      ms &&
      (ms.state === 'active' || ms.state === 'reported') &&
      ms.desk_id === desk.id
    );
  }

  function formatClock(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString(state.lang === 'tr' ? 'tr-TR' : 'en-GB', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return iso;
    }
  }

  function postJson(url, payload) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {})
    }).then(function (res) {
      return res.json().then(function (body) {
        if (!res.ok) {
          var err = new Error(body.error || 'HTTP ' + res.status);
          err.status = res.status;
          err.body = body;
          throw err;
        }
        return body;
      });
    });
  }

  function notifyDevice(title, body) {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body: body, tag: 'studyspot-report' });
      }
    } catch (e) {
      /* notifications are optional */
    }
  }

  function askNotificationPermission() {
    try {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
    } catch (e) {
      /* ignore */
    }
  }

  function refreshMySession() {
    var token = sessionToken();
    if (!token) {
      state.mySession = null;
      return Promise.resolve();
    }
    var prev = state.mySession ? state.mySession.state : null;
    return postJson('/api/session/status', { session_token: token })
      .then(function (body) {
        state.mySession = body.session || null;
        if (state.mySession && state.mySession.state === 'reported' && prev !== 'reported') {
          notifyDevice(
            t('notifTitle'),
            t('ownerReportedBanner', {
              id: state.mySession.desk_id,
              time: formatClock(state.mySession.report_deadline),
              cool: state.reportPolicy.device_cooldown_minutes
            })
          );
        }
      })
      .catch(function () {
        /* keep the last known session view */
      });
  }

  function renderSessionNotice() {
    var el = document.getElementById('session-notice');
    if (!el) return;
    var ms = state.mySession;
    var html = '';
    if (ms && ms.state === 'reported') {
      html =
        '<p>' +
        escapeHtml(
          t('ownerReportedBanner', {
            id: ms.desk_id,
            time: formatClock(ms.report_deadline),
            cool: state.reportPolicy.device_cooldown_minutes
          })
        ) +
        '</p>' +
        '<a class="btn-primary btn-sm" href="/desk/' +
        escapeHtml(ms.desk_id) +
        '" data-qr-link="' +
        escapeHtml(ms.desk_id) +
        '">' +
        escapeHtml(t('openDeskQrBtn')) +
        '</a>';
    } else if (ms && ms.state === 'ended_by_report') {
      html =
        '<p>' +
        escapeHtml(
          t('endedByReportBanner', { id: ms.desk_id, time: formatClock(ms.cooldown_until) })
        ) +
        '</p>';
    }
    el.innerHTML = html;
    el.hidden = !html;
  }

  function reportNoteHtml(text) {
    return '<p class="report-note" role="note">' + escapeHtml(text) + '</p>';
  }

  // Buttons for an occupied desk, depending on who is looking.
  // ctx: 'panel' (desk detail), 'list' (accessible text list), 'qr' (desk QR page).
  // "I'm here" is offered only on the desk's QR page, as the closest sensor-free
  // signal that the occupant is physically back at the desk.
  function occupiedActionsHtml(desk, ctx) {
    var sm = ctx === 'list' ? ' btn-sm' : '';
    var id = escapeHtml(desk.id);
    var checkoutBtn =
      '<button type="button" class="btn-success' + sm + '" data-action-checkout="' + id + '">' +
      escapeHtml(t('checkOutBtn')) +
      '</button>';

    if (isMyDesk(desk)) {
      if (desk.report_pending) {
        if (ctx === 'qr') {
          return (
            '<button type="button" class="btn-primary' + sm + '" data-action-confirm="' + id + '">' +
            escapeHtml(t('confirmPresenceBtn')) +
            '</button>' +
            checkoutBtn
          );
        }
        return (
          reportNoteHtml(t('ownerGoToQrNote', { time: formatClock(desk.report_deadline) })) +
          '<button type="button" class="btn-secondary' + sm + '" data-open-qr="' + id + '">' +
          escapeHtml(t('openDeskQrBtn')) +
          '</button>' +
          checkoutBtn
        );
      }
      return (
        checkoutBtn +
        (ctx === 'list'
          ? ''
          : '<button type="button" class="btn-secondary" data-action-checkin="' + id + '">' +
            escapeHtml(t('extendBtn')) +
            '</button>')
      );
    }

    if (desk.report_pending) {
      return reportNoteHtml(t('reportPendingNote', { time: formatClock(desk.report_deadline) }));
    }
    var rem = getRemainingSeconds(desk);
    if (rem <= state.reportPolicy.grace_minutes * 60) {
      return reportNoteHtml(t('expiringSoonNote', { min: Math.max(1, Math.ceil(rem / 60)) }));
    }
    return (
      '<button type="button" class="btn-danger' + sm + '" data-action-report="' + id + '">' +
      escapeHtml(t('vacantBtn')) +
      '</button>'
    );
  }

  var tabsOrder = ['map', 'list', 'qr', 'print', 'audit'];

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.en;
    var text = dict[key] !== undefined ? dict[key] : I18N.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.replace('{' + k + '}', String(vars[k]));
      });
    }
    return text;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDurationLabel(mins) {
    var tr = state.lang === 'tr';
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    var hUnit = tr ? ' sa' : 'h';
    var mUnit = tr ? ' dk' : 'm';
    if (h === 0) return m + mUnit;
    if (m === 0) return h + hUnit;
    return h + hUnit + ' ' + m + mUnit;
  }

  function formatSeconds(totalSec) {
    var s = Math.max(0, Math.floor(totalSec));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    function pad(n) {
      return n < 10 ? '0' + n : String(n);
    }
    if (h > 0) {
      return h + ':' + pad(m) + ':' + pad(sec);
    }
    return pad(m) + ':' + pad(sec);
  }

  function setBanner(msg, kind) {
    var el = document.getElementById('live-status-banner');
    if (!el) return;
    el.className = 'live-banner';
    if (kind === 'error') el.classList.add('is-error');
    if (kind === 'success') el.classList.add('is-success');
    el.textContent = msg;
  }

  function parseDeepLinkFromLocation() {
    var pathMatch = window.location.pathname.match(/^\/desk\/([A-Za-z0-9_-]+)\/?$/);
    if (pathMatch && pathMatch[1]) {
      return pathMatch[1].toUpperCase();
    }
    var params = new URLSearchParams(window.location.search);
    var qDesk = params.get('desk');
    if (qDesk) {
      return qDesk.toUpperCase();
    }
    return null;
  }

  function getDeskById(id) {
    for (var i = 0; i < state.desks.length; i++) {
      if (state.desks[i].id === id) return state.desks[i];
    }
    return null;
  }

  function getFacilityById(id) {
    for (var i = 0; i < state.facilities.length; i++) {
      if (state.facilities[i].id === id) return state.facilities[i];
    }
    return null;
  }

  function getFilteredDesks() {
    return state.desks.filter(function (d) {
      if (state.filter === 'available') return d.status === 'available';
      if (state.filter === 'outlet') return !!d.has_outlet;
      if (state.filter === 'wheelchair') return !!d.wheelchair_accessible;
      return true;
    });
  }

  function getRemainingSeconds(desk) {
    if (!desk || desk.status !== 'occupied') return 0;
    var expMs = state.expiresClientMsById[desk.id];
    if (typeof expMs === 'number') {
      return Math.max(0, Math.ceil((expMs - Date.now()) / 1000));
    }
    return Math.max(0, Number(desk.remaining_seconds || 0));
  }

  function verificationBadgeHtml(item) {
    if (item.verification_status === 'verified') {
      return '<span class="badge badge-verified">' + escapeHtml(t('verifiedOnSite')) + '</span>';
    }
    return '<span class="badge badge-pending">' + escapeHtml(t('pendingAudit')) + '</span>';
  }

  function deskStatusBadgeHtml(desk) {
    if (desk.status === 'occupied') {
      var mine = isMyDesk(desk)
        ? ' <span class="badge badge-verified">' + escapeHtml(t('ownSessionBadge')) + '</span>'
        : '';
      if (desk.report_pending) {
        return '<span class="badge badge-pending">' + escapeHtml(t('statusReported')) + '</span>' + mine;
      }
      return '<span class="badge badge-busy">' + escapeHtml(t('statusOccupied')) + '</span>' + mine;
    }
    return '<span class="badge badge-free">' + escapeHtml(t('statusAvailable')) + '</span>';
  }

  function applyI18nStatic() {
    document.documentElement.lang = state.lang;
    document.title = t('pageTitle');
    var mapIds = {
      'skip-link': 'skipLink',
      'site-title': 'siteTitle',
      'site-subtitle': 'siteSubtitle',
      'disclaimer-text': 'disclaimer',
      'footer-line-1': 'footer1',
      'footer-line-2': 'footer2'
    };
    Object.keys(mapIds).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = t(mapIds[id]);
    });

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (key) nodes[i].textContent = t(key);
    }

    var langBtn = document.getElementById('btn-lang-toggle');
    var langLbl = document.getElementById('lang-label');
    if (langLbl) {
      langLbl.textContent = state.lang === 'en' ? 'TR / EN' : 'EN / TR';
    }
    if (langBtn) {
      langBtn.setAttribute(
        'aria-label',
        state.lang === 'en' ? 'Switch language to Turkish' : 'Dili İngilizceye çevir'
      );
    }
  }

  function renderSummary() {
    if (!state.summary) return;
    var s = state.summary;
    var availEl = document.getElementById('sum-available');
    var occEl = document.getElementById('sum-occupied');
    var outEl = document.getElementById('sum-outlets');
    var wcEl = document.getElementById('sum-wheelchair');
    var verEl = document.getElementById('sum-verified');
    var pilotEl = document.getElementById('sum-pilot-status');

    if (availEl) availEl.textContent = s.available_desks + ' / ' + s.total_desks;
    if (occEl) occEl.textContent = String(s.occupied_desks);
    if (outEl) outEl.textContent = s.outlet_desks + ' / ' + s.total_desks;
    if (wcEl) wcEl.textContent = s.accessible_desks + ' / ' + s.total_desks;
    if (verEl) verEl.textContent = s.verified_items + ' / ' + s.total_auditable_items;
    if (pilotEl && state.pilot) {
      pilotEl.textContent = state.pilot.name + ' • ' + state.pilot.permission_status;
    }
  }

  function renderFilterButtons() {
    var btns = document.querySelectorAll('.filter-btn');
    for (var i = 0; i < btns.length; i++) {
      var f = btns[i].getAttribute('data-filter');
      var active = f === state.filter;
      btns[i].classList.toggle('active', active);
      btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function renderSceneButtons() {
    var libBtn = document.getElementById('btn-scene-library');
    var camBtn = document.getElementById('btn-scene-campus');
    if (libBtn) {
      libBtn.classList.toggle('active', state.scene === 'library');
      libBtn.setAttribute('aria-pressed', state.scene === 'library' ? 'true' : 'false');
    }
    if (camBtn) {
      camBtn.classList.toggle('active', state.scene === 'campus');
      camBtn.setAttribute('aria-pressed', state.scene === 'campus' ? 'true' : 'false');
    }
  }

  function renderQuickDesks() {
    var container = document.getElementById('quick-desk-buttons');
    if (!container) return;
    var filtered = getFilteredDesks();
    if (filtered.length === 0) {
      container.innerHTML = '<p class="muted-text">' + escapeHtml(t('noMatchingDesks')) + '</p>';
      return;
    }

    var selectedId = state.selectedItem ? state.selectedItem.id : null;
    container.innerHTML = filtered
      .map(function (d) {
        var isSel = selectedId === d.id;
        var rem = getRemainingSeconds(d);
        var statusLine =
          d.status === 'occupied'
            ? escapeHtml(t('statusOccupied')) +
              ' (<span data-countdown-desk="' +
              escapeHtml(d.id) +
              '">' +
              escapeHtml(formatSeconds(rem)) +
              '</span>)'
            : escapeHtml(t('statusAvailable'));
        var icons = (d.has_outlet ? ' ⚡' : '') + (d.wheelchair_accessible ? ' ♿' : '');
        return (
          '<button type="button" class="quick-desk-btn' +
          (isSel ? ' is-selected' : '') +
          '" data-select-desk="' +
          escapeHtml(d.id) +
          '">' +
          '<span class="quick-desk-top"><span>' +
          escapeHtml(d.id) +
          '</span><span>' +
          escapeHtml(icons) +
          '</span></span>' +
          '<span class="quick-desk-meta">' +
          statusLine +
          '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function renderSelectionPanel() {
    var panel = document.getElementById('selection-panel');
    if (!panel) return;

    var sel = state.selectedItem;
    if (!sel && state.desks.length > 0) {
      sel = { itemType: 'desk', id: state.desks[0].id };
      state.selectedItem = sel;
    }

    if (!sel) {
      panel.innerHTML = '<p class="empty-note">' + escapeHtml(t('selectPrompt')) + '</p>';
      return;
    }

    if (sel.itemType === 'campus_building' || sel.itemType === 'building') {
      panel.innerHTML =
        '<div class="detail-header">' +
        '<h3 class="detail-title">' +
        escapeHtml(sel.name || sel.id) +
        '</h3>' +
        '<span class="badge badge-neutral">' +
        escapeHtml(sel.role || t('campusNote')) +
        '</span>' +
        '</div>' +
        '<p class="muted-text">' +
        escapeHtml(sel.description || sel.notes || sel.status || '') +
        '</p>' +
        '<button type="button" class="btn-primary" id="btn-building-to-lib">' +
        escapeHtml(t('switchToLibraryBtn')) +
        '</button>';
      var toLib = document.getElementById('btn-building-to-lib');
      if (toLib) {
        toLib.addEventListener('click', function () {
          setScene('library');
        });
      }
      return;
    }

    if (sel.itemType === 'table') {
      var strips = Array.isArray(sel.strips) ? sel.strips.join(', ') : '—';
      var seatButtons = sel.isPilotTable
        ? '<div class="action-row">' +
          state.desks
            .map(function (d) {
              return (
                '<button type="button" class="btn-secondary" data-select-desk="' +
                escapeHtml(d.id) +
                '">' +
                escapeHtml(d.id) +
                '</button>'
              );
            })
            .join('') +
          '</div>'
        : '';
      panel.innerHTML =
        '<div class="detail-header">' +
        '<h3 class="detail-title">' +
        escapeHtml(sel.name || sel.id) +
        '</h3>' +
        '<span class="badge ' +
        (sel.isPilotTable ? 'badge-free' : 'badge-neutral') +
        '">' +
        escapeHtml(sel.isPilotTable ? t('tablePilotBadge') : t('tableContextBadge')) +
        '</span>' +
        '</div>' +
        '<ul class="detail-facts">' +
        '<li><strong>' +
        escapeHtml(t('tableSeatsLabel')) +
        ':</strong> ' +
        escapeHtml(sel.seats || '—') +
        '</li>' +
        '<li><strong>' +
        escapeHtml(t('tableStripsLabel')) +
        ':</strong> ' +
        escapeHtml(strips) +
        '</li>' +
        '</ul>' +
        '<p class="muted-text">' +
        escapeHtml(sel.isPilotTable ? t('tablePilotNote') : t('tableContextNote')) +
        '</p>' +
        seatButtons;
      return;
    }

    if (sel.itemType === 'facility') {
      var fac = getFacilityById(sel.id) || sel;
      // WC-1 and PTH-1: directions only, no on-site field audit
      var facIdStr = String(fac.id || '');
      var directionsKey =
        fac.type === 'restroom' || facIdStr.indexOf('FAC-WC') === 0
          ? 'wcDirections'
          : fac.type === 'pathway' || facIdStr.indexOf('FAC-PTH') === 0
            ? 'pthDirections'
            : null;
      if (directionsKey) {
        var steps = t(directionsKey);
        if (!Array.isArray(steps)) steps = I18N.en[directionsKey];
        panel.innerHTML =
          '<div class="detail-header">' +
          '<h3 class="detail-title">' +
          escapeHtml(fac.name) +
          '</h3>' +
          '<span class="badge ' +
          (fac.accessible ? 'badge-free' : 'badge-busy') +
          '">' +
          escapeHtml(fac.accessible ? t('stepFreeYes') : t('stepFreeNo')) +
          '</span>' +
          '</div>' +
          '<h4 class="detail-subheading">' +
          escapeHtml(t('directionsHeading')) +
          '</h4>' +
          '<ol class="directions-list">' +
          steps
            .map(function (step) {
              return '<li>' + escapeHtml(step) + '</li>';
            })
            .join('') +
          '</ol>';
        return;
      }
      panel.innerHTML =
        '<div class="detail-header">' +
        '<h3 class="detail-title">' +
        escapeHtml(fac.name) +
        '</h3>' +
        verificationBadgeHtml(fac) +
        '</div>' +
        '<div class="detail-badges">' +
        '<span class="badge ' +
        (fac.accessible ? 'badge-free' : 'badge-busy') +
        '">' +
        escapeHtml(fac.accessible ? t('stepFreeYes') : t('stepFreeNo')) +
        '</span>' +
        '<span class="badge badge-neutral">' +
        escapeHtml(fac.id) +
        '</span>' +
        '</div>' +
        '<ul class="detail-facts">' +
        '<li><strong>' +
        escapeHtml(t('colBuilding')) +
        ':</strong> ' +
        escapeHtml(fac.building) +
        '</li>' +
        '<li><strong>' +
        escapeHtml(t('colNotes')) +
        ':</strong> ' +
        escapeHtml(fac.notes || '—') +
        '</li>' +
        '<li><strong>' +
        escapeHtml(t('verifiedByLabel')) +
        ':</strong> ' +
        escapeHtml(fac.verified_by || '—') +
        '</li>' +
        '</ul>' +
        '<div class="action-row">' +
        '<button type="button" class="btn-secondary" data-open-audit="' +
        escapeHtml(fac.id) +
        '">' +
        escapeHtml(t('openAuditBtn')) +
        '</button>' +
        '</div>';
      return;
    }

    // Desk
    var desk = getDeskById(sel.id) || state.desks[0];
    if (!desk) {
      panel.innerHTML = '<p class="empty-note">' + escapeHtml(t('selectPrompt')) + '</p>';
      return;
    }

    var rem = getRemainingSeconds(desk);
    var countdownHtml =
      desk.status === 'occupied'
        ? '<div class="countdown-box">' +
          '<span>' +
          escapeHtml(t('remainingLabel')) +
          '</span>' +
          '<span class="countdown-clock" data-countdown-desk="' +
          escapeHtml(desk.id) +
          '">' +
          escapeHtml(formatSeconds(rem)) +
          '</span>' +
          '</div>'
        : '';

    var durButtons = DURATIONS.map(function (m) {
      var pressed = state.selectedDuration === m ? 'true' : 'false';
      return (
        '<button type="button" class="dur-btn" data-dur="' +
        m +
        '" aria-pressed="' +
        pressed +
        '">' +
        escapeHtml(formatDurationLabel(m)) +
        '</button>'
      );
    }).join('');

    var actionsHtml = '';
    if (desk.status === 'available') {
      actionsHtml =
        '<button type="button" class="btn-primary" data-action-checkin="' +
        escapeHtml(desk.id) +
        '">' +
        escapeHtml(t('checkInBtn')) +
        '</button>';
    } else {
      actionsHtml = occupiedActionsHtml(desk, 'panel');
    }

    panel.innerHTML =
      '<div class="detail-header">' +
      '<h3 class="detail-title">' +
      escapeHtml(desk.id) +
      ' — ' +
      escapeHtml(desk.label) +
      '</h3>' +
      deskStatusBadgeHtml(desk) +
      '</div>' +
      '<div class="detail-badges">' +
      '<span class="badge ' +
      (desk.has_outlet ? 'badge-neutral' : 'badge-busy') +
      '">' +
      escapeHtml(desk.has_outlet ? t('outletYes') : t('outletNo')) +
      '</span>' +
      '<span class="badge ' +
      (desk.wheelchair_accessible ? 'badge-free' : 'badge-neutral') +
      '">' +
      escapeHtml(desk.wheelchair_accessible ? t('wheelchairYes') : t('wheelchairNo')) +
      '</span>' +
      verificationBadgeHtml(desk) +
      '</div>' +
      countdownHtml +
      '<ul class="detail-facts">' +
      '<li><strong>' +
      escapeHtml(t('zoneLabel')) +
      ':</strong> ' +
      escapeHtml(desk.zone) +
      '</li>' +
      '<li><strong>' +
      escapeHtml(t('outletDetailLabel')) +
      ':</strong> ' +
      escapeHtml(desk.outlet_reachability) +
      (desk.outlet_note ? ' — ' + escapeHtml(desk.outlet_note) : '') +
      '</li>' +
      '<li><strong>' +
      escapeHtml(t('verifiedByLabel')) +
      ':</strong> ' +
      escapeHtml(desk.verified_by || '—') +
      '</li>' +
      '</ul>' +
      '<div class="action-box">' +
      '<p class="muted-text" style="margin:0">' +
      escapeHtml(t('durationLabel')) +
      '</p>' +
      '<div class="duration-group" role="group" aria-label="Check-in duration">' +
      durButtons +
      '</div>' +
      '<div class="action-row">' +
      actionsHtml +
      '</div>' +
      '<div class="action-row">' +
      '<button type="button" class="btn-secondary btn-sm" data-open-qr="' +
      escapeHtml(desk.id) +
      '">' +
      escapeHtml(t('openQrBtn')) +
      '</button>' +
      '<button type="button" class="btn-secondary btn-sm" data-open-audit="' +
      escapeHtml(desk.id) +
      '">' +
      escapeHtml(t('openAuditBtn')) +
      '</button>' +
      '</div>' +
      '<p class="muted-text" style="margin:0">' +
      escapeHtml(t('voluntaryNotice')) +
      '</p>' +
      '</div>';
  }

  function renderAccessibleTables() {
    var deskBody = document.getElementById('accessible-desks-tbody');
    if (deskBody) {
      var filtered = getFilteredDesks();
      if (filtered.length === 0) {
        deskBody.innerHTML =
          '<tr><td colspan="6">' + escapeHtml(t('noMatchingDesks')) + '</td></tr>';
      } else {
        deskBody.innerHTML = filtered
          .map(function (d) {
            var rem = getRemainingSeconds(d);
            var statusCell =
              deskStatusBadgeHtml(d) +
              (d.status === 'occupied'
                ? ' <div style="margin-top:0.35rem;font-weight:700">⏱ <span data-countdown-desk="' +
                  escapeHtml(d.id) +
                  '">' +
                  escapeHtml(formatSeconds(rem)) +
                  '</span></div>'
                : '');

            var durSelect =
              '<select class="inline-select" aria-label="Duration for ' +
              escapeHtml(d.id) +
              '" data-inline-dur="' +
              escapeHtml(d.id) +
              '">' +
              DURATIONS.map(function (m) {
                return (
                  '<option value="' +
                  m +
                  '"' +
                  (m === 60 ? ' selected' : '') +
                  '>' +
                  escapeHtml(formatDurationLabel(m)) +
                  '</option>'
                );
              }).join('') +
              '</select>';

            var actions =
              d.status === 'available'
                ? durSelect +
                  '<button type="button" class="btn-primary btn-sm" data-inline-checkin="' +
                  escapeHtml(d.id) +
                  '">' +
                  escapeHtml(t('checkInBtn')) +
                  '</button>'
                : occupiedActionsHtml(d, 'list');

            return (
              '<tr>' +
              '<td><strong>' +
              escapeHtml(d.id) +
              '</strong><br>' +
              escapeHtml(d.label) +
              '<br><span class="muted-text">' +
              escapeHtml(d.zone) +
              '</span></td>' +
              '<td>' +
              statusCell +
              '</td>' +
              '<td>' +
              escapeHtml(d.has_outlet ? t('outletYes') : t('outletNo')) +
              ' (' +
              escapeHtml(d.outlet_reachability) +
              ')' +
              (d.outlet_note ? '<br><span class="muted-text">' + escapeHtml(d.outlet_note) + '</span>' : '') +
              '</td>' +
              '<td>' +
              escapeHtml(d.wheelchair_accessible ? t('wheelchairYes') : t('wheelchairNo')) +
              '</td>' +
              '<td>' +
              verificationBadgeHtml(d) +
              '</td>' +
              '<td><div class="inline-actions">' +
              actions +
              '<button type="button" class="btn-secondary btn-sm" data-highlight-3d="' +
              escapeHtml(d.id) +
              '">' +
              escapeHtml(t('highlight3dBtn')) +
              '</button>' +
              '</div></td>' +
              '</tr>'
            );
          })
          .join('');
      }
    }

    var facBody = document.getElementById('accessible-facilities-tbody');
    if (facBody) {
      facBody.innerHTML = state.facilities
        .map(function (f) {
          return (
            '<tr>' +
            '<td><strong>' +
            escapeHtml(f.id) +
            '</strong><br>' +
            escapeHtml(f.name) +
            '</td>' +
            '<td>' +
            escapeHtml(f.building) +
            '</td>' +
            '<td><span class="badge ' +
            (f.accessible ? 'badge-free' : 'badge-busy') +
            '">' +
            escapeHtml(f.accessible ? t('stepFreeYes') : t('stepFreeNo')) +
            '</span></td>' +
            '<td>' +
            verificationBadgeHtml(f) +
            '</td>' +
            '<td>' +
            escapeHtml(f.notes || '—') +
            '</td>' +
            '<td><button type="button" class="btn-secondary btn-sm" data-highlight-3d="' +
            escapeHtml(f.id) +
            '">' +
            escapeHtml(t('highlight3dBtn')) +
            '</button></td>' +
            '</tr>'
          );
        })
        .join('');
    }
  }

  function renderQrDeepLinkTab() {
    var pillsEl = document.getElementById('qr-desk-pills');
    if (pillsEl) {
      pillsEl.innerHTML = state.desks
        .map(function (d) {
          var active = d.id === state.qrDeskId;
          return (
            '<a href="/desk/' +
            escapeHtml(d.id) +
            '" class="seg-btn btn-sm' +
            (active ? ' active' : '') +
            '" data-qr-link="' +
            escapeHtml(d.id) +
            '" aria-current="' +
            (active ? 'page' : 'false') +
            '">' +
            escapeHtml(d.id) +
            '</a>'
          );
        })
        .join('');
    }

    var cardEl = document.getElementById('qr-focus-card');
    if (!cardEl) return;
    var desk = getDeskById(state.qrDeskId) || state.desks[0];
    if (!desk) {
      cardEl.innerHTML = '<p class="muted-text">Loading desk…</p>';
      return;
    }

    var rem = getRemainingSeconds(desk);
    var countdownHtml =
      desk.status === 'occupied'
        ? '<div class="countdown-box">' +
          '<span>' +
          escapeHtml(t('remainingLabel')) +
          '</span>' +
          '<span class="countdown-clock" data-countdown-desk="' +
          escapeHtml(desk.id) +
          '">' +
          escapeHtml(formatSeconds(rem)) +
          '</span>' +
          '</div>'
        : '';

    var base = (state.baseUrl || window.location.origin).replace(/\/+$/, '');
    var deskUrl = base + '/desk/' + desk.id;
    var qrSvg = '';
    if (window.StudySpotQR && typeof window.StudySpotQR.toSVG === 'function') {
      try {
        qrSvg = window.StudySpotQR.toSVG(deskUrl, {
          size: 164,
          margin: 4,
          ariaLabel: 'QR code for ' + deskUrl
        });
      } catch (e) {
        qrSvg = '<p class="muted-text">' + escapeHtml(e.message) + '</p>';
      }
    }

    var durButtons = DURATIONS.map(function (m) {
      return (
        '<button type="button" class="dur-btn" data-dur="' +
        m +
        '" aria-pressed="' +
        (state.selectedDuration === m ? 'true' : 'false') +
        '">' +
        escapeHtml(formatDurationLabel(m)) +
        '</button>'
      );
    }).join('');

    var actionsHtml =
      desk.status === 'available'
        ? '<button type="button" class="btn-primary" data-action-checkin="' +
          escapeHtml(desk.id) +
          '">' +
          escapeHtml(t('checkInBtn')) +
          '</button>'
        : occupiedActionsHtml(desk, 'qr');

    cardEl.innerHTML =
      '<div class="qr-focus-grid">' +
      '<div>' +
      '<div class="detail-header">' +
      '<h3 class="detail-title">' +
      escapeHtml(desk.id) +
      ' — ' +
      escapeHtml(desk.label) +
      '</h3>' +
      deskStatusBadgeHtml(desk) +
      '</div>' +
      '<div class="detail-badges">' +
      '<span class="badge ' +
      (desk.has_outlet ? 'badge-neutral' : 'badge-busy') +
      '">' +
      escapeHtml(desk.has_outlet ? t('outletYes') : t('outletNo')) +
      '</span>' +
      '<span class="badge ' +
      (desk.wheelchair_accessible ? 'badge-free' : 'badge-neutral') +
      '">' +
      escapeHtml(desk.wheelchair_accessible ? t('wheelchairYes') : t('wheelchairNo')) +
      '</span>' +
      verificationBadgeHtml(desk) +
      '</div>' +
      countdownHtml +
      '<p class="muted-text"><strong>' +
      escapeHtml(t('zoneLabel')) +
      ':</strong> ' +
      escapeHtml(desk.zone) +
      ' • ' +
      escapeHtml(desk.outlet_note || '') +
      '</p>' +
      '<div class="action-box">' +
      '<p class="muted-text" style="margin:0">' +
      escapeHtml(t('durationLabel')) +
      '</p>' +
      '<div class="duration-group" role="group" aria-label="Check-in duration">' +
      durButtons +
      '</div>' +
      '<div class="action-row">' +
      actionsHtml +
      '</div>' +
      '<p class="muted-text" style="margin:0">' +
      escapeHtml(t('voluntaryNotice')) +
      '</p>' +
      '</div>' +
      '</div>' +
      '<div class="qr-preview-box">' +
      qrSvg +
      '<code class="qr-url-code">' +
      escapeHtml(deskUrl) +
      '</code>' +
      '</div>' +
      '</div>';
  }

  function renderPrintableLabels() {
    var grid = document.getElementById('qr-labels-grid');
    if (!grid) return;

    var base = (state.baseUrl || window.location.origin).replace(/\/+$/, '');
    grid.innerHTML = state.desks
      .map(function (d) {
        var url = base + '/desk/' + d.id;
        var svgHtml = '';
        if (window.StudySpotQR && typeof window.StudySpotQR.toSVG === 'function') {
          try {
            svgHtml = window.StudySpotQR.toSVG(url, {
              size: 176,
              margin: 4,
              dark: '#0f172a',
              light: '#ffffff',
              ariaLabel: 'QR code for desk ' + d.id + ' (' + url + ')'
            });
          } catch (e) {
            svgHtml = '<p>' + escapeHtml(e.message) + '</p>';
          }
        }

        var stripCode = (d.id === 'RL-21' || d.id === 'RL-22') ? 'P-06' : ((d.id === 'RL-23' || d.id === 'RL-24') ? 'P-05' : 'M-03');
        var flags =
          (d.has_outlet ? '⚡ Power Strip ' + stripCode + ' / Priz ' + stripCode : 'No Outlet / Priz Yok') +
          ' • ' +
          (d.wheelchair_accessible ? '♿ Accessible Area / Engelliler İçin Ayrılmış Alan' : 'Table M-03 East / Masa M-03 Doğu');

        return (
          '<article class="qr-label-card" aria-label="Printable QR label for ' +
          escapeHtml(d.id) +
          '">' +
          '<div class="qr-label-head">' +
          '<div><div class="qr-label-id">' +
          escapeHtml(d.id) +
          '</div><div>' +
          escapeHtml(d.label) +
          '</div></div>' +
          '<div class="qr-label-icons">' +
          escapeHtml(flags) +
          '</div>' +
          '</div>' +
          '<div class="qr-label-svg">' +
          svgHtml +
          '</div>' +
          '<code class="qr-url-code">' +
          escapeHtml(url) +
          '</code>' +
          '<div class="qr-label-bilingual">' +
          '<p><strong>EN:</strong> Scan to check in, check out when leaving, or report the desk if it is shown occupied but empty. ' +
          (d.verification_status === 'pending_audit' ? '[Pending On-Site Audit]' : '[Verified On-Site]') +
          '</p>' +
          '<p><strong>TR:</strong> Check-in yapmak, kalkarken check-out yapmak veya dolu görünen boş masayı bildirmek için okutun.</p>' +
          '</div>' +
          '<div class="qr-label-notice">' +
          'Voluntary check-in — not a reservation / Ön rezervasyon değildir, oturmak için zorunlu değildir.' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function populateAuditSelect() {
    var select = document.getElementById('audit-item-select');
    if (!select) return;
    var currentVal = select.value;
    var options = [];
    state.desks.forEach(function (d) {
      options.push(
        '<option value="desk:' +
          escapeHtml(d.id) +
          '">[Desk] ' +
          escapeHtml(d.id) +
          ' — ' +
          escapeHtml(d.label) +
          '</option>'
      );
    });
    state.facilities.forEach(function (f) {
      options.push(
        '<option value="facility:' +
          escapeHtml(f.id) +
          '">[Facility] ' +
          escapeHtml(f.id) +
          ' — ' +
          escapeHtml(f.name) +
          '</option>'
      );
    });
    select.innerHTML = options.join('');
    if (currentVal) {
      select.value = currentVal;
    }
    syncAuditFormFromSelectedItem();
  }

  function syncAuditFormFromSelectedItem() {
    var select = document.getElementById('audit-item-select');
    if (!select || !select.value) return;
    var parts = select.value.split(':');
    var itemType = parts[0];
    var id = parts[1];

    var deskFields = document.getElementById('audit-desk-fields');
    var facFields = document.getElementById('audit-facility-fields');
    var statusSelect = document.getElementById('audit-status-select');
    var verifierInput = document.getElementById('audit-verifier');
    var notesInput = document.getElementById('audit-notes');

    if (itemType === 'desk') {
      var desk = getDeskById(id);
      if (!desk) return;
      if (deskFields) deskFields.hidden = false;
      if (facFields) facFields.hidden = true;
      if (statusSelect) statusSelect.value = desk.verification_status || 'pending_audit';
      document.getElementById('audit-has-outlet').checked = !!desk.has_outlet;
      document.getElementById('audit-outlet-reach').value = desk.outlet_reachability || 'accessible';
      document.getElementById('audit-wheelchair').checked = !!desk.wheelchair_accessible;
      if (verifierInput) verifierInput.value = desk.verified_by || '';
      if (notesInput) notesInput.value = desk.outlet_note || '';
    } else {
      var fac = getFacilityById(id);
      if (!fac) return;
      if (deskFields) deskFields.hidden = true;
      if (facFields) facFields.hidden = false;
      if (statusSelect) statusSelect.value = fac.verification_status || 'pending_audit';
      document.getElementById('audit-fac-accessible').checked = !!fac.accessible;
      if (verifierInput) verifierInput.value = fac.verified_by || '';
      if (notesInput) notesInput.value = fac.notes || '';
    }
  }

  function renderLogs() {
    var tbody = document.getElementById('logs-tbody');
    if (!tbody) return;
    if (!state.logs || state.logs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="muted-text">—</td></tr>';
      return;
    }
    tbody.innerHTML = state.logs
      .map(function (log) {
        var dt = log.created_at ? new Date(log.created_at) : null;
        var timeText = dt && !isNaN(dt.getTime()) ? dt.toLocaleString() : log.created_at || '—';
        return (
          '<tr>' +
          '<td title="' +
          escapeHtml(log.created_at || '') +
          '">' +
          escapeHtml(timeText) +
          '</td>' +
          '<td><span class="badge badge-neutral">' +
          escapeHtml(log.event_type) +
          '</span></td>' +
          '<td><strong>' +
          escapeHtml(log.item_id) +
          '</strong></td>' +
          '<td>' +
          escapeHtml(log.details || '') +
          '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function push3DData() {
    if (window.StudySpot3D && typeof window.StudySpot3D.setData === 'function') {
      window.StudySpot3D.setData({
        desks: state.desks,
        facilities: state.facilities
      });
    }
  }

  function renderAll() {
    applyI18nStatic();
    syncFullscreenButton();
    renderSessionNotice();
    renderSummary();
    renderSceneButtons();
    renderFilterButtons();
    renderQuickDesks();
    renderSelectionPanel();
    renderAccessibleTables();
    renderQrDeepLinkTab();
    renderPrintableLabels();
    renderLogs();
    push3DData();
  }

  function switchTab(tabKey, focusTabBtn) {
    if (tabsOrder.indexOf(tabKey) === -1) return;
    state.activeTab = tabKey;
    tabsOrder.forEach(function (key) {
      var btn = document.getElementById('tab-' + key);
      var panel = document.getElementById('panel-' + key);
      var active = key === tabKey;
      if (btn) {
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.tabIndex = active ? 0 : -1;
        if (active && focusTabBtn) btn.focus();
      }
      if (panel) {
        panel.hidden = !active;
      }
    });
    if (tabKey === 'audit') {
      fetchLogs();
    }
    if (tabKey === 'map' && window.StudySpot3D && typeof window.StudySpot3D.resetView === 'function') {
      // Ensure canvas picks up layout size when returning to Map tab
      window.dispatchEvent(new Event('resize'));
    }
  }

  function setScene(scene) {
    state.scene = scene === 'campus' ? 'campus' : 'library';
    renderSceneButtons();
    if (window.StudySpot3D && typeof window.StudySpot3D.setScene === 'function') {
      window.StudySpot3D.setScene(state.scene);
    }
  }

  function selectItem(item, skipFocus) {
    if (!item || !item.id) return;
    state.selectedItem = item;
    renderQuickDesks();
    renderSelectionPanel();
    if (
      !skipFocus &&
      item.itemType !== 'building' &&
      item.itemType !== 'campus_building' &&
      window.StudySpot3D &&
      typeof window.StudySpot3D.focusItem === 'function'
    ) {
      window.StudySpot3D.focusItem(item.id);
    }
  }

  // Desk mode: the page opened from a desk QR sticker (/desk/RL-xx) shows just that desk's card,
  // without the dashboard around it, until the user asks for the full view.
  function setDeskMode(on) {
    document.body.classList.toggle('desk-mode', !!on);
  }

  function exitDeskMode() {
    setDeskMode(false);
    if (window.history && window.history.pushState) {
      window.history.pushState({}, '', '/');
    }
    switchTab('map');
    window.scrollTo(0, 0);
  }

  function openQrDesk(deskId, pushHistory) {
    state.qrDeskId = deskId;
    if (pushHistory && window.history && window.history.pushState) {
      window.history.pushState({ deskId: deskId }, '', '/desk/' + encodeURIComponent(deskId));
    }
    switchTab('qr');
    renderQrDeepLinkTab();
  }

  function fetchState(silent) {
    return fetch('/api/state', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var nowMs = Date.now();
        state.desks = data.desks || [];
        state.facilities = data.facilities || [];
        state.pilot = data.pilot || null;
        state.summary = data.summary || null;
        if (data.report_policy) state.reportPolicy = data.report_policy;
        state.expiresClientMsById = {};
        state.desks.forEach(function (d) {
          if (d.status === 'occupied') {
            var rem = Number(d.remaining_seconds || 0);
            state.expiresClientMsById[d.id] = nowMs + rem * 1000;
          }
        });
        if (!state.selectedItem && state.desks.length > 0) {
          state.selectedItem = { itemType: 'desk', id: state.desks[0].id };
        }
        populateAuditSelect();
        return refreshMySession().then(function () {
          renderAll();
          if (!silent) {
            setBanner(t('readyMsg'), 'info');
          }
        });
      })
      .catch(function (err) {
        setBanner(t('errorMsg', { err: err.message }), 'error');
      });
  }

  function fetchLogs() {
    return fetch('/api/logs', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.logs = data.logs || [];
        renderLogs();
      })
      .catch(function (err) {
        setBanner(t('errorMsg', { err: err.message }), 'error');
      });
  }

  function afterDeskAction(message) {
    return fetchState(true).then(function () {
      setBanner(message, 'success');
      if (state.activeTab === 'audit') fetchLogs();
    });
  }

  function showActionError(err) {
    if (err && err.status === 429 && err.body && err.body.cooldown_until) {
      setBanner(t('cooldownMsg', { time: formatClock(err.body.cooldown_until) }), 'error');
      return fetchState(true);
    }
    setBanner(t('errorMsg', { err: err.message }), 'error');
    // A 403/409 usually means our view is stale; resync.
    if (err && (err.status === 403 || err.status === 409)) return fetchState(true);
  }

  // ---- Team tools (hidden unless the page is opened with ?ekip) ----
  function initTeamTools() {
    var panel = document.getElementById('team-tools');
    var form = document.getElementById('team-reset-form');
    if (!panel || !form) return;
    var params = new URLSearchParams(window.location.search);
    if (!params.has('ekip') && !params.has('team')) return;
    panel.hidden = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var keyInput = document.getElementById('team-key');
      var result = document.getElementById('team-result');
      var key = keyInput.value.trim();
      if (!key) return;
      if (!window.confirm(t('teamResetConfirm'))) return;
      result.textContent = '…';
      postJson('/api/admin/reset-desks', { admin_key: key })
        .then(function (body) {
          var n = (body.released_desks || []).length;
          result.textContent = n
            ? t('teamResetDone', { n: n, list: body.released_desks.join(', '), c: body.cooldowns_cleared })
            : t('teamResetNone', { c: body.cooldowns_cleared });
          keyInput.value = '';
          fetchState(true);
          fetchLogs();
        })
        .catch(function (err) {
          if (err.status === 403) result.textContent = t('teamKeyWrong');
          else if (err.status === 503) result.textContent = t('teamNotConfigured');
          else result.textContent = t('errorMsg', { err: err.message });
        });
    });
  }

  // ---- 3D map full screen (native Fullscreen API, CSS fallback for iPhone Safari) ----
  function isMapFullscreen() {
    var card = document.querySelector('.canvas-card');
    var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    return !!card && (fsEl === card || card.classList.contains('is-pseudo-fullscreen'));
  }

  function syncFullscreenButton() {
    var btn = document.getElementById('btn-fullscreen-3d');
    var label = document.getElementById('fullscreen-label');
    var on = isMapFullscreen();
    var card = document.querySelector('.canvas-card');
    if (card) card.classList.toggle('is-map-fullscreen', on);
    document.body.classList.toggle('map-fullscreen', on);
    if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (label) label.textContent = t(on ? 'fullscreenExit' : 'fullscreenBtn');
  }

  function toggleMapFullscreen() {
    var card = document.querySelector('.canvas-card');
    if (!card) return;
    var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    if (card.classList.contains('is-pseudo-fullscreen')) {
      card.classList.remove('is-pseudo-fullscreen');
      syncFullscreenButton();
      return;
    }
    var req = card.requestFullscreen || card.webkitRequestFullscreen;
    if (req) {
      try {
        var p = req.call(card);
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            card.classList.add('is-pseudo-fullscreen');
            syncFullscreenButton();
          });
        }
      } catch (e) {
        card.classList.add('is-pseudo-fullscreen');
      }
    } else {
      card.classList.add('is-pseudo-fullscreen');
    }
    syncFullscreenButton();
    var canvas = document.getElementById('campus3d-canvas');
    if (canvas) canvas.focus();
  }

  function checkInDesk(deskId, durationMinutes) {
    var ms = state.mySession;
    if (ms && (ms.state === 'active' || ms.state === 'reported') && ms.desk_id !== deskId) {
      setBanner(t('oneDeskMsg', { id: ms.desk_id }), 'error');
      return Promise.resolve();
    }
    if (ms && ms.state === 'ended_by_report' && ms.cooldown_until) {
      setBanner(t('cooldownMsg', { time: formatClock(ms.cooldown_until) }), 'error');
      return Promise.resolve();
    }
    askNotificationPermission();
    return postJson('/api/desks/' + encodeURIComponent(deskId) + '/checkin', {
      duration_minutes: durationMinutes,
      session_token: sessionToken()
    })
      .then(function (body) {
        saveSession({ token: body.session_token, desk_id: deskId });
        return afterDeskAction(t('checkedInMsg', { id: deskId, dur: durationMinutes }));
      })
      .catch(showActionError);
  }

  function checkOutDesk(deskId) {
    return postJson('/api/desks/' + encodeURIComponent(deskId) + '/checkout', {
      reason: 'user_checkout',
      session_token: sessionToken()
    })
      .then(function () {
        return afterDeskAction(t('checkedOutMsg', { id: deskId }));
      })
      .catch(showActionError);
  }

  function reportDesk(deskId) {
    var ok = window.confirm(
      t('reportConfirmPrompt', { id: deskId, grace: state.reportPolicy.grace_minutes })
    );
    if (!ok) return Promise.resolve();
    return postJson('/api/desks/' + encodeURIComponent(deskId) + '/report', {
      session_token: sessionToken()
    })
      .then(function (body) {
        return afterDeskAction(
          t('reportedMsg', { id: deskId, time: formatClock(body.desk.report_deadline) })
        );
      })
      .catch(showActionError);
  }

  function confirmPresence(deskId) {
    return postJson('/api/desks/' + encodeURIComponent(deskId) + '/confirm', {
      session_token: sessionToken()
    })
      .then(function () {
        return afterDeskAction(t('presenceConfirmedMsg', { id: deskId }));
      })
      .catch(showActionError);
  }

  function submitAuditForm(e) {
    e.preventDefault();
    var selectVal = document.getElementById('audit-item-select').value;
    if (!selectVal) return;
    var parts = selectVal.split(':');
    var itemType = parts[0];
    var id = parts[1];

    var payload = {
      item_type: itemType,
      id: id,
      verification_status: document.getElementById('audit-status-select').value,
      verified_by: document.getElementById('audit-verifier').value.trim(),
      notes: document.getElementById('audit-notes').value.trim()
    };

    if (itemType === 'desk') {
      payload.has_outlet = document.getElementById('audit-has-outlet').checked;
      payload.outlet_reachability = document.getElementById('audit-outlet-reach').value;
      payload.wheelchair_accessible = document.getElementById('audit-wheelchair').checked;
    } else {
      payload.accessible = document.getElementById('audit-fac-accessible').checked;
    }

    fetch('/api/audit/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error(body.error || 'HTTP ' + res.status);
          return body;
        });
      })
      .then(function () {
        return Promise.all([fetchState(true), fetchLogs()]);
      })
      .then(function () {
        setBanner(t('auditSavedMsg', { id: id }), 'success');
      })
      .catch(function (err) {
        setBanner(t('errorMsg', { err: err.message }), 'error');
      });
  }

  function tickCountdowns() {
    var nodes = document.querySelectorAll('[data-countdown-desk]');
    var expiredDetected = false;
    for (var i = 0; i < nodes.length; i++) {
      var id = nodes[i].getAttribute('data-countdown-desk');
      var desk = getDeskById(id);
      if (!desk || desk.status !== 'occupied') continue;
      var rem = getRemainingSeconds(desk);
      nodes[i].textContent = formatSeconds(rem);
      if (rem <= 0) {
        expiredDetected = true;
      }
    }
    if (expiredDetected) {
      fetchState(true);
    }
  }

  function wireEvents() {
    // Accessibility & language controls
    document.getElementById('btn-high-contrast').addEventListener('click', function () {
      state.highContrast = !state.highContrast;
      document.documentElement.setAttribute('data-contrast', state.highContrast ? 'high' : 'normal');
      this.setAttribute('aria-pressed', state.highContrast ? 'true' : 'false');
      if (window.StudySpot3D && typeof window.StudySpot3D.setHighContrast === 'function') {
        window.StudySpot3D.setHighContrast(state.highContrast);
      }
    });

    document.getElementById('btn-large-text').addEventListener('click', function () {
      state.largeText = !state.largeText;
      document.documentElement.setAttribute('data-text', state.largeText ? 'large' : 'normal');
      this.setAttribute('aria-pressed', state.largeText ? 'true' : 'false');
    });

    document.getElementById('btn-lang-toggle').addEventListener('click', function () {
      state.lang = state.lang === 'en' ? 'tr' : 'en';
      renderAll();
      setBanner(t('readyMsg'), 'info');
    });

    // Tab clicks & keyboard navigation
    var tablist = document.getElementById('main-tablist');
    tablist.addEventListener('click', function (e) {
      var btn = e.target.closest('[role="tab"]');
      if (!btn) return;
      var key = btn.id.replace('tab-', '');
      switchTab(key, false);
    });

    tablist.addEventListener('keydown', function (e) {
      var curIdx = tabsOrder.indexOf(state.activeTab);
      if (curIdx === -1) return;
      var nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % tabsOrder.length;
      else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + tabsOrder.length) % tabsOrder.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabsOrder.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        switchTab(tabsOrder[nextIdx], true);
      }
    });

    // Scene switcher
    document.getElementById('btn-scene-library').addEventListener('click', function () {
      setScene('library');
    });
    document.getElementById('btn-scene-campus').addEventListener('click', function () {
      setScene('campus');
    });

    // 3D camera controls
    document.getElementById('btn-rot-left').addEventListener('click', function () {
      if (window.StudySpot3D) window.StudySpot3D.rotate(-0.25, 0);
    });
    document.getElementById('btn-rot-right').addEventListener('click', function () {
      if (window.StudySpot3D) window.StudySpot3D.rotate(0.25, 0);
    });
    document.getElementById('btn-rot-up').addEventListener('click', function () {
      if (window.StudySpot3D) window.StudySpot3D.rotate(0, -0.15);
    });
    document.getElementById('btn-rot-down').addEventListener('click', function () {
      if (window.StudySpot3D) window.StudySpot3D.rotate(0, 0.15);
    });
    document.getElementById('btn-zoom-in').addEventListener('click', function () {
      if (window.StudySpot3D) window.StudySpot3D.zoom(1);
    });
    document.getElementById('btn-zoom-out').addEventListener('click', function () {
      if (window.StudySpot3D) window.StudySpot3D.zoom(-1);
    });
    var fsBtn = document.getElementById('btn-fullscreen-3d');
    if (fsBtn) fsBtn.addEventListener('click', toggleMapFullscreen);
    document.addEventListener('fullscreenchange', syncFullscreenButton);
    document.addEventListener('webkitfullscreenchange', syncFullscreenButton);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var card = document.querySelector('.canvas-card');
        if (card && card.classList.contains('is-pseudo-fullscreen')) {
          card.classList.remove('is-pseudo-fullscreen');
          syncFullscreenButton();
        }
      } else if ((e.key === 'f' || e.key === 'F') && document.activeElement &&
                 document.activeElement.id === 'campus3d-canvas') {
        e.preventDefault();
        toggleMapFullscreen();
      }
    });

    document.getElementById('btn-reset-view').addEventListener('click', function () {
      if (window.StudySpot3D) window.StudySpot3D.resetView();
    });

    // Print controls
    var baseUrlInput = document.getElementById('print-base-url');
    if (baseUrlInput) {
      baseUrlInput.value = state.baseUrl;
      baseUrlInput.addEventListener('input', function () {
        state.baseUrl = this.value.trim() || window.location.origin;
        renderPrintableLabels();
        renderQrDeepLinkTab();
      });
    }
    document.getElementById('btn-print-labels').addEventListener('click', function () {
      window.print();
    });

    // Audit form & logs
    document.getElementById('audit-item-select').addEventListener('change', syncAuditFormFromSelectedItem);
    document.getElementById('audit-form').addEventListener('submit', submitAuditForm);
    document.getElementById('btn-refresh-logs').addEventListener('click', fetchLogs);

    // Delegated clicks inside main content (filters, quick desks, actions, deep links)
    document.getElementById('main-content').addEventListener('click', function (e) {
      var filterBtn = e.target.closest('.filter-btn');
      if (filterBtn) {
        state.filter = filterBtn.getAttribute('data-filter') || 'all';
        renderFilterButtons();
        renderQuickDesks();
        renderAccessibleTables();
        return;
      }

      var quickDesk = e.target.closest('[data-select-desk]');
      if (quickDesk) {
        selectItem({ itemType: 'desk', id: quickDesk.getAttribute('data-select-desk') });
        return;
      }

      var durBtn = e.target.closest('[data-dur]');
      if (durBtn) {
        state.selectedDuration = parseInt(durBtn.getAttribute('data-dur'), 10) || 60;
        renderSelectionPanel();
        renderQrDeepLinkTab();
        return;
      }

      var checkinBtn = e.target.closest('[data-action-checkin]');
      if (checkinBtn) {
        checkInDesk(checkinBtn.getAttribute('data-action-checkin'), state.selectedDuration);
        return;
      }

      var inlineCheckin = e.target.closest('[data-inline-checkin]');
      if (inlineCheckin) {
        var did = inlineCheckin.getAttribute('data-inline-checkin');
        var sel = document.querySelector('[data-inline-dur="' + did + '"]');
        var mins = sel ? parseInt(sel.value, 10) : 60;
        checkInDesk(did, mins);
        return;
      }

      var checkoutBtn = e.target.closest('[data-action-checkout]');
      if (checkoutBtn) {
        checkOutDesk(checkoutBtn.getAttribute('data-action-checkout'));
        return;
      }

      var reportBtn = e.target.closest('[data-action-report]');
      if (reportBtn) {
        reportDesk(reportBtn.getAttribute('data-action-report'));
        return;
      }

      var confirmBtn = e.target.closest('[data-action-confirm]');
      if (confirmBtn) {
        confirmPresence(confirmBtn.getAttribute('data-action-confirm'));
        return;
      }

      var hiBtn = e.target.closest('[data-highlight-3d]');
      if (hiBtn) {
        var targetId = hiBtn.getAttribute('data-highlight-3d');
        var isFac = targetId.indexOf('FAC-') === 0;
        setScene('library');
        switchTab('map');
        selectItem({ itemType: isFac ? 'facility' : 'desk', id: targetId });
        return;
      }

      var qrBtn = e.target.closest('[data-open-qr]');
      if (qrBtn) {
        openQrDesk(qrBtn.getAttribute('data-open-qr'), true);
        return;
      }

      var qrLink = e.target.closest('[data-qr-link]');
      if (qrLink) {
        e.preventDefault();
        openQrDesk(qrLink.getAttribute('data-qr-link'), true);
        return;
      }

      var auditBtn = e.target.closest('[data-open-audit]');
      if (auditBtn) {
        var aid = auditBtn.getAttribute('data-open-audit');
        var prefix = aid.indexOf('FAC-') === 0 ? 'facility:' : 'desk:';
        switchTab('audit');
        var itemSelect = document.getElementById('audit-item-select');
        if (itemSelect) {
          itemSelect.value = prefix + aid;
          syncAuditFormFromSelectedItem();
          itemSelect.focus();
        }
      }
    });

    var sessionNotice = document.getElementById('session-notice');
    if (sessionNotice) {
      sessionNotice.addEventListener('click', function (e) {
        var link = e.target.closest('[data-qr-link]');
        if (link) {
          e.preventDefault();
          openQrDesk(link.getAttribute('data-qr-link'), true);
        }
      });
    }

    var exitDeskBtn = document.getElementById('btn-exit-desk-mode');
    if (exitDeskBtn) {
      exitDeskBtn.addEventListener('click', exitDeskMode);
    }

    window.addEventListener('popstate', function () {
      var deepDesk = parseDeepLinkFromLocation();
      if (deepDesk) {
        openQrDesk(deepDesk, false);
      } else {
        setDeskMode(false);
      }
    });
  }

  function init3D() {
    var canvas = document.getElementById('campus3d-canvas');
    if (canvas && window.StudySpot3D && typeof window.StudySpot3D.init === 'function') {
      window.StudySpot3D.init(canvas, {
        onSelectItem: function (item) {
          if (item) {
            selectItem(item, true);
          }
        },
        onSceneChange: function (newScene) {
          state.scene = newScene === 'campus' ? 'campus' : 'library';
          renderSceneButtons();
        }
      });
    }
  }

  function init() {
    state.session = loadSession();
    initTeamTools();
    wireEvents();
    init3D();

    var deepDesk = parseDeepLinkFromLocation();
    if (deepDesk) {
      state.qrDeskId = deepDesk;
      state.selectedItem = { itemType: 'desk', id: deepDesk };
      // Landing from a desk QR sticker: show only this desk's check-in card
      setDeskMode(true);
      switchTab('qr', false);
    }

    fetchState(false).then(function () {
      if (deepDesk && getDeskById(deepDesk)) {
        renderQrDeepLinkTab();
      }
    });

    setInterval(tickCountdowns, 1000);
    setInterval(function () {
      fetchState(true);
      if (state.activeTab === 'audit') {
        fetchLogs();
      }
    }, 10000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
