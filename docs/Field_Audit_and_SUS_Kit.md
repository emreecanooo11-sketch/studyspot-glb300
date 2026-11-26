# StudySpot – Field Audit, Occupancy Log & SUS Evaluation Kit
# StudySpot – Saha Denetimi, Doluluk Karşılaştırma ve SUS Değerlendirme Seti

**Pilot Area / Pilot Alan:** Rectorate Library (Rektörlük Kütüphanesi) – Table M-03 East Side (Seats 21–24; Seat 24 Designated Accessible Area) – AGÜ Sümer Campus  
**Scope / Kapsam:** 4 Assigned Pilot Seats (`RL-21` – `RL-24`, Power Strips `P-06` & `P-05`) & 5 Accessibility Facilities (`FAC-ENT-1`, `FAC-RMP-1`, `FAC-ELV-1`, `FAC-WC-1`, `FAC-PTH-1`)  
**Alignment / Uyum:** GLB 300 Final Proposal (`GLB300Project.Proposal.Form.Final.docx`) — 100% on-site verification of mapped outlets/facilities, ≥60 occupancy comparisons (target ≥85% accuracy), ≥20 usability participants, 5 predefined tasks (target ≥80% unassisted success), Brooke (1996) SUS (target ≥70/100).

> **Important Rule / Önemli Kural:** Do **NOT** mark any desk or facility as `Verified On-Site` in the web application until the corresponding row below is physically observed, measured, and signed by a team member.  
> Gerçek saha gözlemi ve ölçümü yapılıp imzalanmadan web uygulamasında hiçbir öğeyi `Verified On-Site` durumuna geçirmeyin.

---

## Part 1: Rectorate Library On-Site Desk Audit Sheet (`RL-21` – `RL-24`, Table M-03 East Side)
**Assigned Leads / Sorumlular:** Burak Ölçücü (Civil Eng. – spatial layout & clearance), Ceren Nur Karabulutlu (EEE – electrical outlets & QR scan reliability), Emre Can Günaltay (Mechanical Eng. – QR label placement & durability)

**Audit Date / Tarih:** `____ / ____ / 2026` &nbsp;&nbsp; **Auditors / Denetçiler:** `____________________________`

| Prototype ID | Assigned Library Seat & Power Strip (Masa M-03 Doğu) | Floorplan Coords `(x, z)` (m) | Desk Height & Knee Clearance ≥70 cm? (Yükseklik / Tekerlekli Sandalye Uygunluğu) | Nearby Power Outlet? (`Yes`/`No`) | Outlet Reachability (`accessible` / `difficult` / `none`) | QR Placement Height & Scan Distance (cm) (Wheelchair reachable?) | Notes / Observations (Notlar) | Update Entered in `/api/audit/verify`? |
|---|---|---|---|---|---|---|---|---|
| **RL-21** | Table M-03 · Seat 21 (North/Window End · Strip **P-06**) | `(4.65, -2.4)` | `[ ] Yes  [ ] No` (___ cm) | `[ ] Yes [ ] No` | | | | `[ ] Yes` |
| **RL-22** | Table M-03 · Seat 22 (Upper-Mid · Strip **P-06**) | `(4.65, -1.05)` | `[ ] Yes  [ ] No` (___ cm) | `[ ] Yes [ ] No` | | | | `[ ] Yes` |
| **RL-23** | Table M-03 · Seat 23 (Lower-Mid · Strip **P-05**) | `(4.65, 0.3)` | `[ ] Yes  [ ] No` (___ cm) | `[ ] Yes [ ] No` | | | | `[ ] Yes` |
| **RL-24** | Table M-03 · **Seat 24 — Designated Accessible Area** (South/Entrance End · Strip **P-05**) | `(4.65, 1.65)` | `[ ] Yes  [ ] No` (___ cm) | `[ ] Yes [ ] No` | | | | `[ ] Yes` |

**Outlet Reachability Definitions (Priz Erişilebilirlik Tanımları):**
- `accessible`: Directly at desk surface or wall edge reachable from a seated/wheelchair position without crawling under the table.
- `difficult`: Under-desk floor box, behind heavy furniture, or requires bending/reaching across obstacles.
- `none`: No functional/visible outlet within practical reach (~1.5 m) of the desk.

---

## Part 2: Accessibility Facilities Verification Sheet (Erişilebilirlik Tesisleri Denetimi)
**Assigned Lead / Sorumlu:** Burak Ölçücü (Civil Eng.), supported by Ceren Nur Karabulutlu & Emre Can Günaltay

