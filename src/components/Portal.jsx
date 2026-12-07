import { useEffect, useId, useState } from "react";
import {
  initialAdvisees,
  initialAssignments,
  initialCondonationRequests,
  initialCourseRosters,
  initialDocRequests,
  initialFacultyCIA,
  initialFees,
  initialGrievances,
  initialLeaveBalances,
  initialLeaveHistory,
  initialTransactions,
  notices,
  university,
} from "../data.js";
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
  { id: "records", label: "Records & Care", icon: "shield" },
];

const facultyNav = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "academics", label: "Academics & Notes", icon: "book" },
  { id: "attendance", label: "Attendance Sheet", icon: "calendar" },
  { id: "examination", label: "Exams & CIA Marks", icon: "check" },
  { id: "records", label: "Mentor Advisees", icon: "users" },
  { id: "hrms", label: "HRMS & Leave", icon: "briefcase" },
];

export function Portal({ user, onSignOut }) {
  const nav = user.role === "faculty" ? facultyNav : studentNav;
  const [section, setSection] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Student interactive state
  const [assignments, setAssignments] = useState(initialAssignments);
  const [condonations, setCondonations] = useState(initialCondonationRequests);
  const [fees, setFees] = useState(initialFees);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [docRequests, setDocRequests] = useState(initialDocRequests);
  const [grievances, setGrievances] = useState(initialGrievances);

  // Faculty interactive state
  const [rosters, setRosters] = useState(initialCourseRosters);
  const [ciaMarks, setCiaMarks] = useState(initialFacultyCIA);
  const [advisees, setAdvisees] = useState(initialAdvisees);
  const [leaveBalances, setLeaveBalances] = useState(initialLeaveBalances);
  const [leaveHistory, setLeaveHistory] = useState(initialLeaveHistory);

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
              rosters={rosters}
              setRosters={setRosters}
              ciaMarks={ciaMarks}
              setCiaMarks={setCiaMarks}
              advisees={advisees}
              setAdvisees={setAdvisees}
              leaveBalances={leaveBalances}
              setLeaveBalances={setLeaveBalances}
              leaveHistory={leaveHistory}
              setLeaveHistory={setLeaveHistory}
              onToast={setToast}
            />
          ) : (
            <StudentDesk
              user={user}
              section={section}
              onNavigate={navigateTo}
              assignments={assignments}
              setAssignments={setAssignments}
              condonations={condonations}
              setCondonations={setCondonations}
              fees={fees}
              setFees={setFees}
              transactions={transactions}
              setTransactions={setTransactions}
              docRequests={docRequests}
              setDocRequests={setDocRequests}
              grievances={grievances}
              setGrievances={setGrievances}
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
    </div>
  );
}
