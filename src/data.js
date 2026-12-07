export const university = {
  name: "Sandip University",
  shortName: "SANDIP UNIVERSITY",
  portal: "ERP Portal",
  tagline: "NAAC 'A' Grade · UGC Recognized",
  session: "2026–27 · Odd Semester",
  campuses: [
    { id: "nashik", label: "Nashik Campus", city: "Mahiravani, Trimbak Road, Nashik" },
    { id: "sijoul", label: "Sijoul Campus", city: "Madhubani, Sijoul, Bihar" },
  ],
  helpline: "erp.support@sandipuniversity.edu.in",
};

export const campusDetails = {
  nashik: {
    examCenter: "Nashik Campus · SOCSE Academic Block",
    hostelDefault: "Vishwakarma Hostel · B-204",
    busRoutes: [
      { route: "Route N-01 · CBS & College Road", pickup: "07:35 AM", campusEta: "08:30 AM", returnTime: "04:45 PM", seats: "12 seats open" },
      { route: "Route N-04 · Gangapur Road & Satpur", pickup: "07:45 AM", campusEta: "08:35 AM", returnTime: "04:45 PM", seats: "8 seats open" },
      { route: "Route N-07 · Panchavati & Dwarka", pickup: "07:25 AM", campusEta: "08:30 AM", returnTime: "04:45 PM", seats: "19 seats open" },
      { route: "Route N-11 · Nashik Road & Jail Road", pickup: "07:15 AM", campusEta: "08:35 AM", returnTime: "04:45 PM", seats: "6 seats open" },
    ],
    messMenu: [
      { day: "Mon", breakfast: "Poha, Jalebi & Tea", lunch: "Paneer Masala, Dal Tadka, Roti, Rice", dinner: "Aloo Gobi, Rajma, Chapati, Gulab Jamun" },
      { day: "Wed", breakfast: "Idli Sambar & Chutney", lunch: "Chole Bhature, Jeera Rice, Curd", dinner: "Veg Kolhapuri, Dal Fry, Roti, Kheer" },
      { day: "Fri", breakfast: "Aloo Paratha & Curd", lunch: "Mix Veg, Kadhi Pakora, Steamed Rice", dinner: "Matar Paneer, Dal, Phulka, Fruit Custard" },
    ],
  },
  sijoul: {
    examCenter: "Sijoul Campus · Engineering Block A",
    hostelDefault: "Aryabhatta Hostel · C-112",
    busRoutes: [
      { route: "Route S-01 · Madhubani Station", pickup: "07:40 AM", campusEta: "08:25 AM", returnTime: "04:30 PM", seats: "15 seats open" },
      { route: "Route S-03 · Jhanjharpur & Sakri", pickup: "07:30 AM", campusEta: "08:30 AM", returnTime: "04:30 PM", seats: "9 seats open" },
      { route: "Route S-05 · Darbhanga Town Express", pickup: "07:10 AM", campusEta: "08:35 AM", returnTime: "04:30 PM", seats: "4 seats open" },
    ],
    messMenu: [
      { day: "Mon", breakfast: "Sattu Paratha & Pickle", lunch: "Dal Tadka, Aloo Bhujia, Rice, Roti", dinner: "Paneer Butter Masala, Dal, Chapati" },
      { day: "Wed", breakfast: "Upma & Coconut Chutney", lunch: "Rajma Chawal, Mix Veg, Salad", dinner: "Chana Masala, Jeera Rice, Roti, Halwa" },
      { day: "Fri", breakfast: "Chole & Puri", lunch: "Kadhi Rice, Bhindi Fry, Roti", dinner: "Veg Pulao, Raita, Dal Fry, Sweet" },
    ],
  },
};

