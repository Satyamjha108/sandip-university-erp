import { useEffect, useId, useMemo, useState } from "react";
import { notices, university } from "../data.js";
import { useErpStore } from "../store/useErpStore.js";
import { CommandPalette } from "./CommandPalette.jsx";
import { FacultyDesk } from "./FacultyDesk.jsx";
import { Icon } from "./Icon.jsx";
import { Modal } from "./Modal.jsx";
import { initials, Pill } from "./SharedUI.jsx";
import { StudentDesk } from "./StudentDesk.jsx";

const studentNav = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "academics", label: "Academics & LMS", icon: "book" },
  { id: "attendance", label: "Attendance", icon: "calendar" },
  { id: "examination", label: "Examination", icon: "check" },
  { id: "fees", label: "Fees & Accounts", icon: "wallet" },
  { id: "campus", label: "Campus & T&P", icon: "bus" },
  { id: "records", label: "Records & Care", icon: "shield" },
];

const facultyNav = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "academics", label: "Academics & Notes", icon: "book" },
  { id: "attendance", label: "Attendance Sheet", icon: "calendar" },
  { id: "examination", label: "Exams & CIA Marks", icon: "check" },
  { id: "records", label: "Mentor & Approvals", icon: "users" },
  { id: "hrms", label: "HRMS & Leave", icon: "briefcase" },
];

function getStoredTheme() {
  try {
    const val = localStorage.getItem("color-scheme");
    return val === "light" || val === "dark" ? val : "system";
  } catch {
    return "system";
  }
}

function applyThemeMeta(mode) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = mode === "light" || mode === "dark" ? mode : "light dark";
  if (meta) meta.setAttribute("content", content);
  try {
    if (mode === "system") localStorage.removeItem("color-scheme");
    else localStorage.setItem("color-scheme", mode);
  } catch {
    // ignore
  }
}

