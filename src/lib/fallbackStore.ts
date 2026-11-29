import type {
  Assignment,
  AttendanceRecord,
  AttendanceSession,
  Batch,
  ChangeRequest,
  Complaint,
  Enrollment,
  FacultyProfile,
  FeeTransaction,
  ForumPost,
  ForumReply,
  PortalNotification,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  StudentProfile,
  StudyGuide,
  Submission,
} from '../types/portal';

const STORAGE_KEY = 'bq_portal_offline_mirror_v1';

export interface OfflineDB {
  nextStudentSeq: number;
  faculty: (FacultyProfile & { password_plain: string })[];
  batches: Batch[];
  students: (StudentProfile & { pin_plain: string })[];
  enrollments: Enrollment[];
  assignments: Assignment[];
  submissions: Submission[];
  quizzes: Quiz[];
  quizQuestions: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  studyGuides: StudyGuide[];
  forumPosts: ForumPost[];
  forumReplies: ForumReply[];
  complaints: Complaint[];
  changeRequests: ChangeRequest[];
  feeTransactions: FeeTransaction[];
  notifications: PortalNotification[];
  notificationReads: { notification_id: string; student_id: string }[];
}

function buildSeedDB(): OfflineDB {
  const facultyBasitId = '11111111-1111-4111-8111-111111111101';
  const facultySaraId = '11111111-1111-4111-8111-111111111102';
  const batchFallId = '22222222-2222-4222-8222-222222222201';
  const batchSpringId = '22222222-2222-4222-8222-222222222202';
  const batchUiuxId = '22222222-2222-4222-8222-222222222203';
  const syedId = '33333333-3333-4333-8333-333333333301';
  const s2Id = '33333333-3333-4333-8333-333333333302';
  const s3Id = '33333333-3333-4333-8333-333333333303';
  const s4Id = '33333333-3333-4333-8333-333333333304';

  const q1Id = '55555555-5555-4555-8555-555555555501';
  const q2Id = '55555555-5555-4555-8555-555555555502';

  const quiz1Questions: QuizQuestion[] = [
    { id: 'q1-1', quiz_id: q1Id, sort_order: 1, question_text: 'What is the result of 2 + 8 % 3?', options: ['4', '1', '10', '3'], correct_index: 0, marks: 1 },
    { id: 'q1-2', quiz_id: q1Id, sort_order: 2, question_text: 'What is the result of 20 / 4 * 2?', options: ['2.5', '10', '5', '40'], correct_index: 1, marks: 1 },
    { id: 'q1-3', quiz_id: q1Id, sort_order: 3, question_text: 'If x = 4, what is the value of x after x = x + 6?', options: ['4', '6', '10', '24'], correct_index: 2, marks: 1 },
    { id: 'q1-4', quiz_id: q1Id, sort_order: 4, question_text: 'Which operator is used for subtraction?', options: ['+', '-', '*', '/'], correct_index: 1, marks: 1 },
    { id: 'q1-5', quiz_id: q1Id, sort_order: 5, question_text: 'What is the result of 15 - 4 + 2?', options: ['9', '13', '11', '7'], correct_index: 1, marks: 1, explanation: 'Subtraction and addition evaluate left-to-right: (15 - 4) + 2 = 13.' },
    { id: 'q1-6', quiz_id: q1Id, sort_order: 6, question_text: 'Which keyword declares a block-scoped constant that cannot be reassigned?', options: ['var', 'let', 'const', 'static'], correct_index: 2, marks: 1 },
    { id: 'q1-7', quiz_id: q1Id, sort_order: 7, question_text: 'What does 17 % 5 evaluate to in JavaScript?', options: ['2', '3', '3.4', '5'], correct_index: 0, marks: 1 },
    { id: 'q1-8', quiz_id: q1Id, sort_order: 8, question_text: 'What is the value of 2 ** 4 in JavaScript?', options: ['8', '16', '6', '24'], correct_index: 1, marks: 1 },
    { id: 'q1-9', quiz_id: q1Id, sort_order: 9, question_text: 'If let count = 10; count += 5; what is count?', options: ['5', '10', '15', '50'], correct_index: 2, marks: 1 },
    { id: 'q1-10', quiz_id: q1Id, sort_order: 10, question_text: 'What is typeof 42 in JavaScript?', options: ['"integer"', '"number"', '"float"', '"numeric"'], correct_index: 1, marks: 1 },
    { id: 'q1-11', quiz_id: q1Id, sort_order: 11, question_text: 'What is the result of (6 + 4) * 3?', options: ['18', '30', '22', '13'], correct_index: 1, marks: 1 },
    { id: 'q1-12', quiz_id: q1Id, sort_order: 12, question_text: 'If let a = 7; a--; what is the value of a?', options: ['8', '7', '6', '0'], correct_index: 2, marks: 1 },
    { id: 'q1-13', quiz_id: q1Id, sort_order: 13, question_text: 'What is the result of "5" + 3 in JavaScript?', options: ['8', '"53"', '15', 'NaN'], correct_index: 1, marks: 1 },
    { id: 'q1-14', quiz_id: q1Id, sort_order: 14, question_text: 'What is the result of 10 % 2?', options: ['0', '1', '2', '5'], correct_index: 0, marks: 1 },
    { id: 'q1-15', quiz_id: q1Id, sort_order: 15, question_text: 'Which variable name is valid in JavaScript?', options: ['2ndUser', 'user-name', '$userName', 'let'], correct_index: 2, marks: 1 },
    { id: 'q1-16', quiz_id: q1Id, sort_order: 16, question_text: 'What is the result of 18 / (3 * 2)?', options: ['12', '3', '9', '6'], correct_index: 1, marks: 1 },
    { id: 'q1-17', quiz_id: q1Id, sort_order: 17, question_text: 'If let n = 3; n *= 4; what is n?', options: ['7', '12', '81', '0.75'], correct_index: 1, marks: 1 },
    { id: 'q1-18', quiz_id: q1Id, sort_order: 18, question_text: 'What does NaN stand for in JavaScript?', options: ['Null and None', 'Not a Number', 'Negative Arithmetic Number', 'New Array Node'], correct_index: 1, marks: 1 },
    { id: 'q1-19', quiz_id: q1Id, sort_order: 19, question_text: 'What is the result of 9 + 6 / 3?', options: ['5', '11', '15', '9'], correct_index: 1, marks: 1 },
    { id: 'q1-20', quiz_id: q1Id, sort_order: 20, question_text: 'Which assignment operator divides a variable and assigns the remainder?', options: ['/=', '%=', '**=', '&='], correct_index: 1, marks: 1 },
  ];

  const quiz2Questions: QuizQuestion[] = [
    { id: 'q2-1', quiz_id: q2Id, sort_order: 1, question_text: 'Which method converts a JSON response stream from fetch() into a JavaScript object?', options: ['response.parse()', 'response.json()', 'JSON.toObject(response)', 'response.body()'], correct_index: 1, marks: 2 },
    { id: 'q2-2', quiz_id: q2Id, sort_order: 2, question_text: 'What does an async function always return?', options: ['A callback function', 'A Promise', 'An Observable', 'A string'], correct_index: 1, marks: 2 },
    { id: 'q2-3', quiz_id: q2Id, sort_order: 3, question_text: 'Which DOM method selects the first element matching a CSS selector?', options: ['document.getElements(selector)', 'document.querySelector(selector)', 'document.findOne(selector)', 'document.select(selector)'], correct_index: 1, marks: 2 },
    { id: 'q2-4', quiz_id: q2Id, sort_order: 4, question_text: 'How do you prevent a form submission from reloading the browser page?', options: ['event.stop()', 'event.preventDefault()', 'form.cancel()', 'return null'], correct_index: 1, marks: 2 },
    { id: 'q2-5', quiz_id: q2Id, sort_order: 5, question_text: 'What is the output of [...[1, 2], ...[3, 4]].length?', options: ['2', '4', '1', 'Undefined'], correct_index: 1, marks: 2 },
    { id: 'q2-6', quiz_id: q2Id, sort_order: 6, question_text: 'Which array method returns a new array containing only elements that pass a test condition?', options: ['Array.prototype.map()', 'Array.prototype.filter()', 'Array.prototype.forEach()', 'Array.prototype.reduce()'], correct_index: 1, marks: 2 },
    { id: 'q2-7', quiz_id: q2Id, sort_order: 7, question_text: 'In const { name, role } = user;, which ES6 feature is being used?', options: ['Object Destructuring', 'Template Literals', 'Currying', 'Prototypal Inheritance'], correct_index: 0, marks: 2 },
    { id: 'q2-8', quiz_id: q2Id, sort_order: 8, question_text: 'Which Promise combinator waits for all promises to resolve or rejects immediately if any rejects?', options: ['Promise.race()', 'Promise.all()', 'Promise.any()', 'Promise.resolve()'], correct_index: 1, marks: 2 },
    { id: 'q2-9', quiz_id: q2Id, sort_order: 9, question_text: 'Where can the await keyword be used in standard JavaScript modules?', options: ['Inside async functions and top-level ES modules', 'Only inside setTimeout', 'Only inside class constructors', 'Anywhere in synchronous functions'], correct_index: 0, marks: 2 },
    { id: 'q2-10', quiz_id: q2Id, sort_order: 10, question_text: 'Which event property identifies the specific child element that triggered a bubbled event?', options: ['event.currentTarget', 'event.target', 'event.origin', 'event.caller'], correct_index: 1, marks: 2 },
  ];

  const syedAnswers: Record<string, number> = {};
  quiz1Questions.forEach((q, idx) => {
    const num = idx + 1;
    if ([5, 8, 13, 16].includes(num)) {
      syedAnswers[q.id] = 0;
    } else {
      syedAnswers[q.id] = q.correct_index;
    }
  });

  const sessionTopics = [
    'Course Orientation & Web Fundamentals',
    'Semantic HTML5 Document Architecture',
    'Forms, Tables & Web Accessibility (WCAG)',
    'CSS Selectors, Box Model & Typography',
    'Flexbox Deep Dive & Navigation Layouts',
    'CSS Grid & Responsive Bento Dashboards',
    'Media Queries, Variables & Dark Mode Systems',
    'Tailwind CSS Utility-First Workflows',
    'Git, GitHub Branching & Vercel Deployment',
    'JavaScript Variables, Types & Operators',
    'Control Flow, Conditionals & Loops',
    'Functions, Scope, Closures & Arrow Syntax',
    'Arrays, Objects & Higher-Order Transformations',
    'DOM Manipulation & Event Delegation',
    'LocalStorage & State-Driven To-Do Architecture',
    'Midterm Project Architecture Review',
    'Midterm Presentations & Code Critiques',
    'Asynchronous JS: Callbacks, Event Loop & Timers',
    'Promises, Fetch API & RESTful Weather App',
    'TypeScript Fundamentals & Interfaces',
    'React 18 Components, JSX & Props Composition',
  ];

  const attendanceSessions: AttendanceSession[] = [];
  const attendanceRecords: AttendanceRecord[] = [];
  sessionTopics.forEach((topic, idx) => {
    const num = idx + 1;
    const sessId = `sess-${num}`;
    const d = new Date(Date.UTC(2026, 8, 12 + idx * 3));
    attendanceSessions.push({
      id: sessId,
      batch_id: batchFallId,
      session_number: num,
      session_date: d.toISOString().slice(0, 10),
      topic,
      room: 'Lab 204',
      marked_by: facultyBasitId,
    });
    attendanceRecords.push(
      { id: `ar-syed-${num}`, session_id: sessId, student_id: syedId, status: num === 7 || num === 15 ? 'Absent' : 'Present' },
      { id: `ar-s2-${num}`, session_id: sessId, student_id: s2Id, status: num === 11 ? 'Absent' : 'Present' },
      { id: `ar-s3-${num}`, session_id: sessId, student_id: s3Id, status: [4, 9, 18].includes(num) ? 'Absent' : 'Present' },
      { id: `ar-s4-${num}`, session_id: sessId, student_id: s4Id, status: 'Present' }
    );
  });

  return {
    nextStudentSeq: 504097,
    faculty: [
      {
        id: facultyBasitId,
        full_name: 'Basit Hussain',
        email: 'basit.hussain@banoqabil.pk',
        password_plain: 'Faculty@2026',
        role: 'Senior Instructor',
        department: 'Frontend Web Development',
        campus: 'Anjuman Complex Campus (Sakhi Hasan)',
        phone: '+923001234567',
        schedule_slots: [
          { time: '09:00–10:30', course: 'Web Development', room: 'Rm. 204' },
          { time: '11:00–12:30', course: 'UI/UX Design', room: 'Rm. 108' },
          { time: '18:00–20:00', course: 'Frontend Web Development', room: 'Lab 204' },
        ],
      },
      {
        id: facultySaraId,
        full_name: 'Sara Ahmed',
        email: 'sara.ahmed@banoqabil.pk',
        password_plain: 'Faculty@2026',
        role: 'Instructor',
        department: 'UI/UX & Frontend Engineering',
        campus: 'Al Huda Campus (North Khi-Power House)',
        phone: '+923219876543',
        schedule_slots: [
          { time: '14:00–15:30', course: 'UI/UX Design Systems', room: 'Rm. 108' },
          { time: '16:00–18:00', course: 'React & TypeScript', room: 'Rm. 302' },
        ],
      },
    ],
    batches: [
      {
        id: batchFallId,
        batch_name: 'BanoQabil 5.0 Fall Session',
        course_title: 'Frontend Web Development',
        course_code: 'FWD-501',
        campus: 'Anjuman Complex Campus (Sakhi Hasan)',
        class_days: 'Sat-Sun',
        class_time: '6:00 PM - 8:00 PM',
        class_time_short: 'Sat-Sun · 6pm–8pm',
        start_date: '01 Sept 2026',
        end_date: '31 Jan 2027',
        class_start_card: '12 September 2026',
        status: 'Batch Ongoing',
        instructor_id: facultyBasitId,
        instructor_name: 'Basit Hussain',
        room: 'Lab 204',
        is_active: true,
      },
      {
        id: batchSpringId,
        batch_name: 'BanoQabil 5.0 Spring (March-May26)',
        course_title: 'Web Development with AI',
        course_code: 'WD1(M)-3802',
        campus: 'Al Huda Campus (North Khi-Power House)',
        class_days: 'Sat-Sun',
        class_time: '6:00 PM - 8:00 PM',
        class_time_short: 'Sat-Sun · 18–20',
        start_date: '11 Apr 2026',
        end_date: '31 Jul 2026',
        class_start_card: '11 April 2026',
        status: 'Batch Completed',
        instructor_id: facultyBasitId,
        instructor_name: 'Basit Hussain',
        room: 'Rm. 105',
        is_active: false,
      },
      {
        id: batchUiuxId,
        batch_name: 'BanoQabil 5.0 Fall UI/UX Track',
        course_title: 'UI/UX Product Design & Prototyping',
        course_code: 'UIX-502',
        campus: 'Al Huda Campus (North Khi-Power House)',
        class_days: 'Sat-Sun',
        class_time: '2:00 PM - 4:00 PM',
        class_time_short: 'Sat-Sun · 2pm–4pm',
        start_date: '05 Sept 2026',
        end_date: '31 Jan 2027',
        class_start_card: '12 September 2026',
        status: 'Batch Ongoing',
        instructor_id: facultySaraId,
        instructor_name: 'Sara Ahmed',
        room: 'Rm. 108',
        is_active: true,
      },
    ],
    students: [
      {
        id: syedId,
        student_id: '504096',
        pin_plain: '1234',
        pin_display: '1234',
        full_name: 'Syed Muhammad Aayan',
        email: 'canvalogin.ayaan@gmail.com',
        phone: '+923123733531',
        gender: 'Male',
        cnic: '42101-7541772-5',
        address: 'R-107 Sector 5c/2 North Karachi',
        area: 'North Karachi',
        education: 'High School · Usman Public School · 2026',
        current_batch_id: batchFallId,
        balance_current: 3000,
        balance_paid: 3000,
        balance_refunded: 0,
        balance_as_of: '6/1/2026',
        streak_days: 4,
      },
      {
        id: s2Id,
        student_id: '504091',
        pin_plain: '1234',
        pin_display: '1234',
        full_name: 'Ayesha Tariq',
        email: 'ayesha.tariq@students.banoqabil.pk',
        phone: '+923331122334',
        gender: 'Female',
        cnic: '42101-8834120-2',
        address: 'Block 13-D Gulshan-e-Iqbal Karachi',
        area: 'Gulshan-e-Iqbal',
        education: 'Intermediate · DJ Science College · 2026',
        current_batch_id: batchFallId,
        balance_current: 3000,
        balance_paid: 3000,
        balance_refunded: 0,
        balance_as_of: '6/1/2026',
        streak_days: 7,
      },
      {
        id: s3Id,
        student_id: '504092',
        pin_plain: '1234',
        pin_display: '1234',
        full_name: 'Hamza Siddiqui',
        email: 'hamza.siddiqui@students.banoqabil.pk',
        phone: '+923452299881',
        gender: 'Male',
        cnic: '42201-6412984-1',
        address: 'H-44 Block H North Nazimabad Karachi',
        area: 'North Nazimabad',
        education: 'BSCS · NED University · 2027',
        current_batch_id: batchFallId,
        balance_current: 3000,
        balance_paid: 3000,
        balance_refunded: 0,
        balance_as_of: '6/1/2026',
        streak_days: 5,
      },
      {
        id: s4Id,
        student_id: '504093',
        pin_plain: '1234',
        pin_display: '1234',
        full_name: 'Zainab Fatima',
        email: 'zainab.fatima@students.banoqabil.pk',
        phone: '+923158877665',
        gender: 'Female',
        cnic: '42101-3349182-6',
        address: 'C-19 Federal B Area Block 14 Karachi',
        area: 'Federal B Area',
        education: 'A-Levels · Beaconhouse · 2026',
        current_batch_id: batchFallId,
        balance_current: 3000,
        balance_paid: 3000,
        balance_refunded: 0,
        balance_as_of: '6/1/2026',
        streak_days: 6,
      },
    ],
    enrollments: [
      { id: 'en-1', student_id: syedId, batch_id: batchFallId, enrollment_status: 'Class Enrolled', is_current: true },
      { id: 'en-2', student_id: syedId, batch_id: batchSpringId, enrollment_status: 'Failed', grade: 'FAIL', score: 2, is_current: false },
      { id: 'en-3', student_id: s2Id, batch_id: batchFallId, enrollment_status: 'Class Enrolled', is_current: true },
      { id: 'en-4', student_id: s3Id, batch_id: batchFallId, enrollment_status: 'Class Enrolled', is_current: true },
      { id: 'en-5', student_id: s4Id, batch_id: batchFallId, enrollment_status: 'Class Enrolled', is_current: true },
    ],
    assignments: [
      {
        id: 'a-1',
        batch_id: batchFallId,
        code_label: 'A1',
        category: 'ASSIGNMENT',
        title: 'HTML Assignment 01',
        instructions: 'Build a semantic multi-section personal portfolio page using clean HTML5 structure.',
        submission_requirements: '- GitHub Repository URL\n- Live Deployment URL',
        total_marks: 10,
        due_at: '2026-10-06T18:59:00Z',
        allow_late: false,
      },
      {
        id: 'a-2',
        batch_id: batchFallId,
        code_label: 'A2',
        category: 'ASSIGNMENT',
        title: 'Assignment 02 – Form',
        instructions: 'Design and build a complete Bano Qabil Student Registration Form using HTML5 validation and clean CSS.',
        submission_requirements: '- GitHub Repository URL\n- Deployed Live URL',
        total_marks: 10,
        due_at: '2026-10-06T18:59:00Z',
        allow_late: false,
      },
      {
        id: 'a-3',
        batch_id: batchFallId,
        code_label: 'A3',
        category: 'ASSIGNMENT',
        title: 'Website Creation / Redesign Using Flexbox',
        instructions: 'Create a responsive modern landing page layout powered purely by CSS Flexbox.',
        submission_requirements: '- GitHub Repository URL\n- Vercel Deployment URL',
        total_marks: 10,
        due_at: '2026-10-23T18:59:00Z',
        allow_late: false,
      },
      {
        id: 'a-4',
        batch_id: batchFallId,
        code_label: 'A4',
        category: 'ASSIGNMENT',
        title: 'Grid-Based Responsive Website',
        instructions: 'Build a bento-grid dashboard layout using CSS Grid template areas and minmax().',
        submission_requirements: '- GitHub Repository URL\n- Vercel Deployment URL',
        total_marks: 10,
        due_at: '2026-10-23T18:59:00Z',
        allow_late: false,
      },
      {
        id: 'a-5',
        batch_id: batchFallId,
        code_label: 'A5',
        category: 'ASSIGNMENT',
        title: 'JS – Functions, Object & Array',
        instructions: 'Solve the JavaScript data transformation exercises covering map, filter, reduce, and destructuring.',
        submission_requirements: '- GitHub Repository URL',
        total_marks: 10,
        due_at: '2026-11-13T18:30:00Z',
        allow_late: false,
      },
      {
        id: 'a-6',
        batch_id: batchFallId,
        code_label: 'A6',
        category: 'ASSIGNMENT',
        title: 'JS – Conditional Statements & Loops',
        instructions: 'Implement interactive grade calculator and pattern generator scripts using clean control flow.',
        submission_requirements: '- GitHub Repository URL\n- Live URL',
        total_marks: 10,
        due_at: '2026-11-13T18:59:00Z',
        allow_late: false,
      },
      {
        id: 'a-7',
        batch_id: batchFallId,
        code_label: 'A7',
        category: 'ASSIGNMENT',
        title: 'To-Do App Assignment',
        instructions: 'Create an interactive To-Do Task Manager with LocalStorage persistence and category filters.',
        submission_requirements: '- GitHub Repository URL\n- Vercel Deployment URL',
        total_marks: 10,
        due_at: '2026-11-13T18:59:00Z',
        allow_late: false,
      },
      {
        id: 'm-1',
        batch_id: batchFallId,
        code_label: 'M1',
        category: 'MID',
        title: 'Midterm Project',
        instructions: 'Design and build a complete multi-page responsive web application demonstrating mastery of HTML5, CSS, and DOM JavaScript.',
        submission_requirements: '- GitHub Repository URL\n- Vercel Deployment URL',
        total_marks: 50,
        due_at: '2026-11-23T18:00:00Z',
        allow_late: false,
      },
      {
        id: 'a-8',
        batch_id: batchFallId,
        code_label: 'A8',
        category: 'ASSIGNMENT',
        title: 'Weather App Assignment',
        instructions:
          '1. Open the GitHub repository link provided with this assignment.\nRepo: https://github.com/BasitHussain79/FE_BanoQabil/tree/async-js/promises\n2. Clone the repository to your local machine.\n3. Review and understand the existing Weather App codebase.\n4. Rebuild or enhance the application according to your own coding style and best practices.\n5. Push your completed code to your own GitHub repository.\n6. Deploy the application on Vercel and verify that the deployed version is working properly.',
        submission_requirements: 'Please submit:\n- GitHub Repository URL\n- Vercel Deployment URL',
        reference_url: 'https://github.com/BasitHussain79/FE_BanoQabil/tree/async-js/promises',
        total_marks: 10,
        due_at: '2026-11-27T18:59:00Z',
        allow_late: false,
      },
      {
        id: 'a-9',
        batch_id: batchFallId,
        code_label: 'A9',
        category: 'ASSIGNMENT',
        title: 'React Components, Props & Interactive State Lab',
        instructions:
          'Build a modular React + TypeScript Course Catalog & Bookmarking application.\n\n1. Decompose the UI into reusable typed components.\n2. Manage search, category filtering, and bookmark state using React hooks.\n3. Upload your project archive (ZIP/PDF) and share your GitHub + Vercel links before the deadline.',
        submission_requirements: '- Upload project ZIP or PDF report\n- GitHub Repository URL\n- Live Vercel URL',
        total_marks: 20,
        due_at: '2026-12-14T18:59:00Z',
        allow_late: true,
      },
      {
        id: 'a-10',
        batch_id: batchFallId,
        code_label: 'A10',
        category: 'PROJECT',
        title: 'Full-Stack React Student Tracker Mini-Project',
        instructions:
          'Build a full-stack React Student Tracker application.\n\n1. Design clean data models and API queries.\n2. Implement Create, Read, Update, and Delete flows.\n3. Attach your project ZIP/screenshots and live deployment link.',
        submission_requirements: '- Upload SQL / Project ZIP file\n- GitHub Repository URL\n- Live Deployment URL',
        total_marks: 30,
        due_at: '2026-12-24T18:59:00Z',
        allow_late: true,
      },
    ],
    submissions: [
      { id: 'sub-1', assignment_id: 'a-1', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/html-portfolio-01', live_url: 'https://html-portfolio-01.vercel.app', status: 'Submitted', submitted_at: '2026-10-05T15:15:00Z' },
      { id: 'sub-2', assignment_id: 'a-2', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/registration-form-02', live_url: 'https://registration-form-02.vercel.app', status: 'Submitted', submitted_at: '2026-10-06T14:40:00Z' },
      { id: 'sub-3', assignment_id: 'a-3', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/flexbox-redesign', live_url: 'https://flexbox-redesign.vercel.app', status: 'Submitted', submitted_at: '2026-10-22T17:10:00Z' },
      { id: 'sub-4', assignment_id: 'a-4', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/css-grid-portal', live_url: 'https://css-grid-portal.vercel.app', status: 'Submitted', submitted_at: '2026-10-23T13:05:00Z' },
      { id: 'sub-5', assignment_id: 'a-5', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/js-arrays-objects', live_url: 'https://js-arrays-objects.vercel.app', status: 'Submitted', submitted_at: '2026-11-13T16:12:00Z' },
      { id: 'sub-6', assignment_id: 'a-6', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/js-loops-conditionals', live_url: 'https://js-loops-conditionals.vercel.app', status: 'Submitted', submitted_at: '2026-11-13T17:00:00Z' },
      { id: 'sub-7', assignment_id: 'a-7', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/todo-app-banoqabil', live_url: 'https://todo-app-banoqabil.vercel.app', status: 'Submitted', submitted_at: '2026-11-13T17:45:00Z' },
      { id: 'sub-8', assignment_id: 'm-1', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/midterm-web-project', live_url: 'https://midterm-web-project.vercel.app', status: 'Submitted', submitted_at: '2026-11-23T15:30:00Z' },
      { id: 'sub-9', assignment_id: 'a-8', student_id: syedId, repo_url: 'https://github.com/canvaloginayaan-creator/Weather-App', live_url: 'https://weather-app-delta-three-22.vercel.app/', notes: 'Enhanced UI/UX, async error handling, and 5-day forecast cards.', status: 'Submitted', submitted_at: '2026-11-25T15:51:00Z' },
      { id: 'sub-10', assignment_id: 'a-8', student_id: s2Id, repo_url: 'https://github.com/ayeshatariq/weather-forecast-pro', live_url: 'https://weather-forecast-pro.vercel.app', status: 'Graded', marks_obtained: 9.5, feedback: 'Outstanding UI polish and clean async/await error boundaries!', graded_by: facultyBasitId, graded_at: '2026-11-28T10:00:00Z', submitted_at: '2026-11-26T12:20:00Z' },
      { id: 'sub-11', assignment_id: 'a-8', student_id: s3Id, repo_url: 'https://github.com/hamzasiddiqui/js-weather-dashboard', live_url: 'https://js-weather-dashboard.vercel.app', status: 'Submitted', submitted_at: '2026-11-27T14:10:00Z' },
    ],
    quizzes: [
      {
        id: q1Id,
        batch_id: batchFallId,
        code_label: 'Q1',
        title: 'Variables and Arithmetic Operators Basics',
        description: 'Assess your understanding of JavaScript variables, operator precedence, and compound assignments.',
        total_marks: 20,
        duration_minutes: 20,
        opens_at: '2026-11-27T13:00:00Z',
        closes_at: '2026-11-28T14:50:00Z',
        is_published: true,
      },
      {
        id: q2Id,
        batch_id: batchFallId,
        code_label: 'Q2',
        title: 'Modern ES6+, DOM Events & Async Promises',
        description: 'Covers arrow functions, array destructuring, event delegation, Promises, and async/await fetch workflows.',
        total_marks: 20,
        duration_minutes: 15,
        opens_at: '2026-11-28T04:00:00Z',
        closes_at: '2026-12-25T18:59:00Z',
        is_published: true,
      },
    ],
    quizQuestions: [...quiz1Questions, ...quiz2Questions],
    quizAttempts: [
      {
        id: 'qa-1',
        quiz_id: q1Id,
        student_id: syedId,
        answers: syedAnswers,
        correct_count: 16,
        wrong_count: 4,
        score: 16,
        total_marks: 20,
        percentage: 80,
        submitted_at: '2026-11-28T14:42:00Z',
      },
      {
        id: 'qa-2',
        quiz_id: q1Id,
        student_id: s2Id,
        answers: syedAnswers,
        correct_count: 19,
        wrong_count: 1,
        score: 19,
        total_marks: 20,
        percentage: 95,
        submitted_at: '2026-11-28T13:55:00Z',
      },
    ],
    attendanceSessions,
    attendanceRecords,
    studyGuides: [
      {
        id: 'sg-1',
        batch_id: batchFallId,
        order_num: 1,
        category: 'FRONTEND WEB DEVELOPMENT',
        title: 'Frontend Web Development — Study Guide',
        subtitle: 'HTML, CSS, JavaScript, TypeScript & ReactJS — From Basics to Advanced, Built with Modern AI Coding Tools',
        tags: ['#frontend', '#javascript', '#react', '#typescript', '#tailwind'],
        topics: [
          { id: 't1', number: '01', title: 'How the Web Works & HTTP Lifecycle', duration: '15 min', summary: 'DNS resolution, TCP/TLS handshakes, HTTP methods, status codes, and browser rendering pipelines.', code: 'console.table(performance.getEntriesByType("navigation"));', checkQ: 'Which browser stage combines DOM and CSSOM to determine visible nodes?', checkOptions: ['Render Tree Construction', 'DNS Lookup', 'Lexical Tokenization'], checkAnswer: 0 },
          { id: 't2', number: '02', title: 'Semantic HTML5 & Accessible Landmarks', duration: '20 min', summary: 'Using header, main, nav, article, section, and ARIA attributes for accessibility.', code: '<main aria-labelledby="title"><h1 id="title">Portal</h1></main>', checkQ: 'Which element wraps primary unique content?', checkOptions: ['<div>', '<main>', '<section>'], checkAnswer: 1 },
          { id: 't3', number: '03', title: 'Modern Layouts with Flexbox & CSS Grid', duration: '25 min', summary: 'One-dimensional vs two-dimensional layouts, auto-fit responsive tracks, and gap alignment.', code: '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }', checkQ: 'What does 1fr represent in CSS Grid?', checkOptions: ['1 fixed rem', '1 fraction of available free space', '1 frame unit'], checkAnswer: 1 },
          { id: 't4', number: '04', title: 'Async JavaScript, Promises & Fetch', duration: '28 min', summary: 'Event loop microtasks, async/await error boundaries, and REST API integration.', code: 'const res = await fetch(url);\nif (!res.ok) throw new Error("Failed");', checkQ: 'Does fetch() reject automatically on HTTP 404?', checkOptions: ['Yes', 'No, check response.ok manually', 'Only in strict mode'], checkAnswer: 1 },
          { id: 't5', number: '05', title: 'React 18, TypeScript & Modern State Architecture', duration: '30 min', summary: 'Typed props, custom hooks, Context API state sharing, and async data fetching.', code: 'const [items, setItems] = useState<Assignment[]>([]);\nuseEffect(() => { loadAssignments().then(setItems); }, []);', checkQ: 'Which prefix exposes env variables in Vite?', checkOptions: ['REACT_APP_', 'NEXT_PUBLIC_', 'VITE_'], checkAnswer: 2 },
        ],
      },
    ],
    forumPosts: [
      {
        id: 'fp-1',
        batch_id: batchFallId,
        author_type: 'faculty',
        author_id: facultyBasitId,
        author_name: 'Basit Hussain',
        author_badge: 'Instructor',
        title: 'Welcome to BanoQabil 5.0 Fall Session — Submission & Grading Guidelines',
        content: 'Assalam-o-Alaikum everyone! Make sure every assignment includes both your clean GitHub repository and live Vercel deployment link, plus any requested project ZIP/PDF upload.',
        tag: 'Announcement',
        is_pinned: true,
        likes_count: 14,
        created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
      },
      {
        id: 'fp-2',
        batch_id: batchFallId,
        author_type: 'student',
        author_id: s2Id,
        author_name: 'Ayesha Tariq',
        author_badge: '504091',
        title: 'Tip for handling API errors cleanly in the Weather App & React Lab',
        content: 'Wrapping fetch() calls in try/catch and checking if (!res.ok) before calling res.json() saved me from unhandled promise rejections!',
        tag: 'Tips & Tricks',
        is_pinned: false,
        likes_count: 8,
        created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
      },
    ],
    forumReplies: [
      {
        id: 'fr-1',
        post_id: 'fp-2',
        author_type: 'faculty',
        author_id: facultyBasitId,
        author_name: 'Basit Hussain',
        author_badge: 'Instructor',
        content: 'Spot on, Ayesha! Always check response.ok because HTTP 404 still resolves the fetch promise.',
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
    ],
    complaints: [],
    changeRequests: [],
    feeTransactions: [
      { id: 'ft-1', student_id: syedId, amount: 3000, tx_type: 'credit', label: 'Payment Received', tx_date: '6/1/2026' },
    ],
    notifications: [
      {
        id: 'notif-1',
        batch_id: batchFallId,
        title: '🚀 Take Your IT Learning Everywhere You Go!',
        body: "Bano Qabil is helping thousands of students learn free IT skills, and now it's easier than ever with our mobile app and upgraded cloud portal. Check results, attempt quizzes, get course updates and apply for admissions, all in one place.",
        category: 'Announcement',
        priority: 'Medium priority',
        external_url: 'https://play.google.com/store/apps/details?id=pk.banoqabil.app',
        external_label: 'play.google.com/store/apps/details',
        created_at: new Date(Date.now() - 86400000 * 21).toISOString(),
      },
      {
        id: 'notif-2',
        batch_id: batchFallId,
        title: '📝 New Open Assignment: React Components, Props & Interactive State Lab',
        body: 'Instructor Basit Hussain posted a new 20-mark assignment. Upload your project archive or submit your GitHub & Vercel deployment links before 14 Dec 2026.',
        category: 'Academic',
        priority: 'High priority',
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'notif-3',
        batch_id: batchFallId,
        title: '⚡ Quiz 2 Now Open: Modern ES6+, DOM Events & Async Promises',
        body: 'Quiz 2 (20 marks, 15 minutes) is now open in your Classroom Quizzes tab.',
        category: 'Quiz',
        priority: 'High priority',
        created_at: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    notificationReads: [],
  };
}

export function loadOfflineDB(): OfflineDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as OfflineDB;
    }
  } catch {
    // ignore storage errors
  }
  const seeded = buildSeedDB();
  saveOfflineDB(seeded);
  return seeded;
}

export function saveOfflineDB(db: OfflineDB): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors
  }
}
