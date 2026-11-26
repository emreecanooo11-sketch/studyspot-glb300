# GLB 300 – Prototype Development Week 3: Team Progress Report

**Group:** Group 6  
**Project Title:** StudySpot – Accessible Campus Navigator & Study Space Availability  
**Course & Section:** GLB 300 – Societal Impact (Section 9)  
**Instructor:** Kadir Zengin  
**Institution:** Abdullah Gül University (AGÜ) – Sümer Campus  
**Week Covered:** Prototype Development Week 3 (Report & BA015 Presentation Date: **27 November 2026**)  
**Calendar Alignment Note:** Following the Final Proposal submission on **30 October 2026** (`GLB300Project.Proposal.Form.Final.docx`), Week 1 (6 Nov) and Week 2 (13 Nov) reports were submitted in Canvas. Due to the midterm exam period and the Library Coordinator's scheduled leave (16–20 Nov), a 12-day activity gap occurred (14–25 Nov). Accordingly, **27 November 2026** corresponds to **Canvas Prototype Development Week 3**, while **4 calendar weeks** have elapsed since proposal submission — placing **Project Fair Selection (4 December 2026)** 7 days away and the **Project Fair (25 December 2026)** 4 weeks away.

---

## 1. Planned Tasks, Prototype Development Completed, and Team Contributions

### 1.1 Planned Tasks (Aligned to Official Final Proposal)
Under the officially submitted Final Proposal (`GLB300Project.Proposal.Form.Final.docx`, Section 5 Activity Plan), **Week 3** (initial functional prototype) and **Week 4** (core QR & accessibility functions) target:
1. Developing the foundational web application, database, and desk status management system.
2. Building an initial interactive 3D digital campus model highlighting the selected pilot area (**Rectorate Library**) alongside a non-visual text alternative.
3. Implementing QR-based desk check-in/check-out with expected study duration selection and automatic session expiration (no advance reservations, no electronic occupancy sensors).
4. Integrating accessibility facility indicators (entrances, ramps, elevators, accessible restrooms, step-free pathways) and electrical outlet information, while clearly separating unverified placeholders from on-site verified records.
5. Preparing the on-site field audit protocol, usability task protocol, and System Usability Scale (SUS) kit to execute immediately upon Rectorate/Library desk confirmation.

### 1.2 Prototype Development & Verification Completed
In direct accordance with the official Final Proposal (sensor-free, QR-only, no user accounts required), the team developed and locally verified a working full-stack **StudySpot** web prototype:

- **Backend & SQLite Persistence (`db.py`, `server.py`):**
  - Built using Python 3 standard library only (`sqlite3`, `http.server.ThreadingHTTPServer`) with zero external dependencies.
  - Models the **4 assigned pilot seats (`RL-21` – `RL-24`)** on the east side of **Table M-03** (where **`RL-24` / Seat 24** is the designated accessible area for students with disabilities and tabletop power strips **`P-06`** and **`P-05`** serve seats 21–22 and 23–24 respectively) alongside **5 accessibility facilities (`FAC-ENT-1` Study Area Entrance, `FAC-RMP-1` Entrance Ramp, `FAC-ELV-1` Elevator, `FAC-WC-1` Accessible Restroom, `FAC-PTH-1` Step-Free Pathway to M-03 / Seat 24)** in SQLite.
  - Supports `POST /api/desks/<id>/checkin` (30, 60, 90, 120, or 180 minutes), `POST /api/desks/<id>/checkout` (manual checkout or vacant report), deterministic **automatic session expiration** on every state read/write, persistent field audit updates (`POST /api/audit/verify`), and an activity audit trail (`GET /api/logs`).
  - **Academic Integrity Safeguard:** Every seeded desk and facility defaults to `verification_status = "pending_audit"` (**Pending On-Site Verification**) so no unmeasured physical claim is presented as verified.