export function Portal({ user, onSignOut }) {
  const nav = user.role === "faculty" ? facultyNav : studentNav;
  const [section, setSection] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [themeMode, setThemeMode] = useState(getStoredTheme);
  const [toast, setToast] = useState("");

  const { state, updateField, resetAll, syncBackend } = useErpStore();
  const syncLabel =
    syncBackend === "mongodb"
      ? "MongoDB Synced"
      : syncBackend === "netlify-blobs"
        ? "Live Cloud Sync"
        : "Offline Cache";

  const navId = useId();
  const pageTitle = nav.find((item) => item.id === section)?.label || "Overview";
  const campusLabel =
    university.campuses.find((c) => c.id === user.campus)?.label || "Nashik Campus";

  useEffect(() => {
    setSection("overview");
    setToast("");
    setMenuOpen(false);
  }, [user.username]);

  useEffect(() => {
    document.title = `${pageTitle} | ${university.name} ERP`;
  }, [pageTitle]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const onGlobalKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === "color-scheme") {
        const next = getStoredTheme();
        setThemeMode(next);
        applyThemeMeta(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function navigateTo(nextSection) {
    setSection(nextSection);
    setMenuOpen(false);
  }

  function handleThemeChange(mode) {
    setThemeMode(mode);
    applyThemeMeta(mode);
  }

  const commandItems = useMemo(() => {
    const base = nav.map((item) => ({
      id: `nav-${item.id}`,
      label: item.label,
      group: "Navigation",
      icon: item.icon,
      action: () => navigateTo(item.id),
    }));
    const courseItems = state.courses.map((c) => ({
      id: `course-${c.code}`,
      label: `${c.code} · ${c.name}`,
      group: "Courses & LMS",
      keywords: c.faculty,
      icon: "book",
      action: () => navigateTo("academics"),
    }));
    const extras =
      user.role === "student"
        ? [
            {
              id: "act-tp",
              label: "Placement Cell & Drives",
              group: "Campus & T&P",
              keywords: "tcs infosys capgemini jobs",
              icon: "award",
              action: () => navigateTo("campus"),
            },
            {
              id: "act-bus",
              label: "Bus Routes & Hostel Outpass",
              group: "Campus & T&P",
              keywords: "transport gate pass mess library",
              icon: "bus",
              action: () => navigateTo("campus"),
            },
            {
              id: "act-fees",
              label: "Pay Examination / Tuition Fees",
              group: "Accounts",
              keywords: "receipt ledger upi",
              icon: "wallet",
              action: () => navigateTo("fees"),
            },
          ]
        : [
            {
              id: "act-cia",
              label: "Enter & Publish CIA Marks",
              group: "Examination",
              keywords: "internal grades",
              icon: "check",
              action: () => navigateTo("examination"),
            },
            {
              id: "act-approvals",
              label: "Approve Condonations & Gate Passes",
              group: "Mentoring",
              keywords: "warden hostel leave",
              icon: "users",
              action: () => navigateTo("records"),
            },
          ];

    return [
      ...base,
      ...extras,
      ...courseItems,
      {
        id: "act-prefs",
        label: "Appearance & Theme Preferences",
        group: "Settings",
        keywords: "dark mode light system reset",
        icon: "sliders",
        action: () => setPrefsOpen(true),
      },
    ];
  }, [nav, state.courses, user.role]);

  return (
    <div className="shell">
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <aside className={menuOpen ? "sidebar open" : "sidebar"} aria-label="ERP Sidebar">
        <div className="side-brand">
          <span className="monogram" aria-hidden="true">
            SU
          </span>
          <div>
            <strong>{university.name}</strong>
            <small>{campusLabel}</small>
          </div>
          <button
            type="button"
            className="mobile-close"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="session-badge">
          <span className="dot" />
          <span>{university.session}</span>
        </div>

        <nav id={navId} aria-label="Primary">
          {nav.map((item) => {
            const isCurrent = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={isCurrent ? "nav-item active" : "nav-item"}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => navigateTo(item.id)}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="side-footer">
          <div className="side-user">
            <span className="avatar small" aria-hidden="true">
              {initials(user.name)}
            </span>
            <div>
              <strong>{user.name}</strong>
              <small className="mono">{user.role === "faculty" ? user.employeeId : user.prn}</small>
            </div>
          </div>
          <button type="button" className="sign-out" onClick={() => setPrefsOpen(true)}>
            <Icon name="sliders" />
            <span>Preferences</span>
          </button>
          <button type="button" className="sign-out" onClick={onSignOut}>
            <Icon name="logout" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {menuOpen ? (
        <div
          className="drawer-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <div className="workspace-wrap">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls={navId}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <Icon name="menu" />
            </button>
            <div>
              <p className="eyebrow">
                {user.role === "faculty" ? "Faculty & Staff Desk" : "Student Self-Service"} ·{" "}
                {campusLabel}
              </p>
              <h1 id="main-heading" tabIndex={-1}>
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="topbar-right">
            <span className="sync-chip" title="Real-time backend synchronization status">
              <span className="dot" aria-hidden="true" />
              <span>{syncLabel}</span>
            </span>

            <button
              type="button"
              className="quiet cmd-trigger"
              onClick={() => setCmdOpen(true)}
            >
              <Icon name="search" />
              <span className="cmd-text">Quick Jump</span>
              <kbd className="kbd">⌘K</kbd>
            </button>

            <button
              type="button"
              className="notif-btn"
              aria-label={`Preferences and theme`}
              onClick={() => setPrefsOpen(true)}
            >
              <Icon name="sliders" />
            </button>

            <button
              type="button"
              className="notif-btn"
              aria-label={`Notifications (${notices.length} circulars)`}
              onClick={() => setNotifOpen(true)}
            >
              <Icon name="bell" />
              <span className="notif-count">{notices.length}</span>
            </button>

            <div className="who">
              <div>
                <strong>{user.name}</strong>
                <small>{today}</small>
              </div>
              <span className="avatar" aria-hidden="true">
                {initials(user.name)}
              </span>
            </div>
          </div>
        </header>

        <main className="workspace">
          {user.role === "faculty" ? (
            <FacultyDesk
              user={user}
              section={section}
              onNavigate={navigateTo}
              courses={state.courses}
              setCourses={(v) => updateField("courses", v)}
              assignments={state.assignments}
              setAssignments={(v) => updateField("assignments", v)}
              setStudentAttendance={(v) => updateField("studentAttendance", v)}
              rosters={state.rosters}
              setRosters={(v) => updateField("rosters", v)}
              ciaMarks={state.ciaMarks}
              setCiaMarks={(v) => updateField("ciaMarks", v)}
              publishedCia={state.publishedCia}
              setPublishedCia={(v) => updateField("publishedCia", v)}
              condonations={state.condonations}
              setCondonations={(v) => updateField("condonations", v)}
              gatePasses={state.gatePasses}
              setGatePasses={(v) => updateField("gatePasses", v)}
              advisees={state.advisees}
              setAdvisees={(v) => updateField("advisees", v)}
              leaveBalances={state.leaveBalances}
              setLeaveBalances={(v) => updateField("leaveBalances", v)}
              leaveHistory={state.leaveHistory}
              setLeaveHistory={(v) => updateField("leaveHistory", v)}
              onToast={setToast}
            />
          ) : (
            <StudentDesk
              user={user}
              section={section}
              onNavigate={navigateTo}
              courses={state.courses}
              assignments={state.assignments}
              setAssignments={(v) => updateField("assignments", v)}
              studentAttendance={state.studentAttendance}
              ciaMarks={state.ciaMarks}
              publishedCia={state.publishedCia}
              condonations={state.condonations}
              setCondonations={(v) => updateField("condonations", v)}
              gatePasses={state.gatePasses}
              setGatePasses={(v) => updateField("gatePasses", v)}
              fees={state.fees}
              setFees={(v) => updateField("fees", v)}
              transactions={state.transactions}
              setTransactions={(v) => updateField("transactions", v)}
              docRequests={state.docRequests}
              setDocRequests={(v) => updateField("docRequests", v)}
              grievances={state.grievances}
              setGrievances={(v) => updateField("grievances", v)}
              drives={state.drives}
              setDrives={(v) => updateField("drives", v)}
              libraryBooks={state.libraryBooks}
              setLibraryBooks={(v) => updateField("libraryBooks", v)}
              onToast={setToast}
            />
          )}
        </main>

        {toast ? (
          <div className="toast" role="status" aria-live="polite">
            <span>{toast}</span>
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => setToast("")}
            >
              <Icon name="close" />
            </button>
          </div>
        ) : null}
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        items={commandItems}
        onSelect={(item) => item.action()}
      />

      <Modal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="University Circulars & Alerts"
        subtitle={university.name}
      >
        <div className="modal-stack">
          {notices.map((n) => (
            <article key={n.id} className="notice-card">
              <div className="panel-head compact">
                <span className="code">{n.category} · {n.date}</span>
                <Pill tone="neutral">{n.issuedBy}</Pill>
              </div>
              <h3>{n.title}</h3>
              <p className="muted-copy">{n.body}</p>
            </article>
          ))}
        </div>
      </Modal>

      <Modal
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        title="Portal Preferences"
        subtitle="Appearance & Demo Storage"
      >
        <div className="modal-stack">
          <fieldset className="switch-group">
            <legend className="input-label">Color Scheme</legend>
            <div className="radio-stack">
              {[
                { id: "system", label: "System Default (Auto)" },
                { id: "light", label: "Light Mode" },
                { id: "dark", label: "Dark Mode" },
              ].map((opt) => (
                <label key={opt.id} className="radio-card">
                  <input
                    type="radio"
                    name="themeMode"
                    value={opt.id}
                    checked={themeMode === opt.id}
                    onChange={() => handleThemeChange(opt.id)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="hint-banner">
            <strong>Persistent Cross-Role Sync</strong>
            <span className="muted-copy">
              Changes made as Faculty (attendance, CIA marks, notes, approvals) and Student (fees,
              submissions, gate passes) are saved in your browser.
            </span>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="quiet"
              onClick={() => {
                resetAll();
                setPrefsOpen(false);
                setToast("Reset all ERP demo records to initial state.");
              }}
            >
              Reset Demo Data
            </button>
            <button
              type="button"
              className="primary slim"
              onClick={() => setPrefsOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
