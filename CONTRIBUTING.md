# Contributing to StudySpot (GLB300) / Katkıda Bulunma Rehberi

Thank you for your interest in contributing to **StudySpot**! This project is open-source under the [MIT License](LICENSE).

---

## English Guide

### Core Design Principles
Before making changes, please keep these three core principles in mind:
1. **Zero External Runtime Dependencies:** Backend uses Python 3.9+ standard library only (`http.server`, `sqlite3`, `json`, etc.) and frontend uses vanilla HTML/CSS/JS—no `pip install`, no `npm`, no external CDNs.
2. **Accessibility First (WCAG 2.2 AA):** Every visual feature (such as the 3D library view or QR camera workflow) must remain usable via keyboard navigation, screen readers (**Accessible Text List**), High Contrast, Large Text, and EN/TR bilingual controls.
3. **Privacy & Voluntary Use:** No user accounts, no personal data (PII), and no mandatory reservations—check-ins are strictly voluntary occupancy signals with automatic expiration.

### Local Setup & Running Tests
1. Clone the repository and move into the project directory:
   ```bash
   git clone https://github.com/emreecanooo11-sketch/studyspot-glb300.git
   cd studyspot-glb300
   ```
2. Start the server locally:
   ```bash
   python3 server.py
   ```
   Open `http://localhost:8080` in your browser.
3. Run the automated test suite (required before opening any PR):
   ```bash
   python3 -m unittest discover -s tests -v
   ```

### Architecture Map
- `server.py` — Zero-dependency `ThreadingHTTPServer` serving static assets, SPA routes (`/`, `/desk/<id>`), `/health`, and REST API (`/api/*`).
- `db.py` — SQLite schema, deterministic auto-expiration, seed data, and audit logging.
- `static/index.html` — Semantic WCAG 2.2 AA layout shell.
- `static/app.js` — Client state, EN/TR localization, check-in/out UI, QR label view, and audit form.
- `static/campus3d.js` — Canvas/WebGL-free 3D campus & library pilot renderer.
- `static/qr.js` — Pure-JS SVG QR code generator.
- `static/styles.css` — Responsive styles including High Contrast and Large Text themes.
- `tests/test_api.py` — End-to-end API and database unit tests.

### Pull Request Workflow
1. Fork the repository and create a branch from `main` (e.g. `feat/accessible-filters` or `fix/qr-contrast`).
2. Keep changes focused and preserve zero-dependency compatibility across Python 3.9–3.12.
3. Run `python3 -m unittest discover -s tests -v` and confirm all tests pass.
4. Open a Pull Request describing your changes and verification steps.

---

## Türkçe Katkı Rehberi

### Temel Tasarım İlkeleri
1. **Sıfır Dış Bağımlılık:** Arka uç yalnızca Python 3.9+ standart kütüphanesini (`http.server`, `sqlite3`), ön yüz ise saf HTML/CSS/JS kullanır (`pip` veya `npm` kurulumu gerektirmez).
2. **Erişilebilirlik Önceliği (WCAG 2.2 AA):** Her görsel özellik klavye erişimi, ekran okuyucu uyumlu **Accessible Text List**, Yüksek Kontrast, Büyük Metin ve TR/EN dil desteği ile uyumlu kalmalıdır.
3. **Gizlilik ve Gönüllü Kullanım:** Hesap oluşturma veya kişisel veri toplama yoktur; check-in yalnızca süre sonu otomatik dolan gönüllü doluluk bildirimidir.

### Yerel Kurulum ve Testler
```bash
git clone https://github.com/emreecanooo11-sketch/studyspot-glb300.git
cd studyspot-glb300
python3 server.py
python3 -m unittest discover -s tests -v
```

### Pull Request Akışı
1. Depoyu fork'layın ve `main` dalından yeni bir dal açın (`feat/...` veya `fix/...`).
2. Testlerin (`python3 -m unittest discover -s tests -v`) eksiksiz geçtiğinden emin olun.
3. Açıklayıcı bir Pull Request açın.