- **Interactive 3D Campus & Pilot Area Model (`static/campus3d.js`):**
  - Zero-dependency HTML5 Canvas 3D perspective renderer with two switchable scenes:
    1. **AGÜ Sümer Campus:** Simplified 3D massing displaying **Rectorate Library** (Selected Pilot Area — clickable to enter the library floorplan), **Büyük Ambar** (Candidate), and **Factory Building** (Candidate) with step-free walkway indicators.
    2. **Rectorate Library (Pilot Zone):** 3D floorplan matching the Study Area and Power Strip Layout (`M-01`, `M-02`, `M-03`, glazed facade, circulation area, entrance, overhead spines, and power strips `P-01`–`P-06`), highlighting the 4 assigned pilot seats on Table M-03 East Side (`RL-21`–`RL-24`) with live availability color + icon/text labels (`✓ Free` / `● Busy`), electrical outlet badges (`⚡`), designated wheelchair accessibility bay on Seat 24 (`RL-24`, `♿`), `Pending Audit` markers, 3D facility markers, and a step-free route from the entrance/ramp through the circulation area to Seat 24 and the accessible restroom.
  - Supports mouse/touch drag orbit, wheel zoom, click hit-testing, keyboard controls (`Arrow` keys, `+`/`-`, `0` reset), HiDPI scaling, and High Contrast palette switching.

- **WCAG 2.2 Level AA Web Application & Pure-JS QR System (`static/index.html`, `static/styles.css`, `static/app.js`, `static/qr.js`):**
  - **Accessibility Controls:** Skip-to-main-content link, semantic landmarks, `aria-live="polite"` announcements, strong `:focus-visible` outlines, **High Contrast** toggle, **Large Text** toggle, **EN / TR** language switch, and icon + text indicators so color is never the sole cue.
  - **Five Functional Tabs:**
    1. *Live Pilot Map & Desks:* 3D interactive view, filter bar (`All`, `Available Only`, `With Outlet ⚡`, `Wheelchair Accessible ♿`), live 1-second ticking occupancy countdown, and Check-In / Check-Out actions.
    2. *Accessible Text List (Non-Visual Alternative):* Complete screen-reader-friendly HTML tables/cards for all 4 assigned seats (`RL-21`–`RL-24`) and all 5 facilities so users never depend on the 3D canvas or a QR camera.
    3. *QR Check-In / Deep Link:* Direct mobile URL routing (`/desk/RL-21` through `/desk/RL-24`) for fast, account-free check-in/out.
    4. *Printable QR Labels:* Generates scannable ISO/IEC 18004 SVG QR codes (`static/qr.js`) with an editable Base URL for LAN/campus testing, bilingual TR/EN instructions, outlet/accessibility icons, and the explicit notice: *"Voluntary check-in — not a reservation / Ön rezervasyon değildir, oturmak için zorunlu değildir."*
    5. *Field Audit & Activity Log:* Web form wired to `POST /api/audit/verify` and live log viewer from `GET /api/logs` so the upcoming physical audit updates the live database directly.

- **Evaluation & Communication Artifacts (`docs/`):**
  - Created `docs/Field_Audit_and_SUS_Kit.md` (physical desk/outlet/facility audit sheet, Week 6 ≥60-comparison log, 5 usability tasks, and Brooke 1996 10-item SUS scoring kit) and `docs/Follow_Up_Emails.md` (formal Library Coordinator follow-up and instructor update templates).

### 1.3 Individual Member Contributions (Week 3)
*(Per course rules, private/confidential teammate evaluation scores are submitted individually in Canvas and are excluded from this shared report.)*