export const accounts = [
  {
    username: "student",
    prn: "230105130048",
    password: "student123",
    role: "student",
    name: "Arjun Mehta",
    title: "B.Tech Computer Science & Engineering",
    school: "School of Computer Sciences & Engineering",
    department: "Semester V · Section B",
    roll: "230105130048",
    seatNo: "SU26CS048",
    email: "arjun.mehta@sandipuniversity.edu.in",
    phone: "+91 98230 41128",
    advisor: "Dr. Anika Rao",
    batch: "2023 – 2027",
    campus: "nashik",
    hostel: "Vishwakarma Hostel · B-204",
    cgpa: "8.64",
    completedCredits: 84,
    activeBacklogs: 0,
  },
  {
    username: "faculty",
    prn: "SU-FAC-1042",
    password: "faculty123",
    role: "faculty",
    name: "Dr. Anika Rao",
    title: "Associate Professor",
    school: "School of Computer Sciences & Engineering",
    department: "Computer Science & Engineering",
    employeeId: "SU-FAC-1042",
    email: "anika.rao@sandipuniversity.edu.in",
    phone: "+91 98221 77410",
    cabin: "SOCSE Block · Room 214",
    campus: "nashik",
    designation: "Academic Coordinator & Faculty Mentor",
  },
];

export const loginServices = [
  { id: "academics", label: "Academics & LMS", icon: "book" },
  { id: "attendance", label: "Attendance & CIA", icon: "calendar" },
  { id: "exams", label: "Exams & Hall Tickets", icon: "check" },
  { id: "fees", label: "Fee Ledger & Pay", icon: "wallet" },
  { id: "placement", label: "Campus & T&P Cell", icon: "award" },
  { id: "hrms", label: "SIMBA Faculty HRMS", icon: "users" },
];

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const times = ["09:00", "10:15", "11:30", "14:00", "15:15"];

export const initialStudentCourses = [
  {
    code: "CS301",
    name: "Data Structures & Algorithms",
    faculty: "Dr. Anika Rao",
    credits: 4,
    type: "Theory + Lab",
    syllabusProgress: 82,
    room: "SOCSE Lab 2",
    materials: [
      { title: "Unit 4: Balanced Search Trees & AVL", type: "PDF · 2.4 MB", updated: "02 Dec 2026" },
      { title: "Graph Algorithms & Shortest Path Notes", type: "Slides · 3.1 MB", updated: "26 Nov 2026" },
    ],
  },
  {
    code: "CS305",
    name: "Operating Systems",
    faculty: "Dr. Anika Rao",
    credits: 4,
    type: "Theory",
    syllabusProgress: 76,
    room: "SOCSE 214",
    materials: [
      { title: "Unit 3: Deadlocks & Banker's Algorithm", type: "PDF · 1.8 MB", updated: "04 Dec 2026" },
      { title: "Virtual Memory & Page Replacement Lab Manual", type: "PDF · 1.2 MB", updated: "22 Nov 2026" },
    ],
  },
  {
    code: "CS310",
    name: "Database Management Systems",
    faculty: "Prof. Sameer Kulkarni",
    credits: 4,
    type: "Theory + Lab",
    syllabusProgress: 88,
    room: "SOCSE 118",
    materials: [
      { title: "Unit 5: BCNF, Transactions & Concurrency", type: "PDF · 2.9 MB", updated: "03 Dec 2026" },
    ],
  },
  {
    code: "CS318",
    name: "Software Engineering & Agile",
    faculty: "Prof. Meenakshi Patil",
    credits: 3,
    type: "Theory",
    syllabusProgress: 74,
    room: "SOCSE 220",
    materials: [
      { title: "SRS IEEE 830 Template & Case Study", type: "DOCX · 640 KB", updated: "29 Nov 2026" },
    ],
  },
  {
    code: "HS304",
    name: "Engineering Economics & Ethics",
    faculty: "Dr. Rajeshwar Deshmukh",
    credits: 2,
    type: "Seminar",
    syllabusProgress: 92,
    room: "Seminar Hall C",
    materials: [
      { title: "Case Studies on Intellectual Property Rights", type: "PDF · 980 KB", updated: "19 Nov 2026" },
    ],
  },
];

