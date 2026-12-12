# Sandip University · ERP Portal

A modern, responsive, role-based **University Enterprise Resource Planning (ERP)** web application inspired by the Sandip University digital ecosystem (Nashik & Sijoul campuses). Built with React 19 and Vite, it replaces clunky legacy college portals with an instant, accessible, mobile-ready self-service interface for **Students** and **Faculty / Staff**.

**Live Demo:** [https://satyamjha108.github.io/sandip-university-erp/](https://satyamjha108.github.io/sandip-university-erp/)

### Android Apps (.apk — Offline Installers)
- **Sandip Student App:** [Download `sandip-student-erp.apk`](https://github.com/Satyamjha108/sandip-university-erp/releases/download/v1.0.0/sandip-student-erp.apk) (~121 KB · Student-focused login & full Student Desk)
- **Sandip Faculty App:** [Download `sandip-faculty-erp.apk`](https://github.com/Satyamjha108/sandip-university-erp/releases/download/v1.0.0/sandip-faculty-erp.apk) (~121 KB · Faculty-focused login & full Faculty / Staff Desk)

---

## Screenshots & Preview

![ERP Portal Preview](assets/preview.png)

---

## Demo Credentials

The sign-in screen includes one-click **Quick Demo Access** buttons, or you can enter these credentials manually (supports Nashik & Sijoul campus selection):

| Role | Username / ID | Password |
| :--- | :--- | :--- |
| **Student** | `student` (or PRN `230105130048`) | `student123` |
| **Faculty / Staff** | `faculty` (or ID `SU-FAC-1042`) | `faculty123` |

---

## Why This UI Is Better Than Traditional Campus ERPs

| Area | Typical Legacy University ERP | Sandip University ERP Portal |
| :--- | :--- | :--- |
| **Speed & Navigation** | Full page reloads on every click, nested dropdown menus, frequent timeouts. | Instant SPA transitions, clean 6–7 item sidebar, and **`⌘K` / `Ctrl+K` Quick Jump** command palette. |
| **Mobile & Tablet UX** | Desktop-only tables that overflow or force pinch-zooming on phones. | Responsive layout with slide-over mobile drawer, `48px`-friendly tap targets, and scrollable semantic tables. |
| **Data Clarity** | Raw attendance counts (`29/40`) with no guidance. | Visual **Attendance Health Ring**, **SGPA Trend Chart**, and automatic **75% buffer math** (*can miss / must attend*). |
| **Student Planning** | Only displays historical grades after publication. | Built-in **CGPA What-If Simulator** and **T&P Placement Eligibility Checker**. |
| **Print & PDF Output** | Prints broken page chrome, menus, and sidebars behind documents. | Isolated `@media print` styling prints **only** the Hall Ticket, Fee Receipt, or Payslip cleanly. |
| **Accessibility & Theme** | Harsh light-only pages with low contrast and poor keyboard support. | System-aware **Light / Dark Mode**, native `<dialog>` modals, and keyboard-navigable tabs and sortable tables. |

---

## What's New & Key Features

### Student Self-Service Desk
- **Overview & Academic Pulse:** Live KPI cards, SVG **Attendance Health Ring**, **Semester SGPA Progression Chart** (Sem I–IV), Monday lecture timeline, quick actions, and clickable university circulars.
- **Academics & LMS:** Mon–Sat weekly timetable, course cards with syllabus progress and lecture material downloads, assignment submission workflow, and academic calendar.
- **Attendance & 75% Forecast:** Subject-wise attendance breakdown with automatic *"can miss"* / *"must attend"* 75% eligibility forecasting and **Attendance Condonation** requests.
- **Examination & What-If Simulator:** Verified **Printable Hall Ticket** with deterministic SVG QR code, Continuous Internal Assessment (**CIA**) marks table, semester-filterable **Grade Cards** with live SGPA computation, and an interactive **CGPA What-If Grade Simulator**.
- **Fees & Accounts:** Fee demand ledger, simulated online payment flow (`UPI` / `NetBanking` / `Card`), transaction history, and printable **Official Fee Receipts**.
- **Campus Life & Placement (T&P):** Campus placement drive eligibility checker (`CGPA` & backlogs) with 1-click apply, **Nashik & Sijoul Bus Routes**, weekly hostel mess menu, **Digital Hostel Gate Pass** requests, and **Central Library** book renewals.
- **Records & SandipCare:** Digital Student ID card with QR verification, editable contact profile, official document requests (Bonafide, Transcript, Migration), and **SandipCare** helpdesk ticketing.

### Faculty & Staff Desk
- **Overview & Approvals Queue:** Teaching load, student counts, pending approvals tracker, teaching schedule, and university circulars.
- **Academics & Grading:** Teaching timetable, live **Lecture Note Publisher** (syncs straight to Student LMS), and **Assignment Grading** workflow.
- **Attendance Sheet:** Multi-course selector (`CS301`, `CS305`, `CS310`, `CS399`), date & session type controls, roster filtering, and session saving.
- **Exams & CIA Marks Entry:** Exam duties schedule plus inline `CIA-1`, `CIA-2`, and `Term Work` marks entry with live totals and **Publish to Students** toggle.
- **Mentor Advisees & Approvals:** Searchable, filterable, sortable advisee directory with mentor remark logging, plus approval controls for student condonation and hostel gate-pass requests.
- **SIMBA-HRMS & Leave:** Leave balance cards (`CL`, `EL`, `OD`, `ML`), interactive leave application modal, and printable monthly **Salary Slips**.

### Cross-Role Sync & Platform Polish
- **Persistent Shared ERP Store (`localStorage`):** Actions taken as Faculty (marking attendance, publishing CIA marks, uploading notes, grading submissions, approving requests) reflect live in the Student view and persist across reloads (with a **Reset Demo Data** option in **Preferences**).
- **Quick Jump (`⌘K` / `Ctrl+K`):** Keyboard command palette to jump across modules, courses, and actions.
- **Theme Support:** System-aware **Light / Dark Mode** using CSS `color-scheme` and `light-dark()` with an explicit override in **Preferences**.
- **Print-Ready Documents:** Isolated `@media print` styling so Hall Tickets, Fee Receipts, and Payslips print cleanly without background chrome.
- **Accessible Primitives:** Native `<dialog>` modals, roving-tabindex tablists, and sortable data tables with `aria-sort` and `Intl.Collator`.

---

## Tech Stack

- **Frontend:** React 19, Vite 7, Vanilla CSS (`color-scheme`, `light-dark()`, CSS Grid/Flexbox)
- **State:** Custom `localStorage`-backed cross-role store (`src/store/useErpStore.js`)
- **Hosting:** Netlify (`netlify.toml` SPA routing + atomic deploy)

---

## Project Structure

```text
├── android/              # Android APK wrapper projects
├── data/                 # Campus seed & mock datasets
├── lib/                  # Shared backend / persistence helpers
├── netlify/              # Netlify serverless functions
├── public/               # Static public assets & APK downloads
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── data.js
│   ├── styles.css
│   ├── store/
│   │   └── useErpStore.js
│   └── components/
│       ├── CommandPalette.jsx
│       ├── FacultyDesk.jsx
│       ├── Icon.jsx
│       ├── Login.jsx
│       ├── Modal.jsx
│       ├── Portal.jsx
│       ├── SharedUI.jsx
│       ├── SortableTable.jsx
│       ├── StudentDesk.jsx
│       └── Visuals.jsx
├── index.html
├── netlify.toml
├── package.json
├── server.js
├── vite.config.js
└── LICENSE
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

> **Note:** This is an independent frontend ERP demonstration project built for educational and portfolio purposes using simulated campus data.