| Team Member | Department | Agreed Role & Week 3 Contributions |
|---|---|---|
| **Tuna Öcal** | Computer Engineering | Software architecture lead: designed/reviewed the Python HTTP + SQLite backend (`db.py`, `server.py`), API routes, deterministic session auto-expiration, 3D model integration (`static/campus3d.js`), WCAG 2.2 AA frontend (`static/index.html`, `app.js`, `styles.css`), pure-JS QR SVG generator (`static/qr.js`), and automated test verification. |
| **Eylül Sena Altunsaray** | Industrial Engineering | Project planning & evaluation lead: coordinated Week 3 task recovery and BA015 briefing checklist, structured the ≥60-comparison occupancy accuracy log, 5 predefined usability task protocol, and Brooke (1996) SUS evaluation framework (`docs/Field_Audit_and_SUS_Kit.md`), and prepared the survey expansion push (15 → ≥25 responses). *(Note: absent from BA015 on 27 Nov due to documented medical report.)* |
| **Ceren Nur Karabulutlu** | Electrical & Electronics Eng. | Outlet & QR reliability lead: validated QR code encoding/scanning compatibility across desktop/mobile viewports, aligned electrical outlet reachability classifications (`accessible` / `difficult` / `none`) in the app and audit kit, and coordinated survey/prototype readiness checks. |
| **Emre Can Günaltay** | Mechanical Engineering | Physical QR & campus liaison lead: followed up on the Rectorate Library permission process (submitted 13 Nov with instructor signature), authored bilingual printable QR label specifications (`Voluntary check-in — not a reservation`), prepared the Library Coordinator & instructor follow-up templates (`docs/Follow_Up_Emails.md`), and defined QR placement/durability check items in the audit kit. |
| **Burak Ölçücü** | Civil Engineering | Physical accessibility & spatial layout lead: defined spatial coordinate mapping (`(x, z)`) and architectural perimeter/pathway requirements for the Rectorate Library 3D model (`FAC-ENT-1`, `FAC-RMP-1`, `FAC-ELV-1`, `FAC-WC-1`, `FAC-PTH-1`), and structured the physical accessibility verification checklist for the on-site field audit. |

---

## 2. SDG 10 – Target 10.2 Alignment, Activities, and Project-Level Evidence

- **Primary SDG & Target:** **SDG 10 – Reduced Inequalities**, **Target 10.2** (*Social, Economic, and Political Inclusion*).
- **Scope Clarification:** Consistent with our Final Proposal, StudySpot does not claim to measure the official UN SDG Indicator 10.2.1 or eliminate physical architectural barriers on campus. Instead, it reduces **informational barriers** that restrict independent use of shared campus study facilities for students with mobility or visual limitations, commuters, and working students.

| Proposal SDG 10.2 Activity Pillar | Completed Week 3 Prototype Activities | Project-Level Measures & Current Evidence |
|---|---|---|
| **1. Accessible Campus Information** | Implemented 3D and structured text representations for 5 key accessibility features (`FAC-ENT-1`, `FAC-RMP-1`, `FAC-ELV-1`, `FAC-WC-1`, `FAC-PTH-1`) and wheelchair/outlet metadata for `RL-21`–`RL-24` (highlighting Seat 24 `RL-24` as the designated accessible area on Table M-03), strictly flagged `Pending On-Site Verification` until physically measured. | **Measure:** 100% of displayed facilities & outlets verified on-site before fair; unassisted task success (Tasks 1–4) ≥ 80%.<br>**Week 3 Evidence:** Facility data schema in `db.py`, 3D step-free pathway rendering in `campus3d.js`, and ready-to-use physical audit form in `docs/Field_Audit_and_SUS_Kit.md`. |
| **2. Inclusive Study Space Access** | Built QR check-in/out (`/desk/RL-21`–`RL-24`) with 30–180 min duration selection, automatic timeout sweep, and explicit tabletop power strip (`P-06` / `P-05`) reachability notes so students can assess suitability before commuting across campus. | **Measure:** ≥ 85% desk occupancy accuracy across ≥ 60 comparisons; reduced wasted trips.<br>**Week 3 Evidence:** Working check-in/out & auto-expiration endpoints, scannable bilingual QR labels (`static/qr.js`), and ≥60-row comparison protocol. |
| **3. Inclusive Digital Design** | Built WCAG 2.2 Level AA UI with full keyboard navigation, screen-reader landmarks/tables (**Accessible Text List** alternative to 3D and QR camera), High Contrast mode, Large Text toggle, and EN/TR bilingual support. | **Measure:** Average SUS score ≥ 70/100 across ≥ 20 participants (including students with accessibility needs where participation is possible); WCAG 2.2 AA check.<br>**Week 3 Evidence:** Functional non-visual HTML table view, High Contrast / Large Text / EN-TR controls in `static/index.html` & `app.js`, and Brooke (1996) SUS kit. |