export const initialAssignments = [
  {
    id: "ASG-101",
    courseCode: "CS301",
    courseName: "Data Structures & Algorithms",
    title: "Implement Dijkstra & Bellman-Ford in C++/Java",
    due: "10 Dec 2026",
    maxMarks: 20,
    status: "Pending",
    submissionNote: "",
    submittedAt: "",
    score: null,
  },
  {
    id: "ASG-102",
    courseCode: "CS305",
    courseName: "Operating Systems",
    title: "CPU Scheduling Simulator (SJF & Round Robin)",
    due: "08 Dec 2026",
    maxMarks: 20,
    status: "Submitted",
    submissionNote: "github.com/arjunmehta/os-scheduler-sim",
    submittedAt: "05 Dec 2026",
    score: null,
  },
  {
    id: "ASG-103",
    courseCode: "CS310",
    courseName: "Database Management Systems",
    title: "ER Diagram & Normalized Schema for Hospital ERP",
    due: "28 Nov 2026",
    maxMarks: 20,
    score: 18,
    status: "Graded",
    submissionNote: "ER_Hospital_230105130048.pdf",
    submittedAt: "26 Nov 2026",
  },
];

export const studentWeek = [
  { day: "Mon", time: "09:00", code: "CS301", name: "Data Structures", room: "Lab 2" },
  { day: "Mon", time: "10:15", code: "CS305", name: "Operating Systems", room: "214" },
  { day: "Mon", time: "14:00", code: "HS304", name: "Engg. Economics", room: "Hall C" },
  { day: "Tue", time: "09:00", code: "CS310", name: "Database Systems", room: "118" },
  { day: "Tue", time: "11:30", code: "CS318", name: "Software Engg.", room: "220" },
  { day: "Wed", time: "09:00", code: "CS301", name: "Data Structures", room: "Lab 2" },
  { day: "Wed", time: "10:15", code: "CS305", name: "Operating Systems", room: "214" },
  { day: "Thu", time: "11:30", code: "CS318", name: "Software Engg.", room: "220" },
  { day: "Thu", time: "14:00", code: "CS310", name: "DBMS Lab", room: "Lab 4" },
  { day: "Fri", time: "09:00", code: "CS310", name: "Database Systems", room: "118" },
  { day: "Fri", time: "11:30", code: "CS305", name: "OS Practical", room: "Lab 1" },
  { day: "Sat", time: "10:15", code: "HS304", name: "Ethics Workshop", room: "Hall C" },
];

export const facultyCourses = [
  {
    code: "CS301",
    name: "Data Structures & Algorithms",
    section: "B",
    semester: "Sem V",
    students: 48,
    room: "SOCSE Lab 2",
    when: "Mon & Wed · 09:00",
  },
  {
    code: "CS305",
    name: "Operating Systems",
    section: "B",
    semester: "Sem V",
    students: 46,
    room: "SOCSE 214",
    when: "Mon & Wed · 10:15",
  },
  {
    code: "CS310",
    name: "Database Management Systems",
    section: "A",
    semester: "Sem V",
    students: 44,
    room: "SOCSE 118",
    when: "Thu & Fri · Afternoon",
  },
  {
    code: "CS399",
    name: "Capstone Project Seminar",
    section: "B",
    semester: "Sem VII",
    students: 18,
    room: "Seminar Hall C",
    when: "Sat · 10:15",
  },
];

export const facultyWeek = [
  { day: "Mon", time: "09:00", code: "CS301", name: "Data Structures (Sec B)", room: "Lab 2" },
  { day: "Mon", time: "10:15", code: "CS305", name: "Operating Systems (Sec B)", room: "214" },
  { day: "Tue", time: "14:00", code: "CS399", name: "Project Mentoring", room: "Cabin 214" },
  { day: "Wed", time: "09:00", code: "CS301", name: "Data Structures (Sec B)", room: "Lab 2" },
  { day: "Wed", time: "10:15", code: "CS305", name: "Operating Systems (Sec B)", room: "214" },
  { day: "Thu", time: "14:00", code: "CS310", name: "Database Systems (Sec A)", room: "118" },
  { day: "Fri", time: "09:00", code: "CS310", name: "Database Systems (Sec A)", room: "118" },
  { day: "Sat", time: "10:15", code: "CS399", name: "Capstone Seminar", room: "Hall C" },
];

