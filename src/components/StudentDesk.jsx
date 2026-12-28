import { useId, useMemo, useState } from "react";
import {
  academicCalendar,
  attendanceForecast,
  campusDetails,
  formatINR,
  gradePointsMap,
  initialOtherCIA,
  notices,
  overallAttendance,
  percent,
  results,
  semesterHistory,
  studentExams,
  studentWeek,
  university,
} from "../data.js";
import { Icon } from "./Icon.jsx";
import { Modal } from "./Modal.jsx";
import { initials, Pill, Stat, TabBar, WeekTable } from "./SharedUI.jsx";
import { SortableTable } from "./SortableTable.jsx";
import { AttendanceRing, QrCodeSvg, SgpaChart } from "./Visuals.jsx";

export function StudentDesk({
  user,
  section,
  onNavigate,
  courses,
  assignments,
  setAssignments,
  studentAttendance,
  ciaMarks,
  publishedCia,
  condonations,
  setCondonations,
  gatePasses,
  setGatePasses,
  fees,
  setFees,
  transactions,
  setTransactions,
  docRequests,
  setDocRequests,
  grievances,
  setGrievances,
  drives,
  setDrives,
  libraryBooks,
  setLibraryBooks,
  onToast,
}) {
  const [acadTab, setAcadTab] = useState("timetable");
  const [examTab, setExamTab] = useState("schedule");
  const [campusTab, setCampusTab] = useState("placement");
  const [semFilter, setSemFilter] = useState("All");

  // SGPA What-If Predictor state (for 5 Sem V courses)
  const [predictedGrades, setPredictedGrades] = useState({
    CS301: 9,
    CS305: 8,
    CS310: 9,
    CS318: 8,
    HS304: 9,
  });

  // Modals state
  const [activeNotice, setActiveNotice] = useState(null);
  const [submitTarget, setSubmitTarget] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [condonationOpen, setCondonationOpen] = useState(false);
  const [condCourse, setCondCourse] = useState("CS305 · Operating Systems");
  const [condDates, setCondDates] = useState("");
  const [condClasses, setCondClasses] = useState("2");
  const [condReason, setCondReason] = useState("");
  const [hallTicketOpen, setHallTicketOpen] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [payMode, setPayMode] = useState("UPI");
  const [receiptTarget, setReceiptTarget] = useState(null);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docType, setDocType] = useState("Bonafide Certificate");
  const [grievanceOpen, setGrievanceOpen] = useState(false);
  const [grievanceCat, setGrievanceCat] = useState("Academics & LMS");
  const [grievanceSub, setGrievanceSub] = useState("");
  const [gatePassOpen, setGatePassOpen] = useState(false);
  const [gpDestination, setGpDestination] = useState("");
  const [gpOut, setGpOut] = useState("");
  const [gpReturn, setGpReturn] = useState("");
  const [contactOpen, setContactOpen] = useState(false);
  const [phone, setPhone] = useState(user.phone);

  const cid = useId();
  const attendance = overallAttendance(studentAttendance);
  const lowSubjects = studentAttendance.filter((row) => percent(row.attended, row.held) < 75);
  const totalFee = fees.reduce((sum, f) => sum + f.amount, 0);
  const paidFee = fees.reduce((sum, f) => sum + f.paid, 0);
  const dueFee = totalFee - paidFee;
  const pendingAssignments = assignments.filter((a) => a.status === "Pending");

  const campusKey = user.campus === "sijoul" ? "sijoul" : "nashik";
  const campusLabel =
    university.campuses.find((c) => c.id === campusKey)?.label || "Nashik Campus";
  const activeCampusData = campusDetails[campusKey];

  // Combine faculty-managed CIA marks for Arjun Mehta (230105130048) with other courses
  const studentCiaRows = useMemo(() => {
    const synced = ["CS301", "CS305"].map((code) => {
      const courseMeta = courses.find((c) => c.code === code);
      const row = (ciaMarks[code] || []).find((s) => s.roll === user.prn);
      const isPublished = publishedCia[code] !== false;
      return {
        code,
        name: courseMeta?.name || code,
        cia1: isPublished && row ? row.cia1 : 0,
        cia2: isPublished && row ? row.cia2 : 0,
        tw: isPublished && row ? row.tw : 0,
        max: 50,
        status: isPublished ? "Published" : "Pending Faculty",
      };
    });
    const others = initialOtherCIA.map((c) => ({ ...c, status: "Published" }));
    return [...synced, ...others];
  }, [ciaMarks, publishedCia, courses, user.prn]);

  // Overview
  if (section === "overview") {
    return (
      <div className="stack">
        <div className="stat-grid">
          <Stat
            label="Overall Attendance"
            value={`${attendance}%`}
            hint={lowSubjects.length ? `${lowSubjects.length} subject below 75%` : "All subjects above 75%"}
            tone={lowSubjects.length ? "warn" : "good"}
          />
          <Stat label="Cumulative CGPA" value={user.cgpa} hint={`${user.completedCredits} credits · 0 backlogs`} />
          <Stat label="Next Examination" value="12 Dec" hint={studentExams[0].name} />
          <Stat
            label="Fee Balance Due"
            value={dueFee > 0 ? formatINR(dueFee) : "Cleared"}
            hint={dueFee > 0 ? "Due 10 Dec 2026" : "2026–27 Odd Sem"}
            tone={dueFee > 0 ? "warn" : "good"}
          />
        </div>

        <div className="split">
          <article className="panel visual-panel">
            <div className="panel-head compact">
              <div>
                <h2>Academic Pulse</h2>
                <p className="muted-copy">Attendance health & semester SGPA trajectory</p>
              </div>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setExamTab("predictor");
                  onNavigate("examination");
                }}
              >
                CGPA Predictor →
              </button>
            </div>
            <div className="pulse-grid">
              <div className="pulse-ring-box">
                <AttendanceRing value={attendance} />
                <div className="pulse-meta">
                  <strong>{lowSubjects.length ? `${lowSubjects[0].code} at ${percent(lowSubjects[0].attended, lowSubjects[0].held)}%` : "All Clear"}</strong>
                  <small>{lowSubjects.length ? "Needs attention before 10 Dec" : "Eligible for End-Term Exams"}</small>
                </div>
              </div>
              <div className="pulse-chart-box">
                <SgpaChart data={semesterHistory} />
              </div>
            </div>
          </article>

          <article className="panel">
            <div className="panel-head compact">
              <h2>Quick Actions</h2>
              <span className="pill neutral">{pendingAssignments.length} tasks due</span>
            </div>
            <div className="quick-grid">
              <button type="button" className="quick-tile" onClick={() => setHallTicketOpen(true)}>
                <Icon name="printer" />
                <div>
                  <strong>Hall Ticket</strong>
                  <small>Winter 2026 PDF & QR</small>
                </div>
              </button>
              <button type="button" className="quick-tile" onClick={() => onNavigate("fees")}>
                <Icon name="wallet" />
                <div>
                  <strong>{dueFee > 0 ? "Pay Fees" : "Fee Receipts"}</strong>
                  <small>{dueFee > 0 ? `${formatINR(dueFee)} pending` : "All dues cleared"}</small>
                </div>
              </button>
              <button
                type="button"
                className="quick-tile"
                onClick={() => {
                  setAcadTab("assignments");
                  onNavigate("academics");
                }}
              >
                <Icon name="book" />
                <div>
                  <strong>Assignments</strong>
                  <small>{pendingAssignments.length} pending upload</small>
                </div>
              </button>
              <button type="button" className="quick-tile" onClick={() => onNavigate("campus")}>
                <Icon name="bus" />
                <div>
                  <strong>Campus & T&P</strong>
                  <small>Bus, Hostel, Placement</small>
                </div>
              </button>
            </div>
          </article>
        </div>

        <div className="split">
          <article className="panel">
            <div className="panel-head compact">
              <h2>Monday Lecture Schedule</h2>
              <button type="button" className="text-link" onClick={() => onNavigate("academics")}>
                Full timetable
              </button>
            </div>
            <ul className="plain-list" role="list">
              {studentWeek
                .filter((item) => item.day === "Mon")
                .map((item, idx) => (
                  <li key={`${item.time}-${item.code}`}>
                    <strong className="mono">{item.time}</strong>
                    <span>
                      <span className="code">{item.code}</span> {item.name}
                      {idx === 0 ? <Pill tone="good">Next Class</Pill> : null}
                      <small>{item.room}</small>
                    </span>
                  </li>
                ))}
            </ul>
          </article>

          <article className="panel">
            <div className="panel-head compact">
              <h2>University Circulars</h2>
              <span className="pill neutral">{notices.length} New</span>
            </div>
            <ul className="plain-list notes" role="list">
              {notices.map((notice) => (
                <li key={notice.id}>
                  <button
                    type="button"
                    className="notice-btn"
                    onClick={() => setActiveNotice(notice)}
                  >
                    <span className="notice-meta">
                      <span className="code">{notice.category}</span>
                      <small>{notice.date}</small>
                    </span>
                    <strong>{notice.title}</strong>
                    <span>{notice.summary}</span>
                  </button>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <NoticeModal notice={activeNotice} onClose={() => setActiveNotice(null)} />
        <HallTicketModal
          open={hallTicketOpen}
          onClose={() => setHallTicketOpen(false)}
          user={user}
          campusLabel={campusLabel}
          examCenter={activeCampusData.examCenter}
        />
      </div>
    );
  }

  // Academics & LMS
  if (section === "academics") {
    const tabs = [
      { id: "timetable", label: "Weekly Timetable" },
      { id: "courses", label: `Courses & Notes (${courses.length})` },
      { id: "assignments", label: `Assignments (${pendingAssignments.length} Pending)` },
      { id: "calendar", label: "Academic Calendar" },
    ];

    return (
      <div className="stack">
        <TabBar tabs={tabs} active={acadTab} onChange={setAcadTab} label="Academic modules" />

        {acadTab === "timetable" ? (
          <WeekTable entries={studentWeek} caption="Semester V Weekly Timetable" activeDay="Mon" />
        ) : null}

        {acadTab === "courses" ? (
          <div className="card-grid two-col">
            {courses.map((course) => (
              <article key={course.code} className="panel course-card">
                <div className="panel-head compact">
                  <span className="code">{course.code}</span>
                  <Pill tone="neutral">{course.credits} Credits · {course.type}</Pill>
                </div>
                <h3>{course.name}</h3>
                <p className="muted-copy">
                  {course.faculty} · {course.room}
                </p>
                <div className="progress-block">
                  <div className="progress-label">
                    <span>Syllabus covered</span>
                    <strong>{course.syllabusProgress}%</strong>
                  </div>
                  <div className="track" aria-hidden="true">
                    <span style={{ width: `${course.syllabusProgress}%` }} />
                  </div>
                </div>
                <div className="materials">
                  <p className="field-label">Lecture Materials ({course.materials.length})</p>
                  <ul className="material-list" role="list">
                    {course.materials.map((mat) => (
                      <li key={mat.title}>
                        <div>
                          <strong>{mat.title}</strong>
                          <small>{mat.type} · Updated {mat.updated}</small>
                        </div>
                        <button
                          type="button"
                          className="quiet small-btn"
                          onClick={() => onToast(`Downloaded "${mat.title}" (${course.code})`)}
                        >
                          Download
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        {acadTab === "assignments" ? (
          <div className="stack">
            {assignments.map((asg) => (
              <article key={asg.id} className="list-row">
                <div>
                  <span className="code">{asg.courseCode} · {asg.courseName}</span>
                  <h3>{asg.title}</h3>
                  <p>
                    Due {asg.due} · Max {asg.maxMarks} marks
                    {asg.submittedAt ? ` · Submitted ${asg.submittedAt}` : ""}
                  </p>
                  {asg.submissionNote ? (
                    <small className="mono">Attachment / Link: {asg.submissionNote}</small>
                  ) : null}
                </div>
                <div className="button-row">
                  <Pill
                    tone={
                      asg.status === "Graded"
                        ? "good"
                        : asg.status === "Submitted"
                        ? "neutral"
                        : "warn"
                    }
                  >
                    {asg.status === "Graded" ? `Graded · ${asg.score}/${asg.maxMarks}` : asg.status}
                  </Pill>
                  {asg.status === "Pending" ? (
                    <button
                      type="button"
                      className="primary slim"
                      onClick={() => {
                        setSubmitTarget(asg);
                        setSubmissionText("");
                      }}
                    >
                      Submit
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : null}

        {acadTab === "calendar" ? (
          <article className="panel">
            <h2>Academic Calendar · 2026–27</h2>
            <div className="stack compact-stack">
              {academicCalendar.map((item) => (
                <div key={item.date + item.event} className="sub-row">
                  <div>
                    <span className="code">{item.date}</span>
                    <strong>{item.event}</strong>
                  </div>
                  <Pill tone={item.tag === "Deadline" ? "warn" : "neutral"}>{item.tag}</Pill>
                </div>
              ))}
            </div>
          </article>
        ) : null}

        <Modal
          open={Boolean(submitTarget)}
          onClose={() => setSubmitTarget(null)}
          title={submitTarget?.title || "Submit Assignment"}
          subtitle={submitTarget ? `${submitTarget.courseCode} · Due ${submitTarget.due}` : ""}
        >
          <form
            className="modal-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!submissionText.trim()) return;
              setAssignments((prev) =>
                prev.map((item) =>
                  item.id === submitTarget.id
                    ? {
                        ...item,
                        status: "Submitted",
                        submissionNote: submissionText.trim(),
                        submittedAt: "07 Dec 2026",
                      }
                    : item
                )
              );
              onToast(`Submitted assignment for ${submitTarget.courseCode}`);
              setSubmitTarget(null);
            }}
          >
            <div className="input-group">
              <label htmlFor={`${cid}-sub`} className="input-label">
                Submission File Name or GitHub / Drive Link <span aria-hidden="true">*</span>
              </label>
              <div className="field">
                <Icon name="fileText" />
                <input
                  id={`${cid}-sub`}
                  type="text"
                  autoFocus
                  required
                  placeholder="e.g. Lab4_Dijkstra_230105130048.pdf or GitHub URL"
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="quiet" onClick={() => setSubmitTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="primary slim">
                Upload & Submit
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Attendance
  if (section === "attendance") {
    return (
      <div className="stack">
        <div className="stat-grid three">
          <Stat
            label="Overall Attendance"
            value={`${attendance}%`}
            hint="Minimum 75% required for End-Term"
            tone={attendance >= 75 ? "good" : "warn"}
          />
          <Stat
            label="Subjects Below 75%"
            value={String(lowSubjects.length)}
            hint={lowSubjects.length ? lowSubjects.map((s) => s.code).join(", ") : "None"}
            tone={lowSubjects.length ? "warn" : "good"}
          />
          <Stat
            label="Condonation Requests"
            value={String(condonations.length)}
            hint="Synced with Faculty Mentor"
          />
        </div>

        <article className="panel-head">
          <div>
            <h2>Subject-wise Attendance & 75% Forecast</h2>
            <p>Live attendance updated automatically whenever Faculty saves a session sheet.</p>
          </div>
          <button
            type="button"
            className="primary slim"
            onClick={() => setCondonationOpen(true)}
          >
            <Icon name="plus" />
            Apply Condonation
          </button>
        </article>

        <div className="stack">
          {studentAttendance.map((row) => {
            const value = percent(row.attended, row.held);
            const forecast = attendanceForecast(row.attended, row.held);
            return (
              <article key={row.code} className="meter">
                <div className="meter-top">
                  <div>
                    <span className="code">{row.code} · {row.type}</span>
                    <h3>{row.name}</h3>
                  </div>
                  <div className="meter-right">
                    <strong>{value}%</strong>
                    <Pill tone={forecast.ok ? "good" : "warn"}>{forecast.message}</Pill>
                  </div>
                </div>
                <div className="track" aria-hidden="true">
                  <span style={{ width: `${value}%` }} data-low={value < 75} />
                </div>
                <small className="muted-copy">
                  Attended {row.attended} of {row.held} held classes
                </small>
              </article>
            );
          })}
        </div>

        <article className="panel">
          <h2>Condonation & Duty Leave History</h2>
          <div className="stack compact-stack">
            {condonations.map((req) => (
              <div key={req.id} className="sub-row">
                <div>
                  <span className="code">{req.id} · {req.course}</span>
                  <strong>{req.reason}</strong>
                  <small>{req.dates} · {req.classes} classes</small>
                </div>
                <Pill
                  tone={
                    req.status === "Approved"
                      ? "good"
                      : req.status === "Declined"
                      ? "bad"
                      : "warn"
                  }
                >
                  {req.status}
                </Pill>
              </div>
            ))}
          </div>
        </article>

        <Modal
          open={condonationOpen}
          onClose={() => setCondonationOpen(false)}
          title="Apply for Attendance Condonation"
          subtitle="Dean Academics · Sandip University"
        >
          <form
            className="modal-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!condDates.trim() || !condReason.trim()) return;
              const nextReq = {
                id: `CND-${403 + condonations.length}`,
                studentName: user.name,
                prn: user.prn,
                course: condCourse,
                dates: condDates.trim(),
                classes: Number(condClasses) || 1,
                reason: condReason.trim(),
                status: "Pending Review",
              };
              setCondonations((prev) => [nextReq, ...prev]);
              setCondDates("");
              setCondReason("");
              setCondonationOpen(false);
              onToast(`Submitted condonation request ${nextReq.id} to Faculty Mentor`);
            }}
          >
            <div className="input-group">
              <label htmlFor={`${cid}-ccourse`} className="input-label">Course</label>
              <select
                id={`${cid}-ccourse`}
                className="select-field"
                value={condCourse}
                onChange={(e) => setCondCourse(e.target.value)}
              >
                {studentAttendance.map((s) => (
                  <option key={s.code} value={`${s.code} · ${s.name}`}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="two-inputs">
              <div className="input-group">
                <label htmlFor={`${cid}-cdates`} className="input-label">
                  Absence Dates <span aria-hidden="true">*</span>
                </label>
                <div className="field">
                  <input
                    id={`${cid}-cdates`}
                    type="text"
                    required
                    placeholder="e.g. 02 Dec – 03 Dec 2026"
                    value={condDates}
                    onChange={(e) => setCondDates(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label htmlFor={`${cid}-cnum`} className="input-label">Classes Missed</label>
                <div className="field">
                  <input
                    id={`${cid}-cnum`}
                    type="number"
                    min="1"
                    max="20"
                    value={condClasses}
                    onChange={(e) => setCondClasses(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="input-group">
              <label htmlFor={`${cid}-creason`} className="input-label">
                Reason (Medical / NSS / Hackathon / Sports) <span aria-hidden="true">*</span>
              </label>
              <textarea
                id={`${cid}-creason`}
                className="textarea-field"
                rows={3}
                required
                placeholder="Provide event details or medical reference..."
                value={condReason}
                onChange={(e) => setCondReason(e.target.value)}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="quiet" onClick={() => setCondonationOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="primary slim">
                Submit Request
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Examination & Results + What-If SGPA Predictor
  if (section === "examination") {
    const filteredResults =
      semFilter === "All" ? results : results.filter((row) => row.semester === semFilter);

    const sgpaCredits = filteredResults.reduce((sum, r) => sum + r.credits, 0);
    const sgpaPoints = filteredResults.reduce((sum, r) => sum + r.credits * r.points, 0);
    const computedGpa = sgpaCredits ? (sgpaPoints / sgpaCredits).toFixed(2) : "N/A";

    const sem5Credits = courses.reduce((sum, c) => sum + c.credits, 0);
    const sem5Points = courses.reduce(
      (sum, c) => sum + c.credits * (predictedGrades[c.code] ?? 8),
      0
    );
    const projectedSem5Sgpa = sem5Credits ? sem5Points / sem5Credits : 0;
    const prevCredits = Number(user.completedCredits || 84);
    const prevCgpa = Number(user.cgpa || 8.64);
    const projectedOverallCgpa =
      (prevCgpa * prevCredits + sem5Points) / (prevCredits + sem5Credits);

    const resultColumns = [
      { key: "code", label: "Code", sortable: true },
      { key: "name", label: "Course Title", sortable: true },
      { key: "semester", label: "Semester", sortable: true },
      { key: "credits", label: "Credits", sortable: true, type: "number" },
      {
        key: "points",
        label: "Grade",
        sortable: true,
        type: "number",
        render: (row) => (
          <Pill tone={row.points >= 9 ? "good" : "neutral"}>
            {row.grade} ({row.points})
          </Pill>
        ),
      },
    ];

    const ciaColumns = [
      { key: "code", label: "Code", sortable: true },
      { key: "name", label: "Subject", sortable: true },
      { key: "cia1", label: "CIA-1 (20)", sortable: true, type: "number" },
      { key: "cia2", label: "CIA-2 (20)", sortable: true, type: "number" },
      { key: "tw", label: "Term Work (10)", sortable: true, type: "number" },
      {
        key: "total",
        label: "Total (50)",
        sortable: true,
        type: "number",
        sortValue: (row) => row.cia1 + row.cia2 + row.tw,
        render: (row) => {
          const total = row.cia1 + row.cia2 + row.tw;
          return (
            <strong>
              {total} / {row.max}
            </strong>
          );
        },
      },
      {
        key: "status",
        label: "Status",
        sortable: true,
        render: (row) => (
          <Pill tone={row.status === "Published" ? "good" : "warn"}>{row.status}</Pill>
        ),
      },
    ];

    return (
      <div className="stack">
        <TabBar
          tabs={[
            { id: "schedule", label: "Exam Schedule & Hall Ticket" },
            { id: "cia", label: "Internal Marks (CIA)" },
            { id: "results", label: "Published Grade Cards" },
            { id: "predictor", label: "CGPA What-If Simulator" },
          ]}
          active={examTab}
          onChange={setExamTab}
          label="Examination sections"
        />

        {examTab === "schedule" ? (
          <div className="stack">
            <div className="panel-head">
              <div>
                <h2>Winter 2026 End-Semester Examinations</h2>
                <p>
                  Seat No: <strong className="mono">{user.seatNo}</strong> · PRN:{" "}
                  <strong className="mono">{user.prn}</strong>
                </p>
              </div>
              <button
                type="button"
                className="primary slim"
                onClick={() => setHallTicketOpen(true)}
              >
                <Icon name="printer" />
                Download Hall Ticket
              </button>
            </div>
            {studentExams.map((exam) => (
              <article key={exam.code} className="list-row">
                <div>
                  <span className="code">{exam.code}</span>
                  <h3>{exam.name}</h3>
                  <p>
                    {exam.when} · {exam.hall} · Seat <strong className="mono">{exam.seat}</strong>
                  </p>
                </div>
                <Pill tone={exam.tone}>{exam.status}</Pill>
              </article>
            ))}
          </div>
        ) : null}

        {examTab === "cia" ? (
          <SortableTable
            caption="Semester V Internal Assessment Marks"
            columns={ciaColumns}
            rows={studentCiaRows}
            rowKey="code"
            defaultSortKey="code"
          />
        ) : null}

        {examTab === "results" ? (
          <div className="stack">
            <div className="panel-head">
              <div className="button-row wrap">
                {["All", "Sem 4", "Sem 3"].map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    className={semFilter === sem ? "primary slim" : "quiet"}
                    aria-pressed={semFilter === sem}
                    onClick={() => setSemFilter(sem)}
                  >
                    {sem === "All" ? "All Semesters" : sem}
                  </button>
                ))}
              </div>
              <Pill tone="good">
                {semFilter === "All" ? "Overall GPA" : `${semFilter} SGPA`}: {computedGpa}
              </Pill>
            </div>
            <SortableTable
              caption="Published University Grade Cards"
              columns={resultColumns}
              rows={filteredResults}
              rowKey="code"
              defaultSortKey="semester"
              defaultDirection="descending"
            />
          </div>
        ) : null}

        {examTab === "predictor" ? (
          <div className="stack">
            <div className="stat-grid three">
              <Stat label="Current CGPA (Sem I–IV)" value={prevCgpa.toFixed(2)} hint={`${prevCredits} credits completed`} />
              <Stat
                label="Projected Sem V SGPA"
                value={projectedSem5Sgpa.toFixed(2)}
                hint={`${sem5Credits} credits this term`}
                tone="good"
              />
              <Stat
                label="Projected Cumulative CGPA"
                value={projectedOverallCgpa.toFixed(2)}
                hint={projectedOverallCgpa >= prevCgpa ? "Upward trajectory" : "Maintain focus"}
                tone={projectedOverallCgpa >= prevCgpa ? "good" : "warn"}
              />
            </div>

            <article className="panel">
              <h2>Simulate Your Semester V Grades</h2>
              <p className="muted-copy">
                Adjust expected grades for each Semester V course to project your SGPA and new CGPA.
              </p>
              <div className="stack compact-stack" style={{ marginTop: "14px" }}>
                {courses.map((course) => (
                  <div key={course.code} className="sub-row">
                    <div>
                      <span className="code">{course.code} · {course.credits} Credits</span>
                      <strong>{course.name}</strong>
                    </div>
                    <select
                      aria-label={`Expected grade for ${course.name}`}
                      className="select-field inline-select"
                      value={predictedGrades[course.code] ?? 8}
                      onChange={(e) =>
                        setPredictedGrades((prev) => ({
                          ...prev,
                          [course.code]: Number(e.target.value),
                        }))
                      }
                    >
                      {gradePointsMap.map((g) => (
                        <option key={g.points} value={g.points}>
                          {g.grade} · {g.points} pts
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </article>
          </div>
        ) : null}

        <HallTicketModal
          open={hallTicketOpen}
          onClose={() => setHallTicketOpen(false)}
          user={user}
          campusLabel={campusLabel}
          examCenter={activeCampusData.examCenter}
        />
      </div>
    );
  }

  // Fees & Accounts
  if (section === "fees") {
    return (
      <div className="stack">
        <div className="stat-grid three">
          <Stat label="Total Billed (2026–27)" value={formatINR(totalFee)} hint="Odd Semester Ledger" />
          <Stat label="Amount Paid" value={formatINR(paidFee)} hint="Verified by Accounts" tone="good" />
          <Stat
            label="Pending Balance"
            value={formatINR(dueFee)}
            hint={dueFee > 0 ? "Clear before 10 Dec 2026" : "No dues pending"}
            tone={dueFee > 0 ? "warn" : "good"}
          />
        </div>

        <article className="panel">
          <h2>Fee Demand & Payment Ledger</h2>
          <div className="stack compact-stack">
            {fees.map((item) => (
              <div key={item.id} className="sub-row">
                <div>
                  <span className="code">{item.id} · Due {item.dueDate}</span>
                  <strong>{item.head}</strong>
                  <small>Amount: {formatINR(item.amount)} · Paid: {formatINR(item.paid)}</small>
                </div>
                <div className="button-row">
                  <Pill tone={item.status === "Paid" ? "good" : "warn"}>{item.status}</Pill>
                  {item.status !== "Paid" ? (
                    <button
                      type="button"
                      className="primary slim"
                      onClick={() => setPayTarget(item)}
                    >
                      Pay {formatINR(item.amount - item.paid)}
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h2>Payment Receipts & Transactions</h2>
          <div className="table-wrap">
            <table>
              <caption className="sr">Fee Transaction History</caption>
              <thead>
                <tr>
                  <th scope="col">Receipt No.</th>
                  <th scope="col">Date</th>
                  <th scope="col">Particulars</th>
                  <th scope="col">Mode</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <tr key={txn.receiptNo}>
                    <th scope="row" className="mono">{txn.receiptNo}</th>
                    <td>{txn.date}</td>
                    <td>{txn.head}</td>
                    <td>{txn.mode}</td>
                    <td><strong>{formatINR(txn.amount)}</strong></td>
                    <td>
                      <button
                        type="button"
                        className="quiet small-btn"
                        onClick={() => setReceiptTarget(txn)}
                      >
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <Modal
          open={Boolean(payTarget)}
          onClose={() => setPayTarget(null)}
          title="Online Fee Payment"
          subtitle="Sandip University Payment Gateway"
        >
          {payTarget ? (
            <form
              className="modal-stack"
              onSubmit={(e) => {
                e.preventDefault();
                const due = payTarget.amount - payTarget.paid;
                const receiptNo = `SU/RCPT/2026/${Math.floor(10000 + Math.random() * 89999)}`;
                setFees((prev) =>
                  prev.map((f) =>
                    f.id === payTarget.id ? { ...f, paid: f.amount, status: "Paid" } : f
                  )
                );
                const newTxn = {
                  receiptNo,
                  date: "07 Dec 2026",
                  head: payTarget.head,
                  mode: `${payMode} · Instant`,
                  amount: due,
                  status: "Success",
                };
                setTransactions((prev) => [newTxn, ...prev]);
                setPayTarget(null);
                setReceiptTarget(newTxn);
                onToast(`Payment of ${formatINR(due)} successful! Receipt ${receiptNo} generated.`);
              }}
            >
              <div className="hint-banner">
                <strong>{payTarget.head}</strong>
                <div>Payable Amount: <strong>{formatINR(payTarget.amount - payTarget.paid)}</strong></div>
              </div>
              <fieldset className="switch-group">
                <legend className="input-label">Select Payment Mode</legend>
                <div className="radio-stack">
                  {["UPI", "NetBanking", "Debit / Credit Card"].map((mode) => (
                    <label key={mode} className="radio-card">
                      <input
                        type="radio"
                        name="payMode"
                        value={mode}
                        checked={payMode === mode}
                        onChange={() => setPayMode(mode)}
                      />
                      <span>{mode}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="modal-actions">
                <button type="button" className="quiet" onClick={() => setPayTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary slim">
                  Pay {formatINR(payTarget.amount - payTarget.paid)}
                </button>
              </div>
            </form>
          ) : null}
        </Modal>

        <Modal
          open={Boolean(receiptTarget)}
          onClose={() => setReceiptTarget(null)}
          title="Official Fee Receipt"
          subtitle="Sandip University · Accounts Office"
          wide
        >
          {receiptTarget ? (
            <div className="printable-sheet">
              <div className="sheet-header">
                <div>
                  <strong>SANDIP UNIVERSITY</strong>
                  <small>{campusLabel} · {university.tagline}</small>
                </div>
                <Pill tone="good">PAID</Pill>
              </div>
              <dl className="sheet-grid">
                <div><dt>Receipt No.</dt><dd className="mono">{receiptTarget.receiptNo}</dd></div>
                <div><dt>Date</dt><dd>{receiptTarget.date}</dd></div>
                <div><dt>Student Name</dt><dd>{user.name}</dd></div>
                <div><dt>PRN</dt><dd className="mono">{user.prn}</dd></div>
                <div><dt>Program</dt><dd>{user.title}</dd></div>
                <div><dt>Payment Mode</dt><dd>{receiptTarget.mode}</dd></div>
              </dl>
              <div className="sheet-total">
                <span>{receiptTarget.head}</span>
                <strong>{formatINR(receiptTarget.amount)}</strong>
              </div>
              <div className="modal-actions">
                <button type="button" className="quiet" onClick={() => window.print()}>
                  <Icon name="printer" /> Print Receipt
                </button>
                <button type="button" className="primary slim" onClick={() => setReceiptTarget(null)}>
                  Done
                </button>
              </div>
            </div>
          ) : null}
        </Modal>
      </div>
    );
  }

  // Campus Life & Placement (T&P, Bus, Hostel Gate Pass, Library)
  if (section === "campus") {
    const cgpaNum = Number(user.cgpa || 8.64);

    return (
      <div className="stack">
        <TabBar
          tabs={[
            { id: "placement", label: "Placement Cell (T&P)" },
            { id: "transport", label: "Bus & Transport" },
            { id: "hostel", label: "Hostel & Gate Pass" },
            { id: "library", label: `Central Library (${libraryBooks.length})` },
          ]}
          active={campusTab}
          onChange={setCampusTab}
          label="Campus life and placement modules"
        />

        {campusTab === "placement" ? (
          <div className="stack">
            <div className="stat-grid three">
              <Stat label="Eligibility CGPA" value={user.cgpa} hint="0 Active Backlogs" tone="good" />
              <Stat label="Open Campus Drives" value={String(drives.length)} hint={campusLabel} />
              <Stat
                label="Drives Applied"
                value={String(drives.filter((d) => d.applied).length)}
                hint="Tracked by T&P Cell"
              />
            </div>

            {drives.map((drive) => {
              const eligible = cgpaNum >= drive.minCgpa && (user.activeBacklogs || 0) === 0;
              return (
                <article key={drive.id} className="list-row">
                  <div>
                    <span className="code">{drive.id} · {drive.mode} · Min {drive.minCgpa} CGPA</span>
                    <h3>{drive.company}: {drive.role}</h3>
                    <p>Package: <strong>{drive.ctc}</strong> · Apply before {drive.deadline}</p>
                  </div>
                  <div className="button-row">
                    {!eligible ? (
                      <Pill tone="bad">Requires {drive.minCgpa} CGPA</Pill>
                    ) : drive.applied ? (
                      <Pill tone="good">Applied</Pill>
                    ) : (
                      <button
                        type="button"
                        className="primary slim"
                        onClick={() => {
                          setDrives((prev) =>
                            prev.map((d) => (d.id === drive.id ? { ...d, applied: true } : d))
                          );
                          onToast(`Registered for ${drive.company} campus placement drive`);
                        }}
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {campusTab === "transport" ? (
          <article className="panel">
            <div className="panel-head compact">
              <div>
                <h2>University Bus Routes & Timings</h2>
                <p className="muted-copy">{campusLabel} daily shuttle schedule</p>
              </div>
              <Pill tone="good">Bus Pass Active</Pill>
            </div>
            <div className="table-wrap" style={{ marginTop: "12px" }}>
              <table>
                <caption className="sr">University Bus Routes</caption>
                <thead>
                  <tr>
                    <th scope="col">Route</th>
                    <th scope="col">Morning Pickup</th>
                    <th scope="col">Campus ETA</th>
                    <th scope="col">Return Departure</th>
                    <th scope="col">Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {activeCampusData.busRoutes.map((b) => (
                    <tr key={b.route}>
                      <th scope="row">{b.route}</th>
                      <td className="mono">{b.pickup}</td>
                      <td className="mono">{b.campusEta}</td>
                      <td className="mono">{b.returnTime}</td>
                      <td><Pill tone="good">{b.seats}</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ) : null}

        {campusTab === "hostel" ? (
          <div className="stack">
            <div className="panel-head">
              <div>
                <h2>Hostel Outpass / Digital Gate Pass</h2>
                <p>{activeCampusData.hostelDefault} · Approved passes generate a campus gate QR</p>
              </div>
              <button
                type="button"
                className="primary slim"
                onClick={() => setGatePassOpen(true)}
              >
                <Icon name="plus" /> Request Gate Pass
              </button>
            </div>

            <div className="stack compact-stack">
              {gatePasses.map((gp) => (
                <article key={gp.id} className="list-row">
                  <div>
                    <span className="code">{gp.id} · {gp.hostel}</span>
                    <h3>{gp.destination}</h3>
                    <p>Out: {gp.outTime} · Return: {gp.returnTime}</p>
                  </div>
                  <Pill
                    tone={
                      gp.status === "Approved"
                        ? "good"
                        : gp.status === "Rejected"
                        ? "bad"
                        : "warn"
                    }
                  >
                    {gp.status}
                  </Pill>
                </article>
              ))}
            </div>

            <article className="panel">
              <h2>Hostel Mess Weekly Highlights</h2>
              <div className="stack compact-stack">
                {activeCampusData.messMenu.map((m) => (
                  <div key={m.day} className="sub-row">
                    <div>
                      <span className="code">{m.day}</span>
                      <strong>Lunch: {m.lunch}</strong>
                      <small>Breakfast: {m.breakfast} · Dinner: {m.dinner}</small>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        ) : null}

        {campusTab === "library" ? (
          <article className="panel">
            <h2>Central Library · Issued Books</h2>
            <div className="stack compact-stack">
              {libraryBooks.map((book) => (
                <div key={book.isbn} className="sub-row">
                  <div>
                    <span className="code">ISBN {book.isbn} · {book.shelf}</span>
                    <strong>{book.title}</strong>
                    <small>{book.author} · Due {book.dueDate}</small>
                  </div>
                  <div className="button-row">
                    <Pill tone={book.renewed ? "good" : "neutral"}>
                      {book.renewed ? "Extended +7d" : "Active"}
                    </Pill>
                    <button
                      type="button"
                      className="quiet small-btn"
                      onClick={() => {
                        setLibraryBooks((prev) =>
                          prev.map((b) =>
                            b.isbn === book.isbn
                              ? { ...b, dueDate: "28 Dec 2026", renewed: b.renewed + 1 }
                              : b
                          )
                        );
                        onToast(`Renewed "${book.title}" until 28 Dec 2026`);
                      }}
                    >
                      Renew
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ) : null}

        <Modal
          open={gatePassOpen}
          onClose={() => setGatePassOpen(false)}
          title="Request Hostel Gate Pass"
          subtitle="Hostel Warden & Faculty Desk"
        >
          <form
            className="modal-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!gpDestination.trim() || !gpOut.trim() || !gpReturn.trim()) return;
              const nextGp = {
                id: `GP-${813 + gatePasses.length}`,
                studentName: user.name,
                prn: user.prn,
                hostel: activeCampusData.hostelDefault,
                destination: gpDestination.trim(),
                outTime: gpOut.trim(),
                returnTime: gpReturn.trim(),
                status: "Pending Approval",
              };
              setGatePasses((prev) => [nextGp, ...prev]);
              setGpDestination("");
              setGpOut("");
              setGpReturn("");
              setGatePassOpen(false);
              onToast(`Gate Pass ${nextGp.id} sent for Warden / Faculty approval`);
            }}
          >
            <div className="input-group">
              <label htmlFor={`${cid}-gpdest`} className="input-label">
                Destination & Purpose <span aria-hidden="true">*</span>
              </label>
              <div className="field">
                <input
                  id={`${cid}-gpdest`}
                  type="text"
                  autoFocus
                  required
                  placeholder="e.g. Nashik City · Bank Work"
                  value={gpDestination}
                  onChange={(e) => setGpDestination(e.target.value)}
                />
              </div>
            </div>
            <div className="two-inputs">
              <div className="input-group">
                <label htmlFor={`${cid}-gpout`} className="input-label">
                  Out Date & Time <span aria-hidden="true">*</span>
                </label>
                <div className="field">
                  <input
                    id={`${cid}-gpout`}
                    type="text"
                    required
                    placeholder="e.g. 09 Dec · 03:00 PM"
                    value={gpOut}
                    onChange={(e) => setGpOut(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label htmlFor={`${cid}-gpret`} className="input-label">
                  Expected Return <span aria-hidden="true">*</span>
                </label>
                <div className="field">
                  <input
                    id={`${cid}-gpret`}
                    type="text"
                    required
                    placeholder="e.g. 09 Dec · 08:00 PM"
                    value={gpReturn}
                    onChange={(e) => setGpReturn(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="quiet" onClick={() => setGatePassOpen(false)}>Cancel</button>
              <button type="submit" className="primary slim">Submit Gate Pass</button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Records & SandipCare
  return (
    <div className="stack">
      <article className="id-card">
        <div className="id-left">
          <p className="eyebrow">{university.name} · {campusLabel}</p>
          <h2>{user.name}</h2>
          <p className="mono">PRN: {user.prn} · Seat: {user.seatNo}</p>
          <p>{user.school}</p>
        </div>
        <div className="id-qr-group">
          <div className="qr-frame">
            <QrCodeSvg seed={`${user.prn}-${campusKey}`} size={72} />
          </div>
          <div className="id-right">
            <span className="avatar large">{initials(user.name)}</span>
            <small>Valid 2023–2027</small>
          </div>
        </div>
      </article>

      <div className="panel-head">
        <h2>Academic & Contact Profile</h2>
        <button type="button" className="quiet" onClick={() => setContactOpen(true)}>
          Update Contact
        </button>
      </div>

      <dl className="facts">
        <div><dt>Program</dt><dd>{user.title}</dd></div>
        <div><dt>Semester & Section</dt><dd>{user.department}</dd></div>
        <div><dt>Batch</dt><dd>{user.batch}</dd></div>
        <div><dt>Faculty Mentor</dt><dd>{user.advisor}</dd></div>
        <div><dt>Institutional Email</dt><dd>{user.email}</dd></div>
        <div><dt>Mobile & Hostel</dt><dd>{phone} · {activeCampusData.hostelDefault}</dd></div>
      </dl>

      <div className="split">
        <article className="panel">
          <div className="panel-head compact">
            <h2>Certificates & Documents</h2>
            <button type="button" className="primary slim" onClick={() => setDocModalOpen(true)}>
              <Icon name="plus" /> Request
            </button>
          </div>
          <ul className="plain-list notes" role="list">
            {docRequests.map((doc) => (
              <li key={doc.id} className="sub-row">
                <div>
                  <strong>{doc.name}</strong>
                  <small>{doc.id} · {doc.date}</small>
                </div>
                <Pill tone={doc.status === "Active" || doc.status === "Available" ? "good" : "warn"}>
                  {doc.status}
                </Pill>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <div className="panel-head compact">
            <h2>SandipCare Helpdesk</h2>
            <button type="button" className="quiet" onClick={() => setGrievanceOpen(true)}>
              <Icon name="plus" /> New Ticket
            </button>
          </div>
          <ul className="plain-list notes" role="list">
            {grievances.map((item) => (
              <li key={item.id} className="sub-row">
                <div>
                  <span className="code">{item.id} · {item.category}</span>
                  <strong>{item.subject}</strong>
                  <small>{item.reply}</small>
                </div>
                <Pill tone={item.status === "Resolved" ? "good" : "warn"}>{item.status}</Pill>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <Modal
        open={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        title="Request Official Document"
        subtitle="Student Facilitation Center"
      >
        <form
          className="modal-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const nextDoc = {
              id: `DOC-${326 + docRequests.length}`,
              name: docType,
              date: "07 Dec 2026",
              status: "Requested",
            };
            setDocRequests((prev) => [nextDoc, ...prev]);
            setDocModalOpen(false);
            onToast(`Submitted request for ${docType}`);
          }}
        >
          <div className="input-group">
            <label htmlFor={`${cid}-doctype`} className="input-label">Document Type</label>
            <select
              id={`${cid}-doctype`}
              className="select-field"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
            >
              <option>Bonafide Certificate</option>
              <option>Official Academic Transcript</option>
              <option>Fee Structure Letter (Education Loan)</option>
              <option>Migration Certificate</option>
              <option>No-Dues Clearance Form</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="quiet" onClick={() => setDocModalOpen(false)}>Cancel</button>
            <button type="submit" className="primary slim">Submit Request</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={grievanceOpen}
        onClose={() => setGrievanceOpen(false)}
        title="Raise SandipCare Ticket"
        subtitle="Student Support & Grievance Cell"
      >
        <form
          className="modal-stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!grievanceSub.trim()) return;
            const nextTicket = {
              id: `SC-${9042 + grievances.length}`,
              category: grievanceCat,
              subject: grievanceSub.trim(),
              created: "07 Dec 2026",
              status: "Open",
              reply: "Assigned to concerned department officer.",
            };
            setGrievances((prev) => [nextTicket, ...prev]);
            setGrievanceSub("");
            setGrievanceOpen(false);
            onToast(`Ticket ${nextTicket.id} logged with SandipCare`);
          }}
        >
          <div className="input-group">
            <label htmlFor={`${cid}-gcat`} className="input-label">Category</label>
            <select
              id={`${cid}-gcat`}
              className="select-field"
              value={grievanceCat}
              onChange={(e) => setGrievanceCat(e.target.value)}
            >
              <option>Academics & LMS</option>
              <option>Examination & Results</option>
              <option>Hostel & Campus</option>
              <option>Accounts & Fee Ledger</option>
              <option>IT & Wi-Fi Support</option>
            </select>
          </div>
          <div className="input-group">
            <label htmlFor={`${cid}-gsub`} className="input-label">
              Describe your issue <span aria-hidden="true">*</span>
            </label>
            <textarea
              id={`${cid}-gsub`}
              className="textarea-field"
              rows={3}
              required
              placeholder="Write a concise summary of your query..."
              value={grievanceSub}
              onChange={(e) => setGrievanceSub(e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="quiet" onClick={() => setGrievanceOpen(false)}>Cancel</button>
            <button type="submit" className="primary slim">Submit Ticket</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title="Update Contact Number"
        subtitle="Student ERP Profile"
      >
        <form
          className="modal-stack"
          onSubmit={(e) => {
            e.preventDefault();
            setContactOpen(false);
            onToast("Contact details updated in student record.");
          }}
        >
          <div className="input-group">
            <label htmlFor={`${cid}-phone`} className="input-label">Mobile Number</label>
            <div className="field">
              <input
                id={`${cid}-phone`}
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="quiet" onClick={() => setContactOpen(false)}>Cancel</button>
            <button type="submit" className="primary slim">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function NoticeModal({ notice, onClose }) {
  return (
    <Modal
      open={Boolean(notice)}
      onClose={onClose}
      title={notice?.title || ""}
      subtitle={notice ? `${notice.category} · ${notice.date} · ${notice.issuedBy}` : ""}
    >
      {notice ? (
        <div className="modal-stack">
          <p className="circular-body">{notice.body}</p>
          <div className="modal-actions">
            <button type="button" className="primary slim" onClick={onClose}>
              Acknowledge
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

function HallTicketModal({ open, onClose, user, campusLabel, examCenter }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Winter 2026 Examination Hall Ticket"
      subtitle="Controller of Examinations · Sandip University"
      wide
    >
      <div className="printable-sheet">
        <div className="sheet-header">
          <div>
            <strong>SANDIP UNIVERSITY</strong>
            <small>{campusLabel} · {university.tagline}</small>
          </div>
          <div className="sheet-badges">
            <Pill tone="good">VERIFIED</Pill>
            <QrCodeSvg seed={`${user.prn}-${user.seatNo}`} size={54} />
          </div>
        </div>
        <dl className="sheet-grid">
          <div><dt>Candidate Name</dt><dd>{user.name}</dd></div>
          <div><dt>PRN</dt><dd className="mono">{user.prn}</dd></div>
          <div><dt>Seat No.</dt><dd className="mono">{user.seatNo}</dd></div>
          <div><dt>Program</dt><dd>{user.title}</dd></div>
          <div><dt>Semester</dt><dd>{user.department}</dd></div>
          <div><dt>Exam Center</dt><dd>{examCenter}</dd></div>
        </dl>
        <div className="table-wrap">
          <table>
            <caption className="sr">Hall ticket subject schedule</caption>
            <thead>
              <tr>
                <th scope="col">Code</th>
                <th scope="col">Course Name</th>
                <th scope="col">Date & Time</th>
                <th scope="col">Hall / Seat</th>
              </tr>
            </thead>
            <tbody>
              {studentExams.map((exam) => (
                <tr key={exam.code}>
                  <th scope="row" className="mono">{exam.code}</th>
                  <td>{exam.name}</td>
                  <td>{exam.when}</td>
                  <td>{exam.hall} · {exam.seat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="modal-actions">
          <button type="button" className="quiet" onClick={() => window.print()}>
            <Icon name="printer" /> Print / Save PDF
          </button>
          <button type="button" className="primary slim" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