---

## 3. Visual & Test Evidence Guide (For Canvas Upload & BA015 Demo)

To document Week 3 outputs in Canvas (screenshots, test results, or short video ≤ 200 MB), the prototype can be launched locally in one command:

```bash
cd studyspot-glb300
python3 server.py
```

### Recommended Visual Evidence Captures (Attach Alongside This Report in Canvas)
1. **Screenshot 1 – 3D Campus & Rectorate Library Pilot View (`http://localhost:8080`):** Shows the `AGÜ Sümer Campus` → `Rectorate Library` 3D scene (`M-01`–`M-03`, `RL-21`–`RL-24` on Table M-03 East Side, Seat 24 `♿` accessible bay, power strips `P-06`/`P-05`, step-free route, and `Pending On-Site Audit`).
2. **Screenshot 2 – WCAG 2.2 AA Accessible Text List & High Contrast / Large Text Mode:** Shows the non-visual table alternative for `RL-21`–`RL-24` and facilities with High Contrast or Large Text active.
3. **Screenshot 3 – Mobile QR Check-In Deep Link (`http://localhost:8080/desk/RL-24`):** Shows Seat 24 (`RL-24`, accessible area) checked in for 60 minutes with its live countdown timer and voluntary-use disclaimer.
4. **Screenshot 4 – Printable QR Labels Tab:** Shows the 4 generated SVG QR codes (`RL-21`–`RL-24`) with bilingual instructions, power strip references (`P-06`/`P-05`), and Base URL input.
5. **Screenshot 5 – Field Audit & Activity Log Tab:** Shows the on-site verification form and live SQLite session/audit event log.

### Automated Software Verification & Pre-Submission Checklist
- **Backend & API Unit Tests (`tests/test_api.py`):** **7 / 7 tests passed (`OK`)** via `python3 -m unittest discover -s tests -v`, covering:
  - `test_seed_state_and_academic_integrity` (4 assigned seats `RL-21`–`RL-24` on Table M-03 East Side & 5 facilities seeded as `pending_audit`, with `RL-24` flagged `wheelchair_accessible`),
  - `test_checkin_valid_and_invalid_durations_and_remaining_seconds` (30/60/90/120/180m validation and live countdown calculation),
  - `test_deterministic_auto_expiration_via_now_injection` (automatic expiration and `auto_expired` log entry),
  - `test_checkout_and_logs`, `test_audit_verify_desk_and_facility`, `test_env_var_db_override`, and `test_html_routes_static_mime_and_path_traversal_rejection` (`/`, `/desk/RL-21`, `/desk/RL-24`, MIME types, traversal rejection).
- **Frontend & QR Validation:** `node --check static/qr.js static/campus3d.js static/app.js` passed (`exit 0`), and `StudySpotQR.toSVG` generated valid `<svg>` QR codes for `http://localhost:8080/desk/RL-24`.
- **Live E2E HTTP Smoke Test:** Verified `200 OK` responses across `/`, `/desk/RL-21`, `/desk/RL-24`, `/static/*`, `/api/state`, `/api/desks/RL-21/checkin`, `/api/desks/RL-21/checkout`, `/api/audit/verify`, and `/api/logs` against an isolated temporary SQLite database.
- **Pre-Upload Browser Check:** Open `http://localhost:8080` locally prior to Canvas upload to capture the 5 screenshots above and confirm the EN/TR switch, High Contrast, Large Text, and QR check-in/out flow visually.

---

## 4. Challenges, Decisions, and Justified Changes