export const initialStudentAttendance = [
  { code: "CS301", name: "Data Structures & Algorithms", type: "Theory & Lab", held: 42, attended: 38 },
  { code: "CS305", name: "Operating Systems", type: "Theory & Lab", held: 40, attended: 29 },
  { code: "CS310", name: "Database Management Systems", type: "Theory & Lab", held: 36, attended: 34 },
  { code: "CS318", name: "Software Engineering & Agile", type: "Theory", held: 28, attended: 25 },
  { code: "HS304", name: "Engineering Economics & Ethics", type: "Seminar", held: 16, attended: 15 },
];

export const initialCondonationRequests = [
  {
    id: "CND-402",
    studentName: "Arjun Mehta",
    prn: "230105130048",
    course: "CS305 · Operating Systems",
    reason: "Inter-University Smart India Hackathon participation (Pune)",
    dates: "18 Nov – 20 Nov 2026",
    classes: 3,
    status: "Approved",
  },
];

export const initialGatePasses = [
  {
    id: "GP-812",
    studentName: "Arjun Mehta",
    prn: "230105130048",
    hostel: "Vishwakarma Hostel · B-204",
    destination: "Nashik City (Medical Checkup)",
    outTime: "08 Dec 2026 · 04:00 PM",
    returnTime: "08 Dec 2026 · 08:30 PM",
    status: "Pending Approval",
  },
];

export const studentExams = [
  {
    code: "CS305",
    name: "Operating Systems",
    when: "12 Dec 2026 · 10:00 – 13:00",
    hall: "Academic Block A · Hall 202",
    seat: "B-14",
    status: "Hall Ticket Issued",
    tone: "good",
  },
  {
    code: "CS310",
    name: "Database Management Systems",
    when: "14 Dec 2026 · 10:00 – 13:00",
    hall: "Academic Block A · Hall 104",
    seat: "B-14",
    status: "Hall Ticket Issued",
    tone: "good",
  },
  {
    code: "CS301",
    name: "Data Structures & Algorithms",
    when: "16 Dec 2026 · 10:00 – 13:00",
    hall: "SOCSE Block · Lab 2",
    seat: "Terminal 14",
    status: "Scheduled",
    tone: "neutral",
  },
  {
    code: "CS318",
    name: "Software Engineering & Agile",
    when: "19 Dec 2026 · 10:00 – 13:00",
    hall: "Academic Block B · Hall 301",
    seat: "B-14",
    status: "Scheduled",
    tone: "neutral",
  },
];

export const semesterHistory = [
  { semester: "Sem I", sgpa: 8.12, credits: 20 },
  { semester: "Sem II", sgpa: 8.45, credits: 21 },
  { semester: "Sem III", sgpa: 8.76, credits: 21 },
  { semester: "Sem IV", sgpa: 8.94, credits: 22 },
];

export const gradePointsMap = [
  { grade: "O (Outstanding)", points: 10 },
  { grade: "A+ (Excellent)", points: 9 },
  { grade: "A (Very Good)", points: 8 },
  { grade: "B+ (Good)", points: 7 },
  { grade: "B (Above Avg)", points: 6 },
  { grade: "C (Pass)", points: 5 },
];

export const results = [
  { code: "CS214", name: "Computer Networks", semester: "Sem 4", grade: "A", points: 9, credits: 4 },
  { code: "CS208", name: "Discrete Mathematics", semester: "Sem 4", grade: "A+", points: 10, credits: 4 },
  { code: "CS220", name: "Theory of Computation", semester: "Sem 4", grade: "B+", points: 8, credits: 3 },
  { code: "CS224", name: "Microprocessors & Interfacing", semester: "Sem 4", grade: "A", points: 9, credits: 4 },
  { code: "CS202", name: "Object-Oriented Design", semester: "Sem 3", grade: "A", points: 9, credits: 4 },
  { code: "CS204", name: "Digital Logic Design", semester: "Sem 3", grade: "A+", points: 10, credits: 4 },
  { code: "HS201", name: "Technical Writing", semester: "Sem 3", grade: "A-", points: 8, credits: 2 },
];

