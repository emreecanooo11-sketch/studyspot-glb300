# StudySpot – AGÜ Inclusive Study Space Availability System (GLB300 Pilot)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B-blue.svg)](https://www.python.org/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen.svg)](#)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Railway-purple.svg)](https://studyspot-web-production.up.railway.app)

A zero-dependency, offline-first, open-source web prototype for **Abdullah Gül University (AGÜ) – Sümer Campus (Rectorate Library — Table M-03 East Side Pilot: Seats 21–24, with Seat 24 designated as the accessible area)**. Built strictly with Python 3.9+ standard library (`sqlite3` + `http.server`) and vanilla HTML/CSS/JS—no `pip` installs, no Node packages, no external CDNs.

**Live Deployment:** https://studyspot-web-production.up.railway.app

---

## English Quickstart

### 1. Clone & Start the Server
```bash
git clone https://github.com/emreecanooo11-sketch/studyspot-glb300.git
cd studyspot-glb300
python3 server.py
```
- Local browser: `http://localhost:8080`
- Optional custom port or database path:
  ```bash
  PORT=8090 STUDYSPOT_DB=/tmp/pilot.db python3 server.py
  ```

### 2. Mobile QR Scanning on LAN (Pilot Test)
1. Ensure your computer and phone are on the **same Wi-Fi network**.
2. Find your machine's LAN IP (printed at startup under `LAN QR URL`, or run `ipconfig getifaddr en0` on macOS).
3. Open `http://<LAN-IP>:8080` on desktop or phone.
4. Go to the **Printable QR Labels** tab, enter `http://<LAN-IP>:8080` in the **Base URL** field (on the live Railway URL, `Base URL` defaults automatically to `window.location.origin`), and scan any generated desk QR (`RL-21`–`RL-24`) with your phone camera—it opens `/desk/RL-21` (or `/desk/RL-24`) directly for 1-tap voluntary check-in/out.

### 3. Run Automated Tests
```bash
python3 -m unittest discover -s tests -v
```

### 4. Docker & Railway Deployment
Run locally with Docker:
```bash
docker build -t studyspot .
docker run -p 8080:8080 studyspot
```
For persistent SQLite storage in containerized deployments (such as Railway with [`railway.json`](railway.json) and [`Dockerfile`](Dockerfile)), mount a volume (e.g. `/data`) and set `STUDYSPOT_DB=/data/studyspot.db`.

### 5. REST API Overview
| Endpoint | Method | Description |
|---|---|---|
| `/health` | `GET` | Health check returning `{"ok": true}` |
| `/api/state` | `GET` | Current desks (`RL-21`–`RL-24`), facilities, and pilot metadata |
| `/api/logs` | `GET` | Recent activity and audit log entries |
| `/api/desks/<id>/checkin` | `POST` | Voluntary check-in (`duration_minutes`: `30`–`180` in 15-minute steps: `30`, `45`, `60`, …, `180`) |
| `/api/desks/<id>/checkout` | `POST` | Voluntary check-out or vacant report |
| `/api/audit/verify` | `POST` | On-site physical verification update for a desk or facility |

### 6. Key Integrity & Scope Notes
- **Voluntary QR check-in (not a reservation):** Check-in reports current occupancy and expires automatically (30–180 min in 15-minute steps). No user accounts or personal data (PII) are collected.
- **Assigned Pilot Zone (Table M-03 East Side, 4 Seats):** Seeded with `RL-21`–`RL-24` (Seats 21–24 on the east side of Table M-03, served by tabletop power strips `P-06` and `P-05`, with `RL-24` designated as the wheelchair-accessible area) and 5 accessibility facilities (`FAC-ENT-1`, `FAC-RMP-1`, `FAC-ELV-1`, `FAC-WC-1`, `FAC-PTH-1`).
- **Pending On-Site Verification:** All seeded items start as `pending_audit` until physical measurements (knee clearance, socket live test, ramp/entrance dimensions) are verified in Rectorate Library via the Field Audit tab (`POST /api/audit/verify`).

### 7. Project Structure
```text
studyspot-glb300/
├── server.py               # Zero-dependency HTTP server & REST API
├── db.py                   # SQLite persistence & deterministic auto-expiration
├── static/                 # Vanilla HTML/CSS/JS frontend (3D view, WCAG list, QR SVG)
├── tests/                  # Automated unit tests (unittest)
├── docs/                   # Field audit kit, demo guide & progress reports
├── Dockerfile              # Container build definition
├── railway.json            # Railway deployment & healthcheck config
├── CONTRIBUTING.md         # Contributor guide (EN/TR)
├── CODE_OF_CONDUCT.md      # Community guidelines
└── LICENSE                 # MIT License
```

---

## Türkçe Hızlı Başlangıç (Demo Rehberi)

### 1. Sunucuyu Başlatma (Tek Komut)
```bash
git clone https://github.com/emreecanooo11-sketch/studyspot-glb300.git
cd studyspot-glb300
python3 server.py
```
- Bilgisayardan erişim: `http://localhost:8080`
- Canlı Railway demosu: https://studyspot-web-production.up.railway.app

### 2. Telefondan QR Kod Okutma (Aynı Wi-Fi / LAN)
1. Bilgisayarınız ve telefonunuzun **aynı Wi-Fi ağında** olduğundan emin olun.
2. Sunucu açılışında terminalde yazan `LAN QR URL` adresini (`http://<LAN-IP>:8080`) veya macOS'ta `ipconfig getifaddr en0` çıktısını kullanın.
3. Tarayıcıda **Printable QR Labels (Yazdırılabilir QR Etiketleri)** sekmesindeki **Base URL** alanına `http://<LAN-IP>:8080` yazın (canlı Railway adresinde otomatik olarak canlı alan adı kullanılır).
4. Telefon kamerasıyla ekrandaki `RL-21`–`RL-24` (Masa M-03 doğu tarafı 21–24 numaralı koltuklar; `RL-24` engelli erişim alanı) QR kodlarından birini okutun; `/desk/RL-21` mobil check-in/check-out ekranı doğrudan açılacaktır.

### 3. Testleri Çalıştırma
```bash
python3 -m unittest discover -s tests -v
```

---

## Contributing & License
Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

Licensed under the [MIT License](LICENSE).