1. **Pilot Scope Adjustment — Assigned Table M-03 East Side Seats 21–24 vs. ~10 Desks (Justified Change):**
   - *Challenge:* Our Final Proposal (`00003233`) estimated approximately 10 pilot study desks. During our on-campus permission meeting on **12 November 2026**, the Head of the Library Department capped student pilot projects at a maximum of 5 desks, and the allocated area in the Rectorate Library study hall was narrowed to the **4 rightmost seats on Table M-03 (`RL-21`, `RL-22`, `RL-23`, `RL-24`)**, where **Seat 24 (`RL-24`)** is designated for students with disabilities and tabletop power strips **P-06** and **P-05** serve seats 21–22 and 23–24.
   - *Decision:* On **13 November 2026**, Instructor Kadir Zengin approved proceeding within the Library's reduced pilot cap. We configured the prototype specifically around the **4 assigned seats (`RL-21`–`RL-24`) on Table M-03 East Side**, highlighting `RL-24` as the accessible seat. The SQLite schema remains extensible if library approval is expanded later.
2. **Physical On-Site Audit Pending:**
   - *Challenge:* Instructor Kadir Zengin signed our permission form on **13 November 2026**, and we delivered it to the Library Coordinator the same day. While the assigned area (Table M-03 East Side, Seats 21–24 with Seat 24 as the accessible bay and power strips P-05/P-06) is defined on the floorplan, physical measurements (desk/knee clearance height, live socket testing, ramp slope, QR sticker placement) could not be completed during midterm exam week (14–25 Nov).
   - *Decision:* Following Kadir Zengin's Nov 13 guidance (*"don't wait for permission, continue your project"*), we built the complete web application mapped to `RL-21`–`RL-24` with all physical items flagged **`Pending On-Site Verification`** until the physical audit and final placement confirmation are completed.
3. **Midterm Exam Delay & Survey Target Status (Zero Fabrication):**
   - *Challenge:* Survey collection reached **15 responses as of 13 November 2026** (below the **≥ 25** proposal target), and team activity paused during midterm exams (14–25 Nov).
   - *Decision:* Rather than fabricating survey responses or physical library measurements, we honestly report `15 / 25` responses and `0 / 9` on-site verified items as of 27 Nov, and dedicate the next 7-day sprint to closing both empirical gaps.
4. **Strict Alignment to Officially Submitted Proposal (`00003233`):**
   - *Decision:* While earlier unsubmitted brainstorming drafts existed on Oct 30, the team strictly aligned the Week 3 prototype to the officially submitted Final Proposal (`GLB300Project.Proposal.Form.Final.docx`) — using **QR-only check-in/out**, a **3D campus/library model + text alternative**, **no NFC tags**, **no mmWave occupancy sensors**, and **zero hardware budget**.

---

## 5. Progress vs. Proposal Objectives & 7-Day Sprint Plan

### 5.1 Progress Against Official Proposal Objectives
| Objective / Quantitative Target (`00003233`) | Target | Status as of 27 Nov 2026 |
|---|---|---|
| Interactive 3D campus + pilot model & accessible text alternative | 1 web prototype | **Prototype Built** (Rectorate Library + Sümer Campus 3D + Accessible Text List) |
| QR check-in/check-out with automatic session expiration | Functional QR flow | **Prototype Built** (`/desk/RL-21`–`RL-24`, 30–180m durations, auto-expiry, printable SVG QR labels) |
| Pilot study desks | ~10 → **4 assigned seats (Table M-03 East)** | **4 seats (`RL-21`–`RL-24`)** on Table M-03 East Side (`RL-24` accessible area; `P-06`/`P-05` strips) |
| Initial student survey | ≥ 25 students | **In Progress: 15 / 25** (as of 13 Nov; re-launch this week) |
| On-site verification of mapped outlets & accessibility facilities | 100% verified | **Pending On-Site Audit (0% verified)** — audit sheet ready |
| Occupancy status comparisons & accuracy | ≥ 60 checks, ≥ 85% accuracy | **Scheduled for Week 6** (protocol ready in `docs/Field_Audit_and_SUS_Kit.md`) |
| Usability testing, unassisted task success & SUS score | ≥ 20 users, ≥ 80% tasks, SUS ≥ 70 | **Scheduled for Week 6** (5 tasks & Brooke 1996 SUS kit ready) |