export const initialFees = [
  {
    id: "FEE-TUI-26",
    head: "Academic Tuition Fee (Odd Sem 2026–27)",
    dueDate: "15 Aug 2026",
    amount: 72500,
    paid: 72500,
    status: "Paid",
  },
  {
    id: "FEE-HOS-26",
    head: "Hostel & Mess Charges (Vishwakarma B-204)",
    dueDate: "20 Aug 2026",
    amount: 42000,
    paid: 42000,
    status: "Paid",
  },
  {
    id: "FEE-EXM-26",
    head: "End-Semester Examination Form Fee (Sem V)",
    dueDate: "10 Dec 2026",
    amount: 2400,
    paid: 0,
    status: "Due",
  },
  {
    id: "FEE-LIB-26",
    head: "Central Library & Tech Lab Caution Renewal",
    dueDate: "15 Dec 2026",
    amount: 1200,
    paid: 0,
    status: "Due",
  },
];

export const initialTransactions = [
  {
    receiptNo: "SU/RCPT/2026/08412",
    date: "14 Aug 2026",
    head: "Academic Tuition Fee (Odd Sem 2026–27)",
    mode: "UPI · HDFC",
    amount: 72500,
    status: "Success",
  },
  {
    receiptNo: "SU/RCPT/2026/08951",
    date: "19 Aug 2026",
    head: "Hostel & Mess Charges (Vishwakarma B-204)",
    mode: "NetBanking · SBI",
    amount: 42000,
    status: "Success",
  },
];

export const initialPlacementDrives = [
  {
    id: "TP-201",
    company: "TCS Digital & Prime",
    role: "Systems Engineer / SDE Intern",
    ctc: "7.0 – 9.0 LPA",
    minCgpa: 6.5,
    deadline: "15 Dec 2026",
    mode: "On-Campus · Nashik",
    applied: true,
  },
  {
    id: "TP-204",
    company: "Infosys Specialist Programmer",
    role: "Summer Internship + PPO",
    ctc: "9.5 LPA",
    minCgpa: 7.5,
    deadline: "18 Dec 2026",
    mode: "Virtual + On-Campus",
    applied: false,
  },
  {
    id: "TP-209",
    company: "Capgemini Exceller",
    role: "Software Analyst Trainee",
    ctc: "5.75 LPA",
    minCgpa: 6.0,
    deadline: "22 Dec 2026",
    mode: "On-Campus · Nashik",
    applied: false,
  },
  {
    id: "TP-212",
    company: "NVIDIA Graphics Pune",
    role: "Systems Software Intern",
    ctc: "₹45,000 / month",
    minCgpa: 8.8,
    deadline: "20 Dec 2026",
    mode: "Pune / Hybrid",
    applied: false,
  },
];

export const initialLibraryBooks = [
  {
    isbn: "978-0262046305",
    title: "Introduction to Algorithms (CLRS, 4th Ed.)",
    author: "Cormen, Leiserson, Rivest, Stein",
    dueDate: "14 Dec 2026",
    shelf: "CS-04 · Rack 12",
    renewed: 0,
  },
  {
    isbn: "978-1119800361",
    title: "Operating System Concepts (10th Ed.)",
    author: "Silberschatz, Galvin, Gagne",
    dueDate: "18 Dec 2026",
    shelf: "CS-02 · Rack 05",
    renewed: 1,
  },
  {
    isbn: "978-0078022159",
    title: "Database System Concepts (7th Ed.)",
    author: "Korth, Sudarshan",
    dueDate: "21 Dec 2026",
    shelf: "CS-09 · Rack 02",
    renewed: 0,
  },
];

export const academicCalendar = [
  { date: "10 Dec 2026", event: "Last date for Examination Fee & Condonation submission", tag: "Deadline" },
  { date: "12 Dec 2026", event: "Winter 2026 End-Semester Examinations commence", tag: "Examination" },
  { date: "24 Dec 2026", event: "Winter Vacation begins for Undergraduate Programs", tag: "Break" },
  { date: "04 Jan 2027", event: "Even Semester (2026–27) Registration & Classes reopen", tag: "Academic" },
];