| Facility ID | Facility Type / Tesis Türü | Building & Floor / Konum | Floorplan Coords `(x, z)` | Step-Free / Accessible Verified? | Key Physical Checks (Slope, Door Width, Signage, Obstacles) | Status (`verified` / `pending_audit`) | Verifier & Date |
|---|---|---|---|---|---|---|---|
| **FAC-ENT-1** | Step-Free Main Entrance (Engelsiz Ana Giriş) | Rectorate Library | `( , )` | `[ ] Yes  [ ] No` | Threshold ≤2 cm? Clear door width ≥85–90 cm? Automatic/easy handle? | | |
| **FAC-RMP-1** | Entrance Ramp (Giriş Rampası) | Rectorate Library | `( , )` | `[ ] Yes  [ ] No` | Handrails present? Non-slip surface? Estimated slope / landing clear? | | |
| **FAC-ELV-1** | Elevator (Asansör) | Rectorate Library | `( , )` | `[ ] Yes  [ ] No` | Operational? Cabin width/depth adequate for wheelchair? Tactile/audible buttons? | | |
| **FAC-WC-1** | Accessible Restroom (Erişilebilir Tuvalet) | Rectorate Library | `( , )` | `[ ] Yes  [ ] No` | Unlocked/open during library hours? Grab bars? Clear turning space? Sink clearance? | | |
| **FAC-PTH-1** | Step-Free Study Zone Pathway (Engelsiz Çalışma Alanı Rotası) | Rectorate Library | `(2.6, 3.2)` | `[ ] Yes  [ ] No` | Unobstructed aisle width ≥90–120 cm between Study Area Entrance/Circulation Area and Table M-03 East Side (`RL-21`–`RL-24`, especially Seat 24 `RL-24`)? | | |

---

## Part 3: Week 6 Occupancy Reporting Accuracy Log (≥60 Comparisons)
**Assigned Coordinator / Sorumlu:** Eylül Sena Altunsaray (Industrial Eng.)  
**Target / Hedef:** Minimum **60** desk-level comparisons between StudySpot reported status and physical observation; achieve **≥85%** accuracy (`Matches / Total Comparisons × 100 ≥ 85%`).

**Instructions:** At varied times (morning, midday peak, afternoon), record the desk status shown on StudySpot *before* looking closely at the physical desk, then verify whether a student is physically sitting/studying there (or belongings are actively occupying it).

| # | Date & Time | Observer | Desk ID | StudySpot Status (`Available` / `Occupied`) | Physical Observation (`Vacant` / `Occupied`) | Match? (`Y` / `N`) | Discrepancy Reason (e.g., forgot check-in, forgot check-out, expired early) |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |
| ... | *(Expand sheet to ≥60 rows across pilot observation rounds)* | | | | | | |

**Summary Calculation:**  
- Total Comparisons (`N ≥ 60`): `______`  
- Total Matches (`M`): `______`  
- **Accuracy (`M / N × 100`):** `______ %` *(Target: ≥ 85%)*

---

## Part 4: Usability Testing – 5 Predefined User Tasks (≥20 Participants)
**Assigned Coordinator / Sorumlu:** Eylül Sena Altunsaray (Industrial Eng.), all members facilitate  
**Target / Hedef:** ≥20 participants (including students with accessibility needs where participation is possible); **≥80%** unassisted task completion rate across predefined tasks.

**Protocol:** Give the participant the StudySpot web app URL on a phone or laptop **without** telling them which buttons to click. Mark `Success (Unassisted) = Yes` only if they reach the correct information or complete the action independently without verbal hints.

| Task # | Task Prompt (EN / TR) | Success Criteria (Başarı Kriteri) |
|---|---|---|
| **Task 1** | *Find an available and wheelchair-accessible study desk.* / *Boş ve tekerlekli sandalye erişimine uygun bir çalışma masası bulun.* | Participant identifies Seat 24 (`RL-24`) marked `Available` + `Wheelchair Accessible ♿` (via 3D map filter or Accessible Text List). |
| **Task 2** | *Locate a verified accessible restroom in the pilot area.* / *Pilot alandaki doğrulanmış erişilebilir tuvaleti bulun.* | Participant locates `FAC-WC-1` (Accessible Restroom) and reads its accessibility/verification status. |
| **Task 3** | *Identify an appropriate entrance and step-free pathway to the study area.* / *Çalışma alanına giden uygun girişi ve engelsiz rotayı belirleyin.* | Participant identifies `FAC-ENT-1` / `FAC-RMP-1` and `FAC-PTH-1` (step-free pathway to Table M-03 / Seat 24) using the 3D map or text list. |
| **Task 4** | *Find a study desk that has a nearby electrical outlet.* / *Yakınında elektrik prizi bulunan bir çalışma masası bulun.* | Participant identifies a seat on Table M-03 (`RL-21`–`RL-24`) with `Outlet ⚡` (Power Strip `P-06` or `P-05`) and checks its reachability note. |
| **Task 5** | *Complete a QR-based check-in and check-out for a pilot desk.* / *Bir pilot masa için QR tabanlı giriş (check-in) ve çıkış (check-out) işlemini tamamlayın.* | Participant opens the desk QR view (`/desk/RL-21`–`/desk/RL-24`), checks in with a duration, confirms status turns `Occupied`, and checks out back to `Available`. |