### 5.2 7-Day Sprint Plan (27 Nov – 4 Dec 2026: Toward Project Fair Selection & Dec 25 Fair)
- **Day 1 (Fri, 27 Nov – After BA015):** Send formal follow-up email to AGÜ Kütüphane Koordinatörlüğü (and inform Kadir Zengin if Rectorate escalation is needed); re-open student survey distribution across AGÜ student channels.
- **Days 2–3 (Sat–Sun, 28–29 Nov):** Reach **≥ 25 survey responses**; compile quantitative summary (usage frequency, desk search difficulty, outlet priority, accessibility needs) led by Eylül & Ceren.
- **Days 4–5 (Mon–Tue, 30 Nov – 1 Dec):** Upon Library sticker-placement confirmation for Table M-03 East Side (`RL-21`–`RL-24`), conduct physical **Rectorate Library Field Audit** (Burak, Ceren, Emre Can): verify Seat 24 (`RL-24`) knee clearance/turning radius, test live sockets on power strips `P-06` and `P-05`, measure step-free entrance, ramp, elevator, and accessible restroom; enter verified data via the app's **Field Audit** tab and test QR scanning across iOS/Android phones.
- **Days 6–7 (Wed–Thu, 2–3 Dec):** Print and test QR label visibility/placement readiness (install only if Rectorate/Library approval is confirmed); run initial **task + SUS pilot tests** (first wave toward ≥ 20 participants) and prepare the **4 December Project Fair Selection** pitch.
- **Weeks Ahead (4 Dec – 25 Dec):** Complete ≥ 60 occupancy accuracy comparisons (target ≥ 85%) and ≥ 20 usability/SUS evaluations (target ≥ 80% task success, SUS ≥ 70), resolve identified usability/accessibility issues, and finalize the **25 December Project Fair** demonstration and final evaluation report.

---

## 6. References & Permitted AI Support Declaration

### References (APA 7th Edition)
- Brooke, J. (1996). SUS: A quick and dirty usability scale. In P. W. Jordan, B. Thomas, B. A. Weerdmeester, & A. L. McClelland (Eds.), *Usability Evaluation in Industry* (pp. 189–194). Taylor & Francis. https://doi.org/10.1201/9781498710411-35
- Kasap, C., & Levent Kasap, T. (2025). Özel Gereksinimli Üniversite Öğrencilerinin Mekânsal Erişilebilirlik Bağlamında Yaşadıkları Sorunların Belirlenmesi ve Çözüm Önerileri. *Mersin Üniversitesi Eğitim Fakültesi Dergisi*, 21(1), 69–84. https://doi.org/10.17860/mersinefd.1509576
- Prandi, C., Barricelli, B. R., Mirri, S., & Fogli, D. (2023). Accessible wayfinding and navigation: A systematic mapping study. *Universal Access in the Information Society*, 22, 185–212. https://doi.org/10.1007/s10209-021-00843-x
- United Nations. (n.d.). *Goal 10: Reduce inequality within and among countries*. https://sdgs.un.org/goals/goal10
- World Wide Web Consortium. (2024). *Web Content Accessibility Guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/

### Permitted AI Support & Team Verification Declaration
AI coding and documentation assistance was used during Week 3 to accelerate boilerplate scaffolding of the Python HTTP/SQLite prototype, pure-JavaScript 3D Canvas and QR SVG modules, WCAG 2.2 AA interface structure, and structured reporting/audit templates. **Team Verification Method:** All team members jointly reviewed the generated prototype and report against the officially submitted Final Proposal (`GLB300Project.Proposal.Form.Final.docx`) and verified every claim against primary project records (WhatsApp log dates, Canvas submission history, and Library permission paperwork). The team explicitly confirms that **zero survey responses, occupancy measurements, or physical accessibility audits were generated or fabricated by AI**: all survey figures reflect the actual 15 responses recorded by 13 November, and all prototype desks and facilities remain explicitly marked `Pending On-Site Verification` until physically audited by the team. Software behavior was verified via the automated Python `unittest` suite (`7 / 7` tests passing), JavaScript syntax and QR SVG validation (`node --check` exit `0` + V3/V4 QR output check), and an isolated end-to-end HTTP smoke test against `server.py`, followed by local browser walkthrough on `http://localhost:8080` prior to Canvas submission.