export const initialDocRequests = [
  { id: "DOC-310", name: "Digital Student ID Card (2026–27)", date: "01 Aug 2026", status: "Active" },
  { id: "DOC-314", name: "Semester IV Official Grade Card", date: "18 Jul 2026", status: "Available" },
  { id: "DOC-319", name: "Institutional Email (@sandipuniversity.edu.in)", date: "05 Aug 2026", status: "Active" },
  { id: "DOC-325", name: "Bonafide Certificate (Internship)", date: "03 Dec 2026", status: "Processing" },
];

export const initialGrievances = [
  {
    id: "SC-9041",
    category: "Hostel & Campus",
    subject: "Wi-Fi access point slow on Vishwakarma 2nd floor",
    created: "01 Dec 2026",
    status: "In Progress",
    reply: "IT Cell scheduled router upgrade on 08 Dec.",
  },
];

export const notices = [
  {
    id: "NOT-01",
    category: "Examination",
    date: "05 Dec 2026",
    issuedBy: "Controller of Examinations",
    title: "Winter End-Semester Examinations begin 12 December 2026",
    summary: "Hall tickets are live under Examination. Carry your University ID card to the exam hall.",
    body: "All regular and backlog students of B.Tech, M.Tech, MBA, and Pharmacy programs are notified that Winter 2026 End-Semester Examinations commence on 12 December 2026. Download your verified Hall Ticket from the Examination section and report 30 minutes prior to the scheduled time with your Sandip University ID Card.",
  },
  {
    id: "NOT-02",
    category: "Academics",
    date: "03 Dec 2026",
    issuedBy: "Dean, Academics",
    title: "Attendance condonation & CIA mark verification deadline",
    summary: "Students below 75% attendance must submit medical/event proof before 10 December.",
    body: "As per Sandip University academic regulations, a minimum of 75% attendance in both theory and practicals is mandatory for appearing in End-Semester Examinations. Students representing the university in Hackathons, NSS, Sports, or with valid medical records may apply for condonation under the Attendance module by 10 December 2026.",
  },
  {
    id: "NOT-03",
    category: "Accounts",
    date: "01 Dec 2026",
    issuedBy: "Accounts & Finance Office",
    title: "Last date for Semester V Examination Fee without late fine",
    summary: "Clear pending examination fees via the ERP Fee Ledger before 10 December.",
    body: "Students are advised to clear their Examination Form Fee (₹2,400) online through UPI, NetBanking, or Card on the Sandip University ERP portal before 10 December 2026 to avoid a late fee of ₹500.",
  },
];

export const examDuties = [
  {
    id: "DUTY-1",
    title: "Operating Systems (CS305) End-Term Question Paper",
    detail: "Submit Set A & Set B sealed question papers with solution key to COE.",
    when: "Due 10 Dec 2026",
    status: "Due Soon",
    tone: "warn",
  },
  {
    id: "DUTY-2",
    title: "Database Systems (CS310) Invigilation Duty",
    detail: "Academic Block A · Hall 104 · 09:45 – 13:00 · 44 candidates.",
    when: "14 Dec 2026",
    status: "Scheduled",
    tone: "neutral",
  },
  {
    id: "DUTY-3",
    title: "Data Structures (CS301) Practical Evaluation",
    detail: "External viva & lab marks verified and synced to examination cell.",
    when: "Published 28 Nov 2026",
    status: "Completed",
    tone: "good",
  },
];

