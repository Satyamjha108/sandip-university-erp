import { useId, useState } from "react";
import {
  examDuties,
  facultyCourses,
  facultyPayslips,
  facultyWeek,
  formatINR,
  notices,
  university,
} from "../data.js";
import { Icon } from "./Icon.jsx";
import { Modal } from "./Modal.jsx";
import { Pill, Stat, TabBar, WeekTable } from "./SharedUI.jsx";
import { SortableTable } from "./SortableTable.jsx";

export function FacultyDesk({
  user,
  section,
  onNavigate,
  courses,
  setCourses,
  assignments,
  setAssignments,
  setStudentAttendance,
  rosters,
  setRosters,
  ciaMarks,
  setCiaMarks,
  publishedCia,
  setPublishedCia,
  condonations,
  setCondonations,
  gatePasses,
  setGatePasses,
  advisees,
  setAdvisees,
  leaveBalances,
  setLeaveBalances,
  leaveHistory,
  setLeaveHistory,
  onToast,
}) {
  const [acadTab, setAcadTab] = useState("timetable");
  const [examTab, setExamTab] = useState("duties");
  const [recordsTab, setRecordsTab] = useState("advisees");

  // Attendance controls
  const [attCourse, setAttCourse] = useState("CS301");
  const [attDate, setAttDate] = useState("2026-12-07");
  const [attType, setAttType] = useState("Lecture");
  const [attQuery, setAttQuery] = useState("");

  // CIA marks controls
  const [ciaCourse, setCiaCourse] = useState("CS301");

  // Advisees filter + modal
  const [advQuery, setAdvQuery] = useState("");
  const [standingFilter, setStandingFilter] = useState("All");
  const [selectedAdvisee, setSelectedAdvisee] = useState(null);
  const [mentorDraft, setMentorDraft] = useState("");

  // Course material upload + assignment grading modals
  const [uploadCourse, setUploadCourse] = useState(null);
  const [materialTitle, setMaterialTitle] = useState("");
  const [gradeTarget, setGradeTarget] = useState(null);
  const [gradeScore, setGradeScore] = useState("18");

  // Notices & HRMS modals
  const [activeNotice, setActiveNotice] = useState(null);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState("CL");
  const [leaveDates, setLeaveDates] = useState("");
  const [leaveDays, setLeaveDays] = useState("1");
  const [leaveReason, setLeaveReason] = useState("");
  const [payslipTarget, setPayslipTarget] = useState(null);

  const cid = useId();
  const activeRoster = rosters[attCourse] || [];
  const presentCount = activeRoster.filter((s) => s.present).length;

  const pendingApprovals =
    condonations.filter((c) => c.status === "Pending Review").length +
    gatePasses.filter((g) => g.status === "Pending Approval").length;
  const ungradedCount = assignments.filter((a) => a.status === "Submitted").length;

  // Overview
  if (section === "overview") {
    const totalStudents = facultyCourses.reduce((sum, c) => sum + c.students, 0);
    const totalLeaveAvail = leaveBalances.reduce((sum, b) => sum + (b.total - b.used), 0);

    return (
      <div className="stack">
        <div className="stat-grid">
          <Stat label="Courses Assigned" value={String(facultyCourses.length)} hint={user.department} />
          <Stat label="Students on Roll" value={String(totalStudents)} hint="Across Sem V & VII" />
          <Stat
            label="Pending Approvals"
            value={String(pendingApprovals + ungradedCount)}
            hint={`${pendingApprovals} requests · ${ungradedCount} submissions`}
            tone={pendingApprovals + ungradedCount > 0 ? "warn" : "good"}
          />
          <Stat label="Leave Balance" value={`${totalLeaveAvail} days`} hint="SIMBA-HRMS synced" tone="good" />
        </div>

        <article className="panel quick-strip">
          <div>
            <h2>Faculty Desk Shortcuts</h2>
            <p className="muted-copy">
              Active attendance sheet: {attCourse} ({presentCount}/{activeRoster.length} present)
            </p>
          </div>
          <div className="button-row wrap">
            <button type="button" className="primary slim" onClick={() => onNavigate("attendance")}>
              <Icon name="calendar" />
              Mark Attendance
            </button>
            <button
              type="button"
              className="quiet"
              onClick={() => {
                setExamTab("cia");
                onNavigate("examination");
              }}
            >
              <Icon name="check" />
              Enter CIA Marks
            </button>
            <button
              type="button"
              className="quiet"
              onClick={() => {
                setRecordsTab("approvals");
                onNavigate("records");
              }}
            >
              <Icon name="users" />
              Approvals ({pendingApprovals})
            </button>
            <button type="button" className="quiet" onClick={() => onNavigate("hrms")}>
              <Icon name="briefcase" />
              SIMBA HRMS
            </button>
          </div>
        </article>

        <div className="split">
          <article className="panel">
            <div className="panel-head compact">
              <h2>Monday Teaching Schedule</h2>
              <button type="button" className="text-link" onClick={() => onNavigate("academics")}>
                Full timetable
              </button>
            </div>
            <ul className="plain-list" role="list">
              {facultyWeek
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
              <span className="pill neutral">{notices.length} Active</span>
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

        <Modal
          open={Boolean(activeNotice)}
          onClose={() => setActiveNotice(null)}
          title={activeNotice?.title || ""}
          subtitle={
            activeNotice
              ? `${activeNotice.category} · ${activeNotice.date} · ${activeNotice.issuedBy}`
              : ""
          }
        >
          {activeNotice ? (
            <div className="modal-stack">
              <p className="circular-body">{activeNotice.body}</p>
              <div className="modal-actions">
                <button
                  type="button"
                  className="primary slim"
                  onClick={() => setActiveNotice(null)}
                >
                  Close
                </button>
              </div>
            </div>
          ) : null}
        </Modal>
      </div>
    );
  }

  // Academics, Lecture Notes & Assignment Grading
  if (section === "academics") {
    return (
      <div className="stack">
        <TabBar
          tabs={[
            { id: "timetable", label: "Teaching Timetable" },
            { id: "courses", label: `Courses & Lecture Notes (${facultyCourses.length})` },
            { id: "submissions", label: `Assignment Grading (${ungradedCount} New)` },
          ]}
          active={acadTab}
          onChange={setAcadTab}
          label="Faculty academic tools"
        />

        {acadTab === "timetable" ? (
          <WeekTable entries={facultyWeek} caption="Faculty Teaching Timetable" activeDay="Mon" />
        ) : null}

        {acadTab === "courses" ? (
          <div className="card-grid two-col">
            {facultyCourses.map((course) => {
              const sharedCourse = courses.find((c) => c.code === course.code);
              const mats = sharedCourse?.materials || [
                { title: "Course Syllabus & Rubric (PDF)", type: "PDF · 820 KB", updated: "28 Nov 2026" },
              ];
              return (
                <article key={course.code} className="panel course-card">
                  <div className="panel-head compact">
                    <span className="code">{course.code} · {course.semester}</span>
                    <Pill tone="neutral">Sec {course.section} · {course.students} Students</Pill>
                  </div>
                  <h3>{course.name}</h3>
                  <p className="muted-copy">
                    {course.when} · {course.room}
                  </p>
                  <div className="materials">
                    <div className="panel-head compact">
                      <span className="field-label">Published Materials ({mats.length})</span>
                      <button
                        type="button"
                        className="quiet small-btn"
                        onClick={() => {
                          setUploadCourse(course);
                          setMaterialTitle("");
                        }}
                      >
                        <Icon name="plus" /> Upload Note
                      </button>
                    </div>
                    <ul className="material-list" role="list">
                      {mats.map((m) => (
                        <li key={m.title}>
                          <div>
                            <strong>{m.title}</strong>
                            <small>{m.type} · {m.updated}</small>
                          </div>
                          <Pill tone="good">Live</Pill>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {acadTab === "submissions" ? (
          <div className="stack">
            {assignments.map((asg) => (
              <article key={asg.id} className="list-row">
                <div>
                  <span className="code">{asg.courseCode} · {asg.courseName}</span>
                  <h3>{asg.title}</h3>
                  <p>
                    Student: <strong>Arjun Mehta</strong> (<span className="mono">230105130048</span>) · Due {asg.due}
                  </p>
                  {asg.submissionNote ? (
                    <small className="mono">Submitted: {asg.submissionNote}</small>
                  ) : null}
                </div>
                <div className="button-row">
                  <Pill
                    tone={
                      asg.status === "Graded"
                        ? "good"
                        : asg.status === "Submitted"
                        ? "warn"
                        : "neutral"
                    }
                  >
                    {asg.status === "Graded" ? `Graded · ${asg.score}/${asg.maxMarks}` : asg.status}
                  </Pill>
                  {asg.status === "Submitted" || asg.status === "Graded" ? (
                    <button
                      type="button"
                      className="primary slim"
                      onClick={() => {
                        setGradeTarget(asg);
                        setGradeScore(String(asg.score ?? 18));
                      }}
                    >
                      {asg.status === "Graded" ? "Update Grade" : "Grade"}
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : null}

        <Modal
          open={Boolean(uploadCourse)}
          onClose={() => setUploadCourse(null)}
          title={uploadCourse ? `Upload Material · ${uploadCourse.code}` : "Upload Material"}
          subtitle={uploadCourse?.name}
        >
          <form
            className="modal-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!materialTitle.trim()) return;
              const newMat = {
                title: materialTitle.trim(),
                type: "PDF · 1.4 MB",
                updated: "07 Dec 2026",
              };
              setCourses((prev) =>
                prev.map((c) =>
                  c.code === uploadCourse.code
                    ? { ...c, materials: [newMat, ...c.materials] }
                    : c
                )
              );
              onToast(`Published "${newMat.title}" — now visible in Student LMS!`);
              setUploadCourse(null);
            }}
          >
            <div className="input-group">
              <label htmlFor={`${cid}-mat`} className="input-label">
                Lecture Note / Assignment Title <span aria-hidden="true">*</span>
              </label>
              <div className="field">
                <Icon name="fileText" />
                <input
                  id={`${cid}-mat`}
                  type="text"
                  autoFocus
                  required
                  placeholder="e.g. Unit 5: Dynamic Programming Problems (PDF)"
                  value={materialTitle}
                  onChange={(e) => setMaterialTitle(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="quiet" onClick={() => setUploadCourse(null)}>Cancel</button>
              <button type="submit" className="primary slim">Publish to Class</button>
            </div>
          </form>
        </Modal>

        <Modal
          open={Boolean(gradeTarget)}
          onClose={() => setGradeTarget(null)}
          title={`Grade Submission · ${gradeTarget?.courseCode || ""}`}
          subtitle={gradeTarget?.title}
        >
          {gradeTarget ? (
            <form
              className="modal-stack"
              onSubmit={(e) => {
                e.preventDefault();
                const scoreNum = Math.max(0, Math.min(gradeTarget.maxMarks, Number(gradeScore) || 0));
                setAssignments((prev) =>
                  prev.map((a) =>
                    a.id === gradeTarget.id ? { ...a, status: "Graded", score: scoreNum } : a
                  )
                );
                onToast(`Awarded ${scoreNum}/${gradeTarget.maxMarks} — synced to Student Portal`);
                setGradeTarget(null);
              }}
            >
              <div className="hint-banner">
                <strong>Submission:</strong>
                <span className="mono">{gradeTarget.submissionNote}</span>
              </div>
              <div className="input-group">
                <label htmlFor={`${cid}-gscore`} className="input-label">
                  Marks (out of {gradeTarget.maxMarks})
                </label>
                <div className="field">
                  <input
                    id={`${cid}-gscore`}
                    type="number"
                    min="0"
                    max={gradeTarget.maxMarks}
                    autoFocus
                    required
                    value={gradeScore}
                    onChange={(e) => setGradeScore(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="quiet" onClick={() => setGradeTarget(null)}>Cancel</button>
                <button type="submit" className="primary slim">Save Grade</button>
              </div>
            </form>
          ) : null}
        </Modal>
      </div>
    );
  }

  // Attendance Management
  if (section === "attendance") {
    const selectedCourseObj = facultyCourses.find((c) => c.code === attCourse);
    const filteredRoster = activeRoster.filter((s) =>
      `${s.name} ${s.roll}`.toLowerCase().includes(attQuery.trim().toLowerCase())
    );

    const updateRoster = (updater) => {
      setRosters((prev) => ({
        ...prev,
        [attCourse]: updater(prev[attCourse] || []),
      }));
    };

    function handleSaveSession() {
      const arjun = activeRoster.find((s) => s.roll === "230105130048");
      if (arjun) {
        setStudentAttendance((prev) =>
          prev.map((row) =>
            row.code === attCourse
              ? {
                  ...row,
                  held: row.held + 1,
                  attended: row.attended + (arjun.present ? 1 : 0),
                }
              : row
          )
        );
      }
      onToast(
        `Saved ${attType} sheet for ${attCourse} (${attDate}): ${presentCount}/${activeRoster.length} present. Student records updated.`
      );
    }

    return (
      <div className="stack">
        <article className="panel controls-bar">
          <div className="controls-grid">
            <div className="input-group">
              <label htmlFor={`${cid}-attcourse`} className="input-label">Course</label>
              <select
                id={`${cid}-attcourse`}
                className="select-field"
                value={attCourse}
                onChange={(e) => setAttCourse(e.target.value)}
              >
                {facultyCourses.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} · {c.name} (Sec {c.section})
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label htmlFor={`${cid}-attdate`} className="input-label">Date</label>
              <div className="field compact-field">
                <input
                  id={`${cid}-attdate`}
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor={`${cid}-atttype`} className="input-label">Session Type</label>
              <select
                id={`${cid}-atttype`}
                className="select-field"
                value={attType}
                onChange={(e) => setAttType(e.target.value)}
              >
                <option>Lecture</option>
                <option>Practical / Lab</option>
                <option>Tutorial</option>
              </select>
            </div>
          </div>
        </article>

        <div className="panel-head">
          <div>
            <h2>
              {attCourse} · {selectedCourseObj?.name}
            </h2>
            <p>
              {attDate} · {attType} · {selectedCourseObj?.room} ·{" "}
              <strong>{presentCount}</strong> present,{" "}
              <strong>{activeRoster.length - presentCount}</strong> absent
            </p>
          </div>
          <div className="button-row wrap">
            <button
              type="button"
              className="quiet"
              onClick={() =>
                updateRoster((rows) => rows.map((row) => ({ ...row, present: true })))
              }
            >
              Mark all present
            </button>
            <button
              type="button"
              className="quiet"
              onClick={() =>
                updateRoster((rows) => rows.map((row) => ({ ...row, present: false })))
              }
            >
              Mark all absent
            </button>
            <button
              type="button"
              className="primary slim"
              onClick={handleSaveSession}
            >
              Save Session
            </button>
          </div>
        </div>

        <search>
          <div className="search">
            <Icon name="search" />
            <label htmlFor={`${cid}-attsearch`} className="sr">
              Filter roster by name or PRN
            </label>
            <input
              id={`${cid}-attsearch`}
              type="search"
              placeholder="Filter student by name or PRN..."
              value={attQuery}
              onChange={(e) => setAttQuery(e.target.value)}
            />
          </div>
        </search>

        <div className="table-wrap">
          <table>
            <caption className="sr">Attendance sheet for {attCourse}</caption>
            <thead>
              <tr>
                <th scope="col">PRN</th>
                <th scope="col">Student Name</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoster.length === 0 ? (
                <tr>
                  <td colSpan={3} className="empty-cell">
                    No students match that filter.
                  </td>
                </tr>
              ) : (
                filteredRoster.map((student) => (
                  <tr key={student.roll}>
                    <th scope="row" className="mono">{student.roll}</th>
                    <td>{student.name}</td>
                    <td>
                      <button
                        type="button"
                        className={student.present ? "toggle on" : "toggle"}
                        aria-pressed={student.present}
                        onClick={() =>
                          updateRoster((rows) =>
                            rows.map((row) =>
                              row.roll === student.roll
                                ? { ...row, present: !row.present }
                                : row
                            )
                          )
                        }
                      >
                        {student.present ? "Present" : "Absent"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Examination & CIA Marks Entry
  if (section === "examination") {
    const ciaRows = ciaMarks[ciaCourse] || [];
    const isPublished = publishedCia[ciaCourse] !== false;

    const updateScore = (roll, field, max, raw) => {
      const parsed = raw === "" ? 0 : Math.max(0, Math.min(max, Number(raw) || 0));
      setCiaMarks((prev) => ({
        ...prev,
        [ciaCourse]: (prev[ciaCourse] || []).map((row) =>
          row.roll === roll ? { ...row, [field]: parsed } : row
        ),
      }));
    };

    return (
      <div className="stack">
        <TabBar
          tabs={[
            { id: "duties", label: `Exam Duties (${examDuties.length})` },
            { id: "cia", label: "CIA / Internal Marks Entry" },
          ]}
          active={examTab}
          onChange={setExamTab}
          label="Faculty examination modules"
        />

        {examTab === "duties" ? (
          <div className="stack">
            {examDuties.map((duty) => (
              <article key={duty.id} className="list-row">
                <div>
                  <span className="code">{duty.when}</span>
                  <h3>{duty.title}</h3>
                  <p>{duty.detail}</p>
                </div>
                <Pill tone={duty.tone}>{duty.status}</Pill>
              </article>
            ))}
          </div>
        ) : (
          <div className="stack">
            <div className="panel-head">
              <div className="button-row wrap">
                <label htmlFor={`${cid}-ciacourse`} className="input-label inline-label">
                  Course:
                </label>
                <select
                  id={`${cid}-ciacourse`}
                  className="select-field inline-select"
                  value={ciaCourse}
                  onChange={(e) => setCiaCourse(e.target.value)}
                >
                  <option value="CS301">CS301 · Data Structures & Algorithms</option>
                  <option value="CS305">CS305 · Operating Systems</option>
                </select>
                <Pill tone={isPublished ? "good" : "warn"}>
                  {isPublished ? "Published to Students" : "Draft Mode"}
                </Pill>
              </div>
              <div className="button-row">
                <button
                  type="button"
                  className="quiet"
                  onClick={() => {
                    setPublishedCia((prev) => ({ ...prev, [ciaCourse]: false }));
                    onToast(`Saved ${ciaCourse} CIA marks as draft`);
                  }}
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  className="primary slim"
                  onClick={() => {
                    setPublishedCia((prev) => ({ ...prev, [ciaCourse]: true }));
                    onToast(`Published ${ciaCourse} internal marks — visible to students now.`);
                  }}
                >
                  Publish Marks
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <caption className="sr">CIA Marks Entry for {ciaCourse}</caption>
                <thead>
                  <tr>
                    <th scope="col">PRN</th>
                    <th scope="col">Student Name</th>
                    <th scope="col">CIA-1 (Max 20)</th>
                    <th scope="col">CIA-2 (Max 20)</th>
                    <th scope="col">Term Work (Max 10)</th>
                    <th scope="col">Total (50)</th>
                    <th scope="col">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {ciaRows.map((row) => {
                    const total = row.cia1 + row.cia2 + row.tw;
                    const pass = total >= 20;
                    return (
                      <tr key={row.roll}>
                        <th scope="row" className="mono">{row.roll}</th>
                        <td>{row.name}</td>
                        <td>
                          <input
                            type="number"
                            min={0}
                            max={20}
                            aria-label={`${row.name} CIA-1`}
                            className="score-input"
                            value={row.cia1}
                            onChange={(e) => updateScore(row.roll, "cia1", 20, e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min={0}
                            max={20}
                            aria-label={`${row.name} CIA-2`}
                            className="score-input"
                            value={row.cia2}
                            onChange={(e) => updateScore(row.roll, "cia2", 20, e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min={0}
                            max={10}
                            aria-label={`${row.name} Term Work`}
                            className="score-input"
                            value={row.tw}
                            onChange={(e) => updateScore(row.roll, "tw", 10, e.target.value)}
                          />
                        </td>
                        <td><strong>{total} / 50</strong></td>
                        <td>
                          <Pill tone={pass ? "good" : "bad"}>{pass ? "Pass" : "Detained"}</Pill>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Mentor Advisees & Student Approvals
  if (section === "records") {
    const filteredAdvisees = advisees.filter((student) => {
      const matchesQuery = `${student.name} ${student.roll}`
        .toLowerCase()
        .includes(advQuery.trim().toLowerCase());
      const matchesStanding = standingFilter === "All" || student.standing === standingFilter;
      return matchesQuery && matchesStanding;
    });

    const columns = [
      { key: "roll", label: "PRN", sortable: true },
      { key: "name", label: "Student", sortable: true },
      { key: "program", label: "Program", sortable: true },
      {
        key: "attendance",
        label: "Attendance",
        sortable: true,
        type: "number",
        render: (row) => `${row.attendance}%`,
      },
      {
        key: "cgpa",
        label: "CGPA",
        sortable: true,
        type: "number",
        render: (row) => <strong>{row.cgpa.toFixed(2)}</strong>,
      },
      {
        key: "standing",
        label: "Standing",
        sortable: true,
        render: (row) => (
          <Pill tone={row.standing === "Good" ? "good" : row.standing === "Watch" ? "warn" : "bad"}>
            {row.standing}
          </Pill>
        ),
      },
    ];

    return (
      <div className="stack">
        <TabBar
          tabs={[
            { id: "advisees", label: `Mentor Advisees (${advisees.length})` },
            { id: "approvals", label: `Student Approvals (${pendingApprovals} Pending)` },
          ]}
          active={recordsTab}
          onChange={setRecordsTab}
          label="Mentoring and student approval tabs"
        />

        {recordsTab === "advisees" ? (
          <div className="stack">
            <div className="panel-head">
              <search className="search-grow">
                <div className="search">
                  <Icon name="search" />
                  <label htmlFor={`${cid}-advsearch`} className="sr">
                    Search advisees by name or PRN
                  </label>
                  <input
                    id={`${cid}-advsearch`}
                    type="search"
                    placeholder="Search advisee by name or PRN..."
                    value={advQuery}
                    onChange={(e) => setAdvQuery(e.target.value)}
                  />
                </div>
              </search>
              <div className="button-row wrap">
                {["All", "Good", "Watch", "Low"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={standingFilter === st ? "primary slim" : "quiet"}
                    aria-pressed={standingFilter === st}
                    onClick={() => setStandingFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <p className="muted-copy">Click any student PRN to open their mentoring log and contact details.</p>

            <SortableTable
              caption="Assigned Faculty Mentor Advisees"
              columns={columns}
              rows={filteredAdvisees}
              rowKey="roll"
              defaultSortKey="roll"
              onRowClick={(row) => {
                setSelectedAdvisee(row);
                setMentorDraft(row.mentorNote || "");
              }}
            />
          </div>
        ) : (
          <div className="stack">
            <article className="panel">
              <h2>Attendance Condonation Requests</h2>
              <div className="stack compact-stack">
                {condonations.map((req) => (
                  <div key={req.id} className="sub-row">
                    <div>
                      <span className="code">{req.id} · {req.studentName || "Arjun Mehta"} · {req.course}</span>
                      <strong>{req.reason}</strong>
                      <small>{req.dates} · {req.classes} classes</small>
                    </div>
                    <div className="button-row wrap">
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
                      {req.status === "Pending Review" ? (
                        <>
                          <button
                            type="button"
                            className="primary slim"
                            onClick={() => {
                              setCondonations((prev) =>
                                prev.map((c) => (c.id === req.id ? { ...c, status: "Approved" } : c))
                              );
                              onToast(`Approved condonation ${req.id}`);
                            }}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="quiet small-btn"
                            onClick={() => {
                              setCondonations((prev) =>
                                prev.map((c) => (c.id === req.id ? { ...c, status: "Declined" } : c))
                              );
                              onToast(`Declined condonation ${req.id}`);
                            }}
                          >
                            Decline
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="panel">
              <h2>Hostel Gate Pass / Outpass Requests</h2>
              <div className="stack compact-stack">
                {gatePasses.map((gp) => (
                  <div key={gp.id} className="sub-row">
                    <div>
                      <span className="code">{gp.id} · {gp.studentName} ({gp.prn})</span>
                      <strong>{gp.destination}</strong>
                      <small>{gp.hostel} · Out: {gp.outTime} · Return: {gp.returnTime}</small>
                    </div>
                    <div className="button-row wrap">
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
                      {gp.status === "Pending Approval" ? (
                        <>
                          <button
                            type="button"
                            className="primary slim"
                            onClick={() => {
                              setGatePasses((prev) =>
                                prev.map((g) => (g.id === gp.id ? { ...g, status: "Approved" } : g))
                              );
                              onToast(`Approved Gate Pass ${gp.id} for ${gp.studentName}`);
                            }}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="quiet small-btn"
                            onClick={() => {
                              setGatePasses((prev) =>
                                prev.map((g) => (g.id === gp.id ? { ...g, status: "Rejected" } : g))
                              );
                              onToast(`Rejected Gate Pass ${gp.id}`);
                            }}
                          >
                            Reject
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        )}

        <Modal
          open={Boolean(selectedAdvisee)}
          onClose={() => setSelectedAdvisee(null)}
          title={selectedAdvisee?.name || "Student Profile"}
          subtitle={selectedAdvisee ? `PRN ${selectedAdvisee.roll} · ${selectedAdvisee.program}` : ""}
        >
          {selectedAdvisee ? (
            <form
              className="modal-stack"
              onSubmit={(e) => {
                e.preventDefault();
                setAdvisees((prev) =>
                  prev.map((a) =>
                    a.roll === selectedAdvisee.roll ? { ...a, mentorNote: mentorDraft.trim() } : a
                  )
                );
                onToast(`Updated mentor log for ${selectedAdvisee.name}`);
                setSelectedAdvisee(null);
              }}
            >
              <dl className="sheet-grid">
                <div><dt>Attendance</dt><dd>{selectedAdvisee.attendance}%</dd></div>
                <div><dt>CGPA</dt><dd>{selectedAdvisee.cgpa.toFixed(2)}</dd></div>
                <div><dt>Email</dt><dd>{selectedAdvisee.email}</dd></div>
                <div><dt>Mobile</dt><dd>{selectedAdvisee.phone}</dd></div>
              </dl>
              <div className="input-group">
                <label htmlFor={`${cid}-mnote`} className="input-label">
                  Faculty Mentor Remark
                </label>
                <textarea
                  id={`${cid}-mnote`}
                  className="textarea-field"
                  rows={3}
                  value={mentorDraft}
                  onChange={(e) => setMentorDraft(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="quiet" onClick={() => setSelectedAdvisee(null)}>
                  Close
                </button>
                <button type="submit" className="primary slim">
                  Save Remark
                </button>
              </div>
            </form>
          ) : null}
        </Modal>
      </div>
    );
  }

  // Faculty HRMS & Leave (SIMBA-HRMS)
  return (
    <div className="stack">
      <div className="stat-grid">
        {leaveBalances.map((lb) => (
          <Stat
            key={lb.code}
            label={`${lb.name} (${lb.code})`}
            value={`${lb.total - lb.used} left`}
            hint={`Used ${lb.used} of ${lb.total} days`}
          />
        ))}
      </div>

      <div className="split">
        <article className="panel">
          <div className="panel-head compact">
            <h2>Leave Applications</h2>
            <button type="button" className="primary slim" onClick={() => setLeaveModalOpen(true)}>
              <Icon name="plus" /> Apply Leave
            </button>
          </div>
          <div className="stack compact-stack">
            {leaveHistory.map((item) => (
              <div key={item.id} className="sub-row">
                <div>
                  <span className="code">{item.id} · {item.type}</span>
                  <strong>{item.dates} ({item.days} day{item.days > 1 ? "s" : ""})</strong>
                  <small>{item.reason}</small>
                </div>
                <Pill tone={item.status === "Approved" ? "good" : "warn"}>{item.status}</Pill>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h2>SIMBA-HRMS Payslips</h2>
          <div className="stack compact-stack">
            {facultyPayslips.map((slip) => (
              <div key={slip.month} className="sub-row">
                <div>
                  <strong>{slip.month}</strong>
                  <small>Net Pay: {formatINR(slip.net)}</small>
                </div>
                <div className="button-row">
                  <Pill tone="good">{slip.status}</Pill>
                  <button
                    type="button"
                    className="quiet small-btn"
                    onClick={() => setPayslipTarget(slip)}
                  >
                    View Slip
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      <Modal
        open={leaveModalOpen}
        onClose={() => setLeaveModalOpen(false)}
        title="Apply for Faculty Leave"
        subtitle="SIMBA-HRMS · Sandip University"
      >
        <form
          className="modal-stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!leaveDates.trim() || !leaveReason.trim()) return;
            const daysNum = Math.max(1, Number(leaveDays) || 1);
            const selectedBal = leaveBalances.find((b) => b.code === leaveType);
            const newLeave = {
              id: `LV-${210 + leaveHistory.length}`,
              type: `${selectedBal?.name || leaveType} (${leaveType})`,
              dates: leaveDates.trim(),
              days: daysNum,
              reason: leaveReason.trim(),
              status: "Pending HOD Approval",
            };
            setLeaveHistory((prev) => [newLeave, ...prev]);
            setLeaveBalances((prev) =>
              prev.map((b) => (b.code === leaveType ? { ...b, used: b.used + daysNum } : b))
            );
            setLeaveDates("");
            setLeaveReason("");
            setLeaveModalOpen(false);
            onToast(`Leave application ${newLeave.id} submitted to HOD.`);
          }}
        >
          <div className="input-group">
            <label htmlFor={`${cid}-ltype`} className="input-label">Leave Type</label>
            <select
              id={`${cid}-ltype`}
              className="select-field"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
            >
              {leaveBalances.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name} ({b.total - b.used} available)
                </option>
              ))}
            </select>
          </div>
          <div className="two-inputs">
            <div className="input-group">
              <label htmlFor={`${cid}-ldates`} className="input-label">
                Date(s) <span aria-hidden="true">*</span>
              </label>
              <div className="field">
                <input
                  id={`${cid}-ldates`}
                  type="text"
                  required
                  placeholder="e.g. 18 Dec – 19 Dec 2026"
                  value={leaveDates}
                  onChange={(e) => setLeaveDates(e.target.value)}
                />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor={`${cid}-ldays`} className="input-label">Total Days</label>
              <div className="field">
                <input
                  id={`${cid}-ldays`}
                  type="number"
                  min="1"
                  max="15"
                  value={leaveDays}
                  onChange={(e) => setLeaveDays(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="input-group">
            <label htmlFor={`${cid}-lreason`} className="input-label">
              Purpose / Alternative Class Arrangement <span aria-hidden="true">*</span>
            </label>
            <textarea
              id={`${cid}-lreason`}
              className="textarea-field"
              rows={3}
              required
              placeholder="Specify reason and substitute faculty arrangement..."
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="quiet" onClick={() => setLeaveModalOpen(false)}>Cancel</button>
            <button type="submit" className="primary slim">Submit Application</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(payslipTarget)}
        onClose={() => setPayslipTarget(null)}
        title={`Salary Slip · ${payslipTarget?.month || ""}`}
        subtitle={`${university.name} · SIMBA-HRMS`}
        wide
      >
        {payslipTarget ? (
          <div className="printable-sheet">
            <div className="sheet-header">
              <div>
                <strong>SANDIP UNIVERSITY · PAYROLL</strong>
                <small>{user.school}</small>
              </div>
              <Pill tone="good">{payslipTarget.status}</Pill>
            </div>
            <dl className="sheet-grid">
              <div><dt>Employee Name</dt><dd>{user.name}</dd></div>
              <div><dt>Employee ID</dt><dd className="mono">{user.employeeId}</dd></div>
              <div><dt>Designation</dt><dd>{user.title}</dd></div>
              <div><dt>Department</dt><dd>{user.department}</dd></div>
              <div><dt>Gross Earnings</dt><dd>{formatINR(payslipTarget.gross)}</dd></div>
              <div><dt>Deductions (PF / TDS)</dt><dd>{formatINR(payslipTarget.deductions)}</dd></div>
            </dl>
            <div className="sheet-total">
              <span>Net Salary Credited</span>
              <strong>{formatINR(payslipTarget.net)}</strong>
            </div>
            <div className="modal-actions">
              <button type="button" className="quiet" onClick={() => window.print()}>
                <Icon name="printer" /> Print Payslip
              </button>
              <button type="button" className="primary slim" onClick={() => setPayslipTarget(null)}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
