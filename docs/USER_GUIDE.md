# SedHealthcare — User Guide

Simple steps for each kind of user: **Patient**, **Admin**, and **Pharma** staff.

- Web app: https://sedhealthcare-frontend.vercel.app (local dev: `http://localhost:5173`).
- Pharma portal: https://sedhealthcare-frontend.vercel.app/pharma/login (local dev: `/pharma/login`).

---

## Patient

### Log in (OTP)
1. Open the app. Enter your 10-digit mobile number.
2. Tap **Send OTP**.
3. Enter the 6-digit code. **Demo app: ask the owner for the test OTP** (it is a fixed demo code, not sent by SMS).
4. Tap **Verify & Continue**. You land on your dashboard.

### Find a doctor
1. Open **Doctors**.
2. Browse or search the list.
3. Tap a doctor to see details.

### Book an appointment
1. From a doctor, tap **Book**.
2. Pick a date and time slot.
3. Confirm. The appointment shows under **Appointments**.

### Lab tests
1. Open **Lab Tests**.
2. Choose a test and follow the steps to request it.
3. Track status under **Lab Tests**.

### Pharmacy
1. Open **Pharmacy**.
2. Browse medicines and add what you need.
3. Follow the steps to place the order.

### Account
1. Open **Account**.
2. View and update your profile details.
3. Sign out from here when done.

---

## Admin

### Log in
1. Open the admin login page.
2. Enter the admin mobile number and tap **Send Verification Code**.
3. Enter the 6-digit code and continue. **Demo app: ask the owner for the test OTP** (fixed demo code, not sent by SMS).

### What an Admin can manage
- **Doctors** — add, edit, and manage doctor profiles.
- **Appointments** — view and manage patient appointments.
- **Lab tests** — manage lab test catalogue and requests.
- **Pharmacy** — manage medicines and orders.
- **Dashboard** — see overall counts and activity.

---

## Pharma (GxP portal)

### Log in
1. Open https://sedhealthcare-frontend.vercel.app/pharma/login (local dev: `/pharma/login`).
2. Enter your **username** (e.g. `qa1`) and **password**.
3. Tap **Sign in**.

Sessions time out after a period of inactivity, and accounts lock after repeated failed
logins. Your role decides which actions you can take; a blocked action shows a clear message.

### Menus

| Menu | What it is for |
|---|---|
| **Dashboard** | Overview of batches, alerts and open items. |
| **Batches / eBMR** | Create and track batches, line clearance, granulation, yield, and the electronic batch record. |
| **Deviations & CAPA** | Raise and track deviations and corrective/preventive actions. Open Critical/Major items block release. |
| **Lab / QC** | Enter assay and QC results against market specs; see OOS and OOT flags. |
| **Equipment** | Equipment status and calibration; overdue items are blocked. |
| **Products** | Product rules (e.g. impurity limits, solvents, CoA retest dates). |
| **Stability** | Stability study timepoints and pull schedule by market. |
| **Packaging** | Packaging and serialization; line variance locks release. |
| **Clinical** | Site activation gating and safety-event deadline timers/export. |
| **Regulatory** | Regulatory document checks and licence routing; serial/XML export. |
| **Data Import** | Import instrument CSV/XML with checksum; tampered files are quarantined. |
| **Audit Trail** | Read-only record of every change (who, server time, old → new, reason). Cannot be edited or deleted. |
| **Master Data** | (Admin/QA) Manage reference standards and media fills. |
| **Admin Console** | (Admin) One view of users and master data with live counts. |
| **Users** | (Admin) Manage pharma users — unlock, deactivate/reactivate, reset password. |

### Pharma test users

Demo accounts for testing. Each has a role that limits what it can do.

| Username | Role | What they can do |
|---|---|---|
| `qa1` | QA Approver | Approve/review, close deviations & CAPA, release batches, master data. |
| `qa2` | QA Approver | Same as `qa1`; second QA for dual sign-off and anti-self-approval tests. |
| `analyst1` | Analyst | Enter lab/QC results, yield, raise deviations. |
| `analyst2` | Analyst | Same as `analyst1`; second analyst for multi-user flows. |
| `prod1` | Production | Create batches, line clearance, granulation, filling. |
| `reg1` | Regulatory | Regulatory documents, clinical gating, serial/XML export. |
| `admin1` | Admin | Manage pharma users (unlock, deactivate/reactivate, reset password), master data, and the Admin Console. Not a superuser for domain actions: batch release, e-signatures and the other GxP steps still follow their own role rules. |
| `locktest` | Analyst | Dedicated account for the account-lockout test. |

**Passwords:** Live: ask the owner. Set with `PHARMA_SEED_PASSWORD` when seeding.
(A fixed default is used for **local development only**.)
