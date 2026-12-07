import { useId, useState } from "react";
import {
  attendanceForecast,
  formatINR,
  notices,
  overallAttendance,
  percent,
  results,
  studentAttendance,
  studentCourses,
  studentExams,
  studentInternalMarks,
  studentWeek,
  university,
} from "../data.js";
import { Icon } from "./Icon.jsx";
import { Modal } from "./Modal.jsx";
import { initials, Pill, Stat, TabBar, WeekTable } from "./SharedUI.jsx";
import { SortableTable } from "./SortableTable.jsx";

export function StudentDesk({
  user,
  section,
  onNavigate,
  assignments,
  setAssignments,
  condonations,
  setCondonations,
  fees,
  setFees,
  transactions,
  setTransactions,
  docRequests,
  setDocRequests,
  grievances,
  setGrievances,
  onToast,
}) {
  const [acadTab, setAcadTab] = useState("timetable");
  const [examTab, setExamTab] = useState("schedule");
  const [semFilter, setSemFilter] = useState("All");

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
  const [contactOpen, setContactOpen] = useState(false);
  const [phone, setPhone] = useState(user.phone);

  const attendance = overallAttendance(studentAttendance);
  const lowSubjects = studentAttendance.filter((row) => percent(row.attended, row.held) < 75);
  const totalFee = fees.reduce((sum, f) => sum + f.amount, 0);
  const paidFee = fees.reduce((sum, f) => sum + f.paid, 0);
  const dueFee = totalFee - paidFee;
  const pendingAssignments = assignments.filter((a) => a.status === "Pending");

  const campusLabel =
    university.campuses.find((c) => c.id === user.campus)?.label || "Nashik Campus";

  const cid = useId();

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
          <Stat label="Cumulative CGPA" value={user.cgpa} hint="Up to Semester IV" />
          <Stat label="Next Examination" value="12 Dec" hint={studentExams[0].name} />
          <Stat
            label="Fee Balance Due"
            value={dueFee > 0 ? formatINR(dueFee) : "Cleared"}
            hint={dueFee > 0 ? "Due 10 Dec 2026" : "2026–27 Odd Sem"}
            tone={dueFee > 0 ? "warn" : "good"}
          />
        </div>

        <article className="panel quick-strip">
          <div>
            <h2>Quick Actions</h2>
            <p className="muted-copy">
              {pendingAssignments.length} assignment pending · {dueFee > 0 ? `${formatINR(dueFee)} fee due` : "All dues cleared"}
            </p>
          </div>
          <div className="button-row wrap">
            <button type="button" className="primary slim" onClick={() => setHallTicketOpen(true)}>
              <Icon name="printer" />
              Hall Ticket
            </button>
            <button type="button" className="quiet" onClick={() => onNavigate("fees")}>
              <Icon name="wallet" />
              {dueFee > 0 ? "Pay Fees" : "Fee Ledger"}
            </button>
            <button
              type="button"
              className="quiet"
              onClick={() => {
                setAcadTab("assignments");
                onNavigate("academics");
              }}
            >
              <Icon name="book" />
              Assignments ({pendingAssignments.length})
            </button>
            <button type="button" className="quiet" onClick={() => onNavigate("attendance")}>
              <Icon name="calendar" />
              Attendance Details
            </button>
          </div>
        </article>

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
                .map((item) => (
                  <li key={`${item.time}-${item.code}`}>
                    <strong className="mono">{item.time}</strong>
                    <span>
                      <span className="code">{item.code}</span> {item.name}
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
        />
      </div>
    );
  }

  // Academics & LMS
  if (section === "academics") {
    const tabs = [
      { id: "timetable", label: "Weekly Timetable" },
      { id: "courses", label: `Courses & Notes (${studentCourses.length})` },
      { id: "assignments", label: `Assignments (${pendingAssignments.length} Pending)` },
    ];

    return (
      <div className="stack">
        <TabBar tabs={tabs} active={acadTab} onChange={setAcadTab} label="Academic modules" />

        {acadTab === "timetable" ? (
          <div className="stack">
            <WeekTable entries={studentWeek} caption="Semester V Weekly Timetable" activeDay="Mon" />
          </div>
        ) : null}

        {acadTab === "courses" ? (
          <div className="card-grid two-col">
            {studentCourses.map((course) => (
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
                  <p className="field-label">Lecture Materials</p>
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
            hint="Medical / Event Duty"
          />
        </div>

        <article className="panel-head">
          <div>
            <h2>Subject-wise Attendance & 75% Forecast</h2>
            <p>Includes theory, practical, and tutorial sessions for Odd Semester 2026–27.</p>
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
                <Pill tone={req.status === "Approved" ? "good" : "warn"}>{req.status}</Pill>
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
              onToast(`Submitted condonation request ${nextReq.id}`);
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

  // Examination & Results
  if (section === "examination") {
    const filteredResults =
      semFilter === "All" ? results : results.filter((row) => row.semester === semFilter);

    const sgpaCredits = filteredResults.reduce((sum, r) => sum + r.credits, 0);
    const sgpaPoints = filteredResults.reduce((sum, r) => sum + r.credits * r.points, 0);
    const computedGpa = sgpaCredits ? (sgpaPoints / sgpaCredits).toFixed(2) : "—";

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
    ];

    return (
      <div className="stack">
        <TabBar
          tabs={[
            { id: "schedule", label: "Exam Schedule & Hall Ticket" },
            { id: "cia", label: "Internal Assessment (CIA)" },
            { id: "results", label: "Published Grade Cards" },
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
                <p>Seat No: <strong className="mono">{user.seatNo}</strong> · PRN: <strong className="mono">{user.prn}</strong></p>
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
          <div className="stack">
            <SortableTable
              caption="Semester V Internal Assessment Marks"
              columns={ciaColumns}
              rows={studentInternalMarks}
              rowKey="code"
              defaultSortKey="code"
            />
          </div>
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

        <HallTicketModal
          open={hallTicketOpen}
          onClose={() => setHallTicketOpen(false)}
          user={user}
          campusLabel={campusLabel}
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
        <div className="id-right">
          <span className="avatar large">{initials(user.name)}</span>
          <small>Valid 2023–2027</small>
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
        <div><dt>Mobile & Hostel</dt><dd>{phone} · {user.hostel}</dd></div>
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

function HallTicketModal({ open, onClose, user, campusLabel }) {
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
          <Pill tone="good">VERIFIED</Pill>
        </div>
        <dl className="sheet-grid">
          <div><dt>Candidate Name</dt><dd>{user.name}</dd></div>
          <div><dt>PRN</dt><dd className="mono">{user.prn}</dd></div>
          <div><dt>Seat No.</dt><dd className="mono">{user.seatNo}</dd></div>
          <div><dt>Program</dt><dd>{user.title}</dd></div>
          <div><dt>Semester</dt><dd>{user.department}</dd></div>
          <div><dt>Exam Center</dt><dd>{campusLabel} · SOCSE Block</dd></div>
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
