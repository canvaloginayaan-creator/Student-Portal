export interface ScheduleSlot {
  time: string;
  course: string;
  room: string;
}

export interface FacultyProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
  department: string;
  campus: string;
  phone?: string | null;
  avatar_url?: string | null;
  schedule_slots?: ScheduleSlot[];
  created_at?: string;
}

export interface Batch {
  id: string;
  batch_name: string;
  course_title: string;
  course_code?: string | null;
  campus: string;
  class_days: string;
  class_time: string;
  class_time_short: string;
  start_date: string;
  end_date: string;
  class_start_card: string;
  status: string;
  instructor_id?: string | null;
  instructor_name: string;
  room?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface StudentProfile {
  id: string;
  student_id: string;
  pin_display?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  gender?: string | null;
  cnic?: string | null;
  address?: string | null;
  area?: string | null;
  education?: string | null;
  avatar_url?: string | null;
  current_batch_id?: string | null;
  balance_current: number;
  balance_paid: number;
  balance_refunded: number;
  balance_as_of: string;
  streak_days: number;
  created_at?: string;
}

export interface Enrollment {
  id: string;
  student_id: string;
  batch_id: string;
  enrollment_status: string;
  grade?: string | null;
  score?: number | null;
  is_current: boolean;
  enrolled_at?: string;
  batch?: Batch;
}

export interface Assignment {
  id: string;
  batch_id: string;
  code_label: string;
  category: 'ASSIGNMENT' | 'MID' | 'FINAL' | 'PROJECT' | string;
  title: string;
  instructions: string;
  submission_requirements?: string | null;
  reference_url?: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  total_marks: number;
  due_at: string;
  allow_late: boolean;
  created_by?: string | null;
  created_at?: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  repo_url?: string | null;
  live_url?: string | null;
  notes?: string | null;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  status: 'Submitted' | 'Graded' | string;
  marks_obtained?: number | null;
  feedback?: string | null;
  graded_by?: string | null;
  graded_at?: string | null;
  submitted_at: string;
  student?: StudentProfile;
}

export interface Quiz {
  id: string;
  batch_id: string;
  code_label: string;
  title: string;
  description?: string | null;
  total_marks: number;
  duration_minutes: number;
  opens_at: string;
  closes_at: string;
  is_published: boolean;
  created_by?: string | null;
  created_at?: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  sort_order: number;
  question_text: string;
  options: string[];
  correct_index: number;
  marks: number;
  explanation?: string | null;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  answers: Record<string, number>;
  correct_count: number;
  wrong_count: number;
  score: number;
  total_marks: number;
  percentage: number;
  submitted_at: string;
  student?: StudentProfile;
}

export interface AttendanceSession {
  id: string;
  batch_id: string;
  session_number: number;
  session_date: string;
  topic: string;
  room?: string | null;
  marked_by?: string | null;
  created_at?: string;
}

export interface AttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface StudyGuideTopic {
  id: string;
  number: string;
  title: string;
  duration: string;
  summary: string;
  code?: string;
  checkQ?: string;
  checkOptions?: string[];
  checkAnswer?: number;
}

export interface StudyGuide {
  id: string;
  batch_id?: string | null;
  order_num: number;
  category: string;
  title: string;
  subtitle: string;
  tags: string[];
  topics: StudyGuideTopic[];
  created_by?: string | null;
  created_at?: string;
}

export interface ForumReply {
  id: string;
  post_id: string;
  author_type: 'student' | 'faculty';
  author_id: string;
  author_name: string;
  author_badge?: string | null;
  content: string;
  created_at: string;
}

export interface ForumPost {
  id: string;
  batch_id: string;
  author_type: 'student' | 'faculty';
  author_id: string;
  author_name: string;
  author_badge?: string | null;
  title: string;
  content: string;
  tag: string;
  is_pinned: boolean;
  likes_count: number;
  created_at: string;
  replies?: ForumReply[];
}

export interface Complaint {
  id: string;
  student_id: string;
  category: string;
  subject: string;
  description: string;
  priority: string;
  status: 'Open' | 'In Review' | 'Resolved' | string;
  faculty_response?: string | null;
  responded_at?: string | null;
  created_at: string;
  student?: StudentProfile;
}

export interface ChangeRequest {
  id: string;
  student_id: string;
  request_type: string;
  current_value?: string | null;
  requested_value: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected' | string;
  reviewer_notes?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  student?: StudentProfile;
}

export interface FeeTransaction {
  id: string;
  student_id: string;
  amount: number;
  tx_type: 'credit' | 'debit';
  label: string;
  tx_date: string;
  created_at?: string;
}

export interface PortalNotification {
  id: string;
  batch_id?: string | null;
  target_student_id?: string | null;
  title: string;
  body: string;
  category: string;
  priority: string;
  external_url?: string | null;
  external_label?: string | null;
  created_at: string;
  is_read?: boolean;
}