export const initialCourseRosters = {
  CS301: [
    { roll: "230105130048", name: "Arjun Mehta", present: true },
    { roll: "230105130051", name: "Neha Kulkarni", present: true },
    { roll: "230105130055", name: "Rohan Desai", present: true },
    { roll: "230105130060", name: "Sara Iqbal", present: false },
    { roll: "230105130063", name: "Vikram Shah", present: true },
    { roll: "230105130071", name: "Meera Iyer", present: true },
    { roll: "230105130074", name: "Kabir Nair", present: false },
    { roll: "230105130081", name: "Ananya Joshi", present: true },
  ],
  CS305: [
    { roll: "230105130048", name: "Arjun Mehta", present: true },
    { roll: "230105130051", name: "Neha Kulkarni", present: true },
    { roll: "230105130055", name: "Rohan Desai", present: false },
    { roll: "230105130060", name: "Sara Iqbal", present: true },
    { roll: "230105130063", name: "Vikram Shah", present: true },
    { roll: "230105130071", name: "Meera Iyer", present: true },
    { roll: "230105130074", name: "Kabir Nair", present: false },
    { roll: "230105130081", name: "Ananya Joshi", present: true },
  ],
  CS310: [
    { roll: "230105130012", name: "Pranav Wagh", present: true },
    { roll: "230105130018", name: "Tanvi Shinde", present: true },
    { roll: "230105130024", name: "Omkar Bhosale", present: true },
    { roll: "230105130029", name: "Ishita Verma", present: false },
    { roll: "230105130033", name: "Siddharth More", present: true },
    { roll: "230105130037", name: "Aditi Chavan", present: true },
  ],
  CS399: [
    { roll: "220105130004", name: "Kunal Gaikwad", present: true },
    { roll: "220105130011", name: "Pooja Nikam", present: true },
    { roll: "220105130019", name: "Harshvardhan Kale", present: true },
    { roll: "220105130025", name: "Sneha Pawar", present: false },
  ],
};

export const initialFacultyCIA = {
  CS301: [
    { roll: "230105130048", name: "Arjun Mehta", cia1: 18, cia2: 19, tw: 9 },
    { roll: "230105130051", name: "Neha Kulkarni", cia1: 19, cia2: 18, tw: 10 },
    { roll: "230105130055", name: "Rohan Desai", cia1: 14, cia2: 15, tw: 8 },
    { roll: "230105130060", name: "Sara Iqbal", cia1: 12, cia2: 13, tw: 7 },
    { roll: "230105130063", name: "Vikram Shah", cia1: 17, cia2: 16, tw: 9 },
    { roll: "230105130071", name: "Meera Iyer", cia1: 20, cia2: 19, tw: 10 },
  ],
  CS305: [
    { roll: "230105130048", name: "Arjun Mehta", cia1: 15, cia2: 17, tw: 8 },
    { roll: "230105130051", name: "Neha Kulkarni", cia1: 18, cia2: 17, tw: 9 },
    { roll: "230105130055", name: "Rohan Desai", cia1: 13, cia2: 14, tw: 7 },
    { roll: "230105130060", name: "Sara Iqbal", cia1: 11, cia2: 12, tw: 7 },
    { roll: "230105130063", name: "Vikram Shah", cia1: 16, cia2: 16, tw: 8 },
    { roll: "230105130071", name: "Meera Iyer", cia1: 19, cia2: 18, tw: 9 },
  ],
};

export const initialOtherCIA = [
  { code: "CS310", name: "Database Management Systems", cia1: 19, cia2: 18, tw: 10, max: 50 },
  { code: "CS318", name: "Software Engineering & Agile", cia1: 16, cia2: 17, tw: 9, max: 50 },
  { code: "HS304", name: "Engineering Economics & Ethics", cia1: 18, cia2: 18, tw: 9, max: 50 },
];