### Participant Task Recording Table (1 Row per Participant, P01–P20+)

| Participant ID | Accessibility Need / Screen Reader / Mobile vs. Desktop | Task 1 (Y/N, sec) | Task 2 (Y/N, sec) | Task 3 (Y/N, sec) | Task 4 (Y/N, sec) | Task 5 (Y/N, sec) | Encountered Difficulties / Qualitative Feedback |
|---|---|---|---|---|---|---|---|
| **P01** | | | | | | | |
| **P02** | | | | | | | |
| *(Repeat through P20+)* | | | | | | | |

---

## Part 5: System Usability Scale (SUS) Questionnaire & Scoring Kit (Brooke, 1996)
**Target / Hedef:** Average SUS Score **≥ 70 / 100** across ≥ 20 participants.

**Scale / Ölçek:** `1 = Strongly Disagree (Kesinlikle Katılmıyorum)` ... `5 = Strongly Agree (Kesinlikle Katılıyorum)`

| # | Statement (English – Brooke, 1996) | Türkçe İfade (Referans Çeviri) | Score (1–5) |
|---|---|---|---|
| **1** | I think that I would like to use this system frequently. | Bu sistemi sık sık kullanmak isteyeceğimi düşünüyorum. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **2** | I found the system unnecessarily complex. | Sistemi gereksiz derecede karmaşık buldum. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **3** | I thought the system was easy to use. | Sistemin kullanımının kolay olduğunu düşündüm. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **4** | I think that I would need the support of a technical person to be able to use this system. | Bu sistemi kullanabilmek için teknik bir kişinin desteğine ihtiyaç duyacağımı düşünüyorum. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **5** | I found the various functions in this system were well integrated. | Sistemdeki çeşitli işlevlerin birbiriyle iyi bütünleştiğini gördüm. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **6** | I thought there was too much inconsistency in this system. | Sistemde çok fazla tutarsızlık olduğunu düşündüm. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **7** | I would imagine that most people would learn to use this system very quickly. | Çoğu insanın bu sistemi çok hızlı öğreneceğini tahmin ediyorum. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **8** | I found the system very cumbersome to use. | Sistemi kullanmayı çok zahmetli/kullanışsız buldum. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **9** | I felt very confident using the system. | Sistemi kullanırken kendimi çok güvende/rahat hissettim. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |
| **10** | I needed to learn a lot of things before I could get going with this system. | Bu sistemi kullanmaya başlamadan önce çok fazla şey öğrenmem gerekti. | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]` |

### Exact SUS Scoring Formula (Brooke, 1996)
1. For **odd-numbered items (1, 3, 5, 7, 9)**: score contribution is `(Item Score − 1)`.
2. For **even-numbered items (2, 4, 6, 8, 10)**: score contribution is `(5 − Item Score)`.
3. Sum all 10 contributions (`0` to `40`), then multiply by **`2.5`** to get the participant's SUS score (`0` to `100`):
   $$\text{SUS} = \big((Q_1 + Q_3 + Q_5 + Q_7 + Q_9 - 5) + (25 - Q_2 - Q_4 - Q_6 - Q_8 - Q_{10})\big) \times 2.5$$
4. Compute the mean SUS score across all participants (`N ≥ 20`) and compare against the **≥ 70 / 100** benchmark.

**Additional Feedback Questions (Proposal Section 7):**
1. How clear and useful was the **accessibility information** (entrances, ramps, elevators, accessible restrooms, step-free route)? (`1–5` + comment)
2. How clear and useful was the **electrical outlet location & reachability** information? (`1–5` + comment)
3. What single improvement would make StudySpot easier to use before the GLB 300 Project Fair?

---

### Reference
Brooke, J. (1996). SUS: A quick and dirty usability scale. In P. W. Jordan, B. Thomas, B. A. Weerdmeester, & A. L. McClelland (Eds.), *Usability Evaluation in Industry* (pp. 189–194). Taylor & Francis. https://doi.org/10.1201/9781498710411-35