export const initialAdvisees = [
  {
    roll: "230105130048",
    name: "Arjun Mehta",
    program: "B.Tech CSE · Sem V",
    attendance: 87,
    cgpa: 8.64,
    standing: "Good",
    email: "arjun.mehta@sandipuniversity.edu.in",
    phone: "+91 98230 41128",
    mentorNote: "Consistent lab performance; participating in SIH.",
  },
  {
    roll: "230105130051",
    name: "Neha Kulkarni",
    program: "B.Tech CSE · Sem V",
    attendance: 94,
    cgpa: 9.18,
    standing: "Good",
    email: "neha.kulkarni@sandipuniversity.edu.in",
    phone: "+91 98231 54012",
    mentorNote: "Class topper candidate; recommended for research track.",
  },
  {
    roll: "230105130055",
    name: "Rohan Desai",
    program: "B.Tech CSE · Sem V",
    attendance: 79,
    cgpa: 7.45,
    standing: "Watch",
    email: "rohan.desai@sandipuniversity.edu.in",
    phone: "+91 97654 22190",
    mentorNote: "Advised to attend extra OS practical sessions.",
  },
  {
    roll: "230105130060",
    name: "Sara Iqbal",
    program: "B.Tech CSE · Sem V",
    attendance: 71,
    cgpa: 7.12,
    standing: "Low",
    email: "sara.iqbal@sandipuniversity.edu.in",
    phone: "+91 98902 18445",
    mentorNote: "Parent intimation sent for attendance below 75%.",
  },
  {
    roll: "230105130063",
    name: "Vikram Shah",
    program: "B.Tech CSE · Sem V",
    attendance: 88,
    cgpa: 8.21,
    standing: "Good",
    email: "vikram.shah@sandipuniversity.edu.in",
    phone: "+91 98220 39811",
    mentorNote: "Active in Coding Club; strong DBMS score.",
  },
  {
    roll: "230105130071",
    name: "Meera Iyer",
    program: "B.Tech CSE · Sem V",
    attendance: 96,
    cgpa: 9.42,
    standing: "Good",
    email: "meera.iyer@sandipuniversity.edu.in",
    phone: "+91 99210 66541",
    mentorNote: "Published paper draft for IEEE student chapter.",
  },
  {
    roll: "230105130074",
    name: "Kabir Nair",
    program: "B.Tech CSE · Sem V",
    attendance: 73,
    cgpa: 6.95,
    standing: "Low",
    email: "kabir.nair@sandipuniversity.edu.in",
    phone: "+91 98601 77812",
    mentorNote: "Medical certificate pending verification.",
  },
  {
    roll: "230105130081",
    name: "Ananya Joshi",
    program: "B.Tech CSE · Sem V",
    attendance: 91,
    cgpa: 8.85,
    standing: "Good",
    email: "ananya.joshi@sandipuniversity.edu.in",
    phone: "+91 98500 31029",
    mentorNote: "Placement readiness track · Batch A.",
  },
];

export const initialLeaveBalances = [
  { code: "CL", name: "Casual Leave", used: 3, total: 12 },
  { code: "EL", name: "Earned Leave", used: 4, total: 15 },
  { code: "OD", name: "On-Duty / Academic", used: 2, total: 10 },
  { code: "ML", name: "Medical Leave", used: 0, total: 10 },
];

export const initialLeaveHistory = [
  {
    id: "LV-209",
    type: "On-Duty / Academic (OD)",
    dates: "21 Nov – 22 Nov 2026",
    days: 2,
    reason: "IEEE International Conference Paper Presentation, Pune",
    status: "Approved",
  },
  {
    id: "LV-184",
    type: "Casual Leave (CL)",
    dates: "14 Oct 2026",
    days: 1,
    reason: "Personal family commitment",
    status: "Approved",
  },
];

export const facultyPayslips = [
  { month: "November 2026", gross: 118500, deductions: 14200, net: 104300, status: "Credited" },
  { month: "October 2026", gross: 118500, deductions: 14200, net: 104300, status: "Credited" },
  { month: "September 2026", gross: 118500, deductions: 14200, net: 104300, status: "Credited" },
];

export function percent(attended, held) {
  if (!held) return 0;
  return Math.round((attended / held) * 100);
}

export function overallAttendance(rows) {
  const held = rows.reduce((sum, row) => sum + row.held, 0);
  const attended = rows.reduce((sum, row) => sum + row.attended, 0);
  return percent(attended, held);
}

export function attendanceForecast(attended, held, target = 0.75) {
  if (!held) return { ok: true, message: "No sessions recorded yet." };
  const ratio = attended / held;
  if (ratio >= target) {
    const canMiss = Math.floor((attended - target * held) / target);
    return {
      ok: true,
      message: canMiss > 0 ? `Safe · Can miss up to ${canMiss} class${canMiss > 1 ? "es" : ""}` : "Safe · On the 75% margin",
    };
  }
  const need = Math.ceil((target * held - attended) / (1 - target));
  return {
    ok: false,
    message: `Short · Attend next ${need} class${need > 1 ? "es" : ""} to reach 75%`,
  };
}

export function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
