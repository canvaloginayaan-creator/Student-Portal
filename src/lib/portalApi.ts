import { supabase, isNetworkFetchError } from './supabase';
import { loadOfflineDB, saveOfflineDB } from './fallbackStore';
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

// ============================================================================
// AUTHENTICATION & REGISTRATION
// ============================================================================

export async function verifyStudentId(studentId: string): Promise<{
  exists: boolean;
  student_id?: string;
  full_name?: string;
  avatar_url?: string | null;
}> {
  const cleaned = studentId.trim();
  try {
    const { data, error } = await supabase.rpc('portal_verify_student_id', {
      p_student_id: cleaned,
    });
    if (error) throw error;
    return data;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const found = db.students.find((s) => s.student_id === cleaned);
    if (!found) return { exists: false };
    return {
      exists: true,
      student_id: found.student_id,
      full_name: found.full_name,
      avatar_url: found.avatar_url,
    };
  }
}

export async function loginStudent(
  studentId: string,
  pin: string
): Promise<{ success: boolean; student?: StudentProfile; error?: string }> {
  try {
    const { data, error } = await supabase.rpc('portal_student_login', {
      p_student_id: studentId.trim(),
      p_pin: pin.trim(),
    });
    if (error) throw error;
    return data;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const found = db.students.find(
      (s) => s.student_id === studentId.trim() && s.pin_plain === pin.trim()
    );
    if (!found) {
      return { success: false, error: 'Invalid Student ID or 4-digit PIN' };
    }
    const { pin_plain: _, ...student } = found;
    return { success: true, student };
  }
}

export async function registerStudent(payload: {
  full_name: string;
  email: string;
  phone?: string;
  gender?: string;
  cnic?: string;
  address?: string;
  area?: string;
  education?: string;
  batch_id?: string | null;
  custom_pin?: string | null;
}): Promise<{
  success: boolean;
  student_id?: string;
  pin?: string;
  student?: StudentProfile;
  error?: string;
}> {
  try {
    const { data, error } = await supabase.rpc('portal_register_student', {
      p_full_name: payload.full_name,
      p_email: payload.email,
      p_phone: payload.phone || '',
      p_gender: payload.gender || 'Male',
      p_cnic: payload.cnic || '',
      p_address: payload.address || '',
      p_area: payload.area || 'Karachi',
      p_education: payload.education || '',
      p_batch_id: payload.batch_id || null,
      p_custom_pin: payload.custom_pin || null,
    });
    if (error) throw error;
    return data;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const sid = String(db.nextStudentSeq++);
    const pin =
      payload.custom_pin && /^\d{4}$/.test(payload.custom_pin.trim())
        ? payload.custom_pin.trim()
        : String(Math.floor(1000 + Math.random() * 9000));
    const batchId =
      payload.batch_id ||
      db.batches.find((b) => b.is_active)?.id ||
      db.batches[0]?.id;
    const newId = crypto.randomUUID();
    const newStudent = {
      id: newId,
      student_id: sid,
      pin_plain: pin,
      pin_display: pin,
      full_name: payload.full_name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone || '',
      gender: payload.gender || 'Male',
      cnic: payload.cnic || '',
      address: payload.address || '',
      area: payload.area || 'Karachi',
      education: payload.education || '',
      current_batch_id: batchId,
      balance_current: 3000,
      balance_paid: 3000,
      balance_refunded: 0,
      balance_as_of: new Date().toLocaleDateString('en-US'),
      streak_days: 1,
    };
    db.students.push(newStudent);
    if (batchId) {
      db.enrollments.push({
        id: crypto.randomUUID(),
        student_id: newId,
        batch_id: batchId,
        enrollment_status: 'Class Enrolled',
        is_current: true,
      });
    }
    db.feeTransactions.push({
      id: crypto.randomUUID(),
      student_id: newId,
      amount: 3000,
      tx_type: 'credit',
      label: 'Registration Deposit Received',
      tx_date: new Date().toLocaleDateString('en-US'),
    });
    saveOfflineDB(db);
    const { pin_plain: _, ...clean } = newStudent;
    return { success: true, student_id: sid, pin, student: clean };
  }
}

export async function resetStudentPin(
  studentId: string,
  identifier: string,
  newPin: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.rpc('portal_reset_student_pin', {
      p_student_id: studentId,
      p_identifier: identifier,
      p_new_pin: newPin,
    });
    if (error) throw error;
    return data;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const found = db.students.find(
      (s) =>
        s.student_id === studentId.trim() &&
        (identifier === 'FACULTY_OVERRIDE' ||
          s.email.toLowerCase() === identifier.trim().toLowerCase() ||
          (s.cnic || '').replace(/-/g, '') === identifier.trim().replace(/-/g, ''))
    );
    if (!found) {
      return { success: false, error: 'No matching Student ID and Email/CNIC found.' };
    }
    found.pin_plain = newPin;
    found.pin_display = newPin;
    saveOfflineDB(db);
    return { success: true };
  }
}

export async function loginFaculty(
  email: string,
  password: string
): Promise<{ success: boolean; faculty?: FacultyProfile; error?: string }> {
  try {
    const { data, error } = await supabase.rpc('portal_faculty_login', {
      p_email: email.trim(),
      p_password: password,
    });
    if (error) throw error;
    return data;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const found = db.faculty.find(
      (f) =>
        f.email.toLowerCase() === email.trim().toLowerCase() &&
        f.password_plain === password
    );
    if (!found) return { success: false, error: 'Invalid faculty email or password.' };
    const { password_plain: _, ...clean } = found;
    return { success: true, faculty: clean };
  }
}

export async function createFacultyAccount(payload: {
  full_name: string;
  email: string;
  password: string;
  role: string;
  department: string;
  campus: string;
  phone?: string;
}): Promise<{ success: boolean; faculty?: FacultyProfile; error?: string }> {
  try {
    const { data, error } = await supabase.rpc('portal_create_faculty', {
      p_full_name: payload.full_name,
      p_email: payload.email,
      p_password: payload.password,
      p_role: payload.role,
      p_department: payload.department,
      p_campus: payload.campus,
      p_phone: payload.phone || '',
    });
    if (error) throw error;
    return data;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    if (db.faculty.some((f) => f.email.toLowerCase() === payload.email.trim().toLowerCase())) {
      return { success: false, error: 'An instructor with this email already exists.' };
    }
    const created = {
      id: crypto.randomUUID(),
      full_name: payload.full_name.trim(),
      email: payload.email.trim().toLowerCase(),
      password_plain: payload.password,
      role: payload.role,
      department: payload.department,
      campus: payload.campus,
      phone: payload.phone || '',
      schedule_slots: [],
    };
    db.faculty.push(created);
    saveOfflineDB(db);
    const { password_plain: _, ...clean } = created;
    return { success: true, faculty: clean };
  }
}

// ============================================================================
// STUDENT & BATCH DATA
// ============================================================================

export async function fetchBatches(): Promise<Batch[]> {
  try {
    const { data, error } = await supabase
      .from('portal_batches')
      .select('*')
      .order('is_active', { ascending: false })
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []) as Batch[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().batches;
  }
}

export async function createBatch(payload: Omit<Batch, 'id' | 'created_at'>): Promise<Batch> {
  try {
    const { data, error } = await supabase
      .from('portal_batches')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data as Batch;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: Batch = { ...payload, id: crypto.randomUUID() };
    db.batches.unshift(created);
    saveOfflineDB(db);
    return created;
  }
}

export async function fetchStudentById(id: string): Promise<StudentProfile | null> {
  try {
    const { data, error } = await supabase
      .from('portal_students')
      .select(
        'id, student_id, pin_display, full_name, email, phone, gender, cnic, address, area, education, avatar_url, current_batch_id, balance_current, balance_paid, balance_refunded, balance_as_of, streak_days, created_at'
      )
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data as StudentProfile | null;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const found = loadOfflineDB().students.find((s) => s.id === id);
    if (!found) return null;
    const { pin_plain: _, ...clean } = found;
    return clean;
  }
}

export async function updateStudentProfile(
  id: string,
  updates: Partial<StudentProfile>
): Promise<StudentProfile> {
  try {
    const { data, error } = await supabase
      .from('portal_students')
      .update(updates)
      .eq('id', id)
      .select(
        'id, student_id, pin_display, full_name, email, phone, gender, cnic, address, area, education, avatar_url, current_batch_id, balance_current, balance_paid, balance_refunded, balance_as_of, streak_days'
      )
      .single();
    if (error) throw error;
    return data as StudentProfile;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const idx = db.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Student not found');
    db.students[idx] = { ...db.students[idx], ...updates };
    saveOfflineDB(db);
    const { pin_plain: _, ...clean } = db.students[idx];
    return clean;
  }
}

export async function fetchAllStudents(): Promise<StudentProfile[]> {
  try {
    const { data, error } = await supabase
      .from('portal_students')
      .select(
        'id, student_id, pin_display, full_name, email, phone, gender, cnic, address, area, education, avatar_url, current_batch_id, balance_current, balance_paid, balance_refunded, balance_as_of, streak_days, created_at'
      )
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []) as StudentProfile[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().students.map(({ pin_plain: _, ...s }) => s);
  }
}

export async function fetchStudentEnrollments(studentId: string): Promise<Enrollment[]> {
  try {
    const { data, error } = await supabase
      .from('portal_enrollments')
      .select('*, batch:portal_batches(*)')
      .eq('student_id', studentId)
      .order('is_current', { ascending: false });
    if (error) throw error;
    return (data || []) as Enrollment[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.enrollments
      .filter((e) => e.student_id === studentId)
      .map((e) => ({
        ...e,
        batch: db.batches.find((b) => b.id === e.batch_id),
      }));
  }
}

// ============================================================================
// ASSIGNMENTS & SUBMISSIONS & GRADING
// ============================================================================

export async function fetchAssignments(batchId?: string | null): Promise<Assignment[]> {
  try {
    let q = supabase
      .from('portal_assignments')
      .select('*')
      .order('due_at', { ascending: false });
    if (batchId) q = q.eq('batch_id', batchId);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as Assignment[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.assignments
      .filter((a) => !batchId || a.batch_id === batchId)
      .sort((a, b) => new Date(b.due_at).getTime() - new Date(a.due_at).getTime());
  }
}

export async function createAssignment(
  payload: Omit<Assignment, 'id' | 'created_at'>,
  notifyBatch = true
): Promise<Assignment> {
  try {
    const { data, error } = await supabase
      .from('portal_assignments')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;

    if (notifyBatch) {
      await supabase.from('portal_notifications').insert({
        batch_id: payload.batch_id,
        title: `📝 New ${payload.category}: ${payload.title}`,
        body: `A new ${payload.total_marks}-mark ${payload.category.toLowerCase()} has been posted. Submit your work before ${new Date(payload.due_at).toLocaleString()}.`,
        category: 'Academic',
        priority: 'High priority',
      });
    }
    return data as Assignment;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: Assignment = { ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    db.assignments.unshift(created);
    if (notifyBatch) {
      db.notifications.unshift({
        id: crypto.randomUUID(),
        batch_id: payload.batch_id,
        title: `📝 New ${payload.category}: ${payload.title}`,
        body: `A new ${payload.total_marks}-mark assignment has been posted.`,
        category: 'Academic',
        priority: 'High priority',
        created_at: new Date().toISOString(),
      });
    }
    saveOfflineDB(db);
    return created;
  }
}

export async function deleteAssignment(assignmentId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('portal_assignments')
      .delete()
      .eq('id', assignmentId);
    if (error) throw error;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    db.assignments = db.assignments.filter((a) => a.id !== assignmentId);
    db.submissions = db.submissions.filter((s) => s.assignment_id !== assignmentId);
    saveOfflineDB(db);
  }
}

export async function fetchStudentSubmissions(studentId: string): Promise<Submission[]> {
  try {
    const { data, error } = await supabase
      .from('portal_submissions')
      .select('*')
      .eq('student_id', studentId);
    if (error) throw error;
    return (data || []) as Submission[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().submissions.filter((s) => s.student_id === studentId);
  }
}

export async function fetchAllSubmissions(assignmentId?: string): Promise<Submission[]> {
  try {
    let q = supabase
      .from('portal_submissions')
      .select(
        '*, student:portal_students(id, student_id, full_name, email, avatar_url, current_batch_id)'
      )
      .order('submitted_at', { ascending: false });
    if (assignmentId) q = q.eq('assignment_id', assignmentId);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as Submission[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.submissions
      .filter((s) => !assignmentId || s.assignment_id === assignmentId)
      .map((s) => {
        const st = db.students.find((u) => u.id === s.student_id);
        return { ...s, student: st };
      });
  }
}

export async function upsertStudentSubmission(payload: {
  assignment_id: string;
  student_id: string;
  repo_url?: string;
  live_url?: string;
  notes?: string;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
}): Promise<Submission> {
  try {
    const { data, error } = await supabase
      .from('portal_submissions')
      .upsert(
        {
          assignment_id: payload.assignment_id,
          student_id: payload.student_id,
          repo_url: payload.repo_url || null,
          live_url: payload.live_url || null,
          notes: payload.notes || null,
          file_url: payload.file_url || null,
          file_name: payload.file_name || null,
          file_size: payload.file_size || null,
          status: 'Submitted',
          submitted_at: new Date().toISOString(),
        },
        { onConflict: 'assignment_id,student_id' }
      )
      .select('*')
      .single();
    if (error) throw error;
    return data as Submission;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const idx = db.submissions.findIndex(
      (s) => s.assignment_id === payload.assignment_id && s.student_id === payload.student_id
    );
    const record: Submission = {
      id: idx >= 0 ? db.submissions[idx].id : crypto.randomUUID(),
      assignment_id: payload.assignment_id,
      student_id: payload.student_id,
      repo_url: payload.repo_url || null,
      live_url: payload.live_url || null,
      notes: payload.notes || null,
      file_url: payload.file_url || null,
      file_name: payload.file_name || null,
      file_size: payload.file_size || null,
      status: 'Submitted',
      submitted_at: new Date().toISOString(),
    };
    if (idx >= 0) db.submissions[idx] = record;
    else db.submissions.unshift(record);
    saveOfflineDB(db);
    return record;
  }
}

export async function gradeSubmission(payload: {
  submission_id: string;
  marks_obtained: number;
  feedback: string;
  faculty_id: string;
  assignment_title?: string;
  total_marks?: number;
  student_id?: string;
}): Promise<Submission> {
  try {
    const { data, error } = await supabase
      .from('portal_submissions')
      .update({
        marks_obtained: payload.marks_obtained,
        feedback: payload.feedback,
        status: 'Graded',
        graded_by: payload.faculty_id,
        graded_at: new Date().toISOString(),
      })
      .eq('id', payload.submission_id)
      .select('*')
      .single();
    if (error) throw error;

    if (payload.student_id && payload.assignment_title) {
      await supabase.from('portal_notifications').insert({
        target_student_id: payload.student_id,
        title: `✅ Graded: ${payload.assignment_title}`,
        body: `Your submission was graded: ${payload.marks_obtained}${payload.total_marks ? ` / ${payload.total_marks}` : ''} marks. ${payload.feedback ? `Instructor feedback: "${payload.feedback}"` : ''}`,
        category: 'Grade',
        priority: 'Medium priority',
      });
    }
    return data as Submission;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const idx = db.submissions.findIndex((s) => s.id === payload.submission_id);
    if (idx === -1) throw new Error('Submission not found');
    db.submissions[idx] = {
      ...db.submissions[idx],
      marks_obtained: payload.marks_obtained,
      feedback: payload.feedback,
      status: 'Graded',
      graded_by: payload.faculty_id,
      graded_at: new Date().toISOString(),
    };
    if (payload.student_id && payload.assignment_title) {
      db.notifications.unshift({
        id: crypto.randomUUID(),
        target_student_id: payload.student_id,
        title: `✅ Graded: ${payload.assignment_title}`,
        body: `Your submission received ${payload.marks_obtained}${payload.total_marks ? `/${payload.total_marks}` : ''} marks. ${payload.feedback || ''}`,
        category: 'Grade',
        priority: 'Medium priority',
        created_at: new Date().toISOString(),
      });
    }
    saveOfflineDB(db);
    return db.submissions[idx];
  }
}

// ============================================================================
// QUIZZES, QUESTIONS & ATTEMPTS
// ============================================================================

export async function fetchQuizzes(batchId?: string | null): Promise<Quiz[]> {
  try {
    let q = supabase
      .from('portal_quizzes')
      .select('*')
      .order('closes_at', { ascending: false });
    if (batchId) q = q.eq('batch_id', batchId);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as Quiz[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.quizzes.filter((qz) => !batchId || qz.batch_id === batchId);
  }
}

export async function fetchQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
  try {
    const { data, error } = await supabase
      .from('portal_quiz_questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return (data || []) as QuizQuestion[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB()
      .quizQuestions.filter((q) => q.quiz_id === quizId)
      .sort((a, b) => a.sort_order - b.sort_order);
  }
}

export async function fetchStudentQuizAttempts(studentId: string): Promise<QuizAttempt[]> {
  try {
    const { data, error } = await supabase
      .from('portal_quiz_attempts')
      .select('*')
      .eq('student_id', studentId);
    if (error) throw error;
    return (data || []) as QuizAttempt[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().quizAttempts.filter((a) => a.student_id === studentId);
  }
}

export async function fetchAllQuizAttempts(quizId?: string): Promise<QuizAttempt[]> {
  try {
    let q = supabase
      .from('portal_quiz_attempts')
      .select('*, student:portal_students(id, student_id, full_name, email, avatar_url)')
      .order('submitted_at', { ascending: false });
    if (quizId) q = q.eq('quiz_id', quizId);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as QuizAttempt[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.quizAttempts
      .filter((a) => !quizId || a.quiz_id === quizId)
      .map((a) => ({
        ...a,
        student: db.students.find((s) => s.id === a.student_id),
      }));
  }
}

export async function submitQuizAttempt(payload: {
  quiz_id: string;
  student_id: string;
  answers: Record<string, number>;
  questions: QuizQuestion[];
}): Promise<QuizAttempt> {
  let correctCount = 0;
  let wrongCount = 0;
  let score = 0;
  let totalMarks = 0;

  payload.questions.forEach((q) => {
    const qMarks = Number(q.marks) || 1;
    totalMarks += qMarks;
    const selected = payload.answers[q.id];
    if (selected !== undefined && Number(selected) === Number(q.correct_index)) {
      correctCount += 1;
      score += qMarks;
    } else {
      wrongCount += 1;
    }
  });

  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

  try {
    const { data, error } = await supabase
      .from('portal_quiz_attempts')
      .upsert(
        {
          quiz_id: payload.quiz_id,
          student_id: payload.student_id,
          answers: payload.answers,
          correct_count: correctCount,
          wrong_count: wrongCount,
          score,
          total_marks: totalMarks,
          percentage,
          submitted_at: new Date().toISOString(),
        },
        { onConflict: 'quiz_id,student_id' }
      )
      .select('*')
      .single();
    if (error) throw error;
    return data as QuizAttempt;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const record: QuizAttempt = {
      id: crypto.randomUUID(),
      quiz_id: payload.quiz_id,
      student_id: payload.student_id,
      answers: payload.answers,
      correct_count: correctCount,
      wrong_count: wrongCount,
      score,
      total_marks: totalMarks,
      percentage,
      submitted_at: new Date().toISOString(),
    };
    db.quizAttempts = db.quizAttempts.filter(
      (a) => !(a.quiz_id === payload.quiz_id && a.student_id === payload.student_id)
    );
    db.quizAttempts.unshift(record);
    saveOfflineDB(db);
    return record;
  }
}

export async function createQuizWithQuestions(
  quizPayload: Omit<Quiz, 'id' | 'created_at'>,
  questionsPayload: Omit<QuizQuestion, 'id' | 'quiz_id'>[],
  notifyBatch = true
): Promise<Quiz> {
  try {
    const { data: quiz, error } = await supabase
      .from('portal_quizzes')
      .insert(quizPayload)
      .select('*')
      .single();
    if (error) throw error;

    if (questionsPayload.length > 0) {
      const rows = questionsPayload.map((q, idx) => ({
        quiz_id: quiz.id,
        sort_order: idx + 1,
        question_text: q.question_text,
        options: q.options,
        correct_index: q.correct_index,
        marks: q.marks,
        explanation: q.explanation || null,
      }));
      const { error: qErr } = await supabase.from('portal_quiz_questions').insert(rows);
      if (qErr) throw qErr;
    }

    if (notifyBatch) {
      await supabase.from('portal_notifications').insert({
        batch_id: quizPayload.batch_id,
        title: `⚡ New Quiz Published: ${quizPayload.title}`,
        body: `A new ${quizPayload.total_marks}-mark quiz (${quizPayload.duration_minutes} mins) is available. Closes on ${new Date(quizPayload.closes_at).toLocaleString()}.`,
        category: 'Quiz',
        priority: 'High priority',
      });
    }
    return quiz as Quiz;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const quizId = crypto.randomUUID();
    const created: Quiz = { ...quizPayload, id: quizId, created_at: new Date().toISOString() };
    db.quizzes.unshift(created);
    questionsPayload.forEach((q, idx) => {
      db.quizQuestions.push({
        ...q,
        id: crypto.randomUUID(),
        quiz_id: quizId,
        sort_order: idx + 1,
      });
    });
    saveOfflineDB(db);
    return created;
  }
}

// ============================================================================
// ATTENDANCE SESSIONS & RECORDS
// ============================================================================

export async function fetchAttendanceForBatch(batchId: string): Promise<{
  sessions: AttendanceSession[];
  records: AttendanceRecord[];
}> {
  try {
    const { data: sessions, error: sErr } = await supabase
      .from('portal_attendance_sessions')
      .select('*')
      .eq('batch_id', batchId)
      .order('session_number', { ascending: false });
    if (sErr) throw sErr;

    const sessionIds = (sessions || []).map((s) => s.id);
    let records: AttendanceRecord[] = [];
    if (sessionIds.length > 0) {
      const { data: recs, error: rErr } = await supabase
        .from('portal_attendance_records')
        .select('*')
        .in('session_id', sessionIds);
      if (rErr) throw rErr;
      records = (recs || []) as AttendanceRecord[];
    }
    return { sessions: (sessions || []) as AttendanceSession[], records };
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const sessions = db.attendanceSessions
      .filter((s) => s.batch_id === batchId)
      .sort((a, b) => b.session_number - a.session_number);
    const ids = new Set(sessions.map((s) => s.id));
    const records = db.attendanceRecords.filter((r) => ids.has(r.session_id));
    return { sessions, records };
  }
}

export async function recordAttendanceSession(payload: {
  batch_id: string;
  session_number: number;
  session_date: string;
  topic: string;
  room: string;
  marked_by: string;
  statuses: { student_id: string; status: 'Present' | 'Absent' | 'Late' }[];
}): Promise<AttendanceSession> {
  try {
    const { data: session, error } = await supabase
      .from('portal_attendance_sessions')
      .insert({
        batch_id: payload.batch_id,
        session_number: payload.session_number,
        session_date: payload.session_date,
        topic: payload.topic,
        room: payload.room,
        marked_by: payload.marked_by,
      })
      .select('*')
      .single();
    if (error) throw error;

    if (payload.statuses.length > 0) {
      const rows = payload.statuses.map((st) => ({
        session_id: session.id,
        student_id: st.student_id,
        status: st.status,
      }));
      const { error: rErr } = await supabase.from('portal_attendance_records').insert(rows);
      if (rErr) throw rErr;
    }
    return session as AttendanceSession;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const sessId = crypto.randomUUID();
    const sess: AttendanceSession = {
      id: sessId,
      batch_id: payload.batch_id,
      session_number: payload.session_number,
      session_date: payload.session_date,
      topic: payload.topic,
      room: payload.room,
      marked_by: payload.marked_by,
    };
    db.attendanceSessions.unshift(sess);
    payload.statuses.forEach((st) => {
      db.attendanceRecords.push({
        id: crypto.randomUUID(),
        session_id: sessId,
        student_id: st.student_id,
        status: st.status,
      });
    });
    saveOfflineDB(db);
    return sess;
  }
}

// ============================================================================
// STUDY GUIDES, FORUM, COMPLAINTS, REQUESTS, FEES, NOTIFICATIONS, FACULTY TEAM
// ============================================================================

export async function fetchStudyGuides(): Promise<StudyGuide[]> {
  try {
    const { data, error } = await supabase
      .from('portal_study_guides')
      .select('*')
      .order('order_num', { ascending: true });
    if (error) throw error;
    return (data || []) as StudyGuide[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().studyGuides;
  }
}

export async function upsertStudyGuide(
  guide: Partial<StudyGuide> & { category: string; title: string; subtitle: string }
): Promise<StudyGuide> {
  try {
    if (guide.id) {
      const { data, error } = await supabase
        .from('portal_study_guides')
        .update({
          category: guide.category,
          title: guide.title,
          subtitle: guide.subtitle,
          tags: guide.tags || [],
          topics: guide.topics || [],
        })
        .eq('id', guide.id)
        .select('*')
        .single();
      if (error) throw error;
      return data as StudyGuide;
    } else {
      const { data, error } = await supabase
        .from('portal_study_guides')
        .insert({
          batch_id: guide.batch_id || null,
          order_num: guide.order_num || 2,
          category: guide.category,
          title: guide.title,
          subtitle: guide.subtitle,
          tags: guide.tags || [],
          topics: guide.topics || [],
          created_by: guide.created_by || null,
        })
        .select('*')
        .single();
      if (error) throw error;
      return data as StudyGuide;
    }
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: StudyGuide = {
      id: guide.id || crypto.randomUUID(),
      batch_id: guide.batch_id || null,
      order_num: guide.order_num || db.studyGuides.length + 1,
      category: guide.category,
      title: guide.title,
      subtitle: guide.subtitle,
      tags: guide.tags || [],
      topics: guide.topics || [],
    };
    const idx = db.studyGuides.findIndex((g) => g.id === created.id);
    if (idx >= 0) db.studyGuides[idx] = created;
    else db.studyGuides.push(created);
    saveOfflineDB(db);
    return created;
  }
}

export async function fetchForumPosts(batchId?: string | null): Promise<ForumPost[]> {
  try {
    let q = supabase
      .from('portal_forum_posts')
      .select('*, replies:portal_forum_replies(*)')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });
    if (batchId) q = q.eq('batch_id', batchId);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as ForumPost[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.forumPosts
      .filter((p) => !batchId || p.batch_id === batchId)
      .map((p) => ({
        ...p,
        replies: db.forumReplies.filter((r) => r.post_id === p.id),
      }));
  }
}

export async function createForumPost(
  payload: Omit<ForumPost, 'id' | 'created_at' | 'likes_count' | 'replies'>
): Promise<ForumPost> {
  try {
    const { data, error } = await supabase
      .from('portal_forum_posts')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return { ...(data as ForumPost), replies: [] };
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: ForumPost = {
      ...payload,
      id: crypto.randomUUID(),
      likes_count: 0,
      created_at: new Date().toISOString(),
      replies: [],
    };
    db.forumPosts.unshift(created);
    saveOfflineDB(db);
    return created;
  }
}

export async function createForumReply(
  payload: Omit<ForumReply, 'id' | 'created_at'>
): Promise<ForumReply> {
  try {
    const { data, error } = await supabase
      .from('portal_forum_replies')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data as ForumReply;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: ForumReply = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    db.forumReplies.push(created);
    saveOfflineDB(db);
    return created;
  }
}

export async function fetchComplaints(studentId?: string): Promise<Complaint[]> {
  try {
    let q = supabase
      .from('portal_complaints')
      .select('*, student:portal_students(id, student_id, full_name, email)')
      .order('created_at', { ascending: false });
    if (studentId) q = q.eq('student_id', studentId);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as Complaint[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.complaints
      .filter((c) => !studentId || c.student_id === studentId)
      .map((c) => ({ ...c, student: db.students.find((s) => s.id === c.student_id) }));
  }
}

export async function createComplaint(payload: {
  student_id: string;
  category: string;
  subject: string;
  description: string;
  priority: string;
}): Promise<Complaint> {
  try {
    const { data, error } = await supabase
      .from('portal_complaints')
      .insert({ ...payload, status: 'Open' })
      .select('*')
      .single();
    if (error) throw error;
    return data as Complaint;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: Complaint = {
      ...payload,
      id: crypto.randomUUID(),
      status: 'Open',
      created_at: new Date().toISOString(),
    };
    db.complaints.unshift(created);
    saveOfflineDB(db);
    return created;
  }
}

export async function respondToComplaint(
  complaintId: string,
  status: string,
  facultyResponse: string
): Promise<Complaint> {
  try {
    const { data, error } = await supabase
      .from('portal_complaints')
      .update({
        status,
        faculty_response: facultyResponse,
        responded_at: new Date().toISOString(),
      })
      .eq('id', complaintId)
      .select('*')
      .single();
    if (error) throw error;
    return data as Complaint;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const idx = db.complaints.findIndex((c) => c.id === complaintId);
    db.complaints[idx] = {
      ...db.complaints[idx],
      status,
      faculty_response: facultyResponse,
      responded_at: new Date().toISOString(),
    };
    saveOfflineDB(db);
    return db.complaints[idx];
  }
}

export async function fetchChangeRequests(studentId?: string): Promise<ChangeRequest[]> {
  try {
    let q = supabase
      .from('portal_change_requests')
      .select('*, student:portal_students(id, student_id, full_name, email)')
      .order('created_at', { ascending: false });
    if (studentId) q = q.eq('student_id', studentId);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as ChangeRequest[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    return db.changeRequests
      .filter((r) => !studentId || r.student_id === studentId)
      .map((r) => ({ ...r, student: db.students.find((s) => s.id === r.student_id) }));
  }
}

export async function createChangeRequest(payload: {
  student_id: string;
  request_type: string;
  current_value: string;
  requested_value: string;
  reason: string;
}): Promise<ChangeRequest> {
  try {
    const { data, error } = await supabase
      .from('portal_change_requests')
      .insert({ ...payload, status: 'Pending' })
      .select('*')
      .single();
    if (error) throw error;
    return data as ChangeRequest;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: ChangeRequest = {
      ...payload,
      id: crypto.randomUUID(),
      status: 'Pending',
      created_at: new Date().toISOString(),
    };
    db.changeRequests.unshift(created);
    saveOfflineDB(db);
    return created;
  }
}

export async function reviewChangeRequest(
  requestId: string,
  status: string,
  reviewerNotes: string
): Promise<ChangeRequest> {
  try {
    const { data, error } = await supabase
      .from('portal_change_requests')
      .update({
        status,
        reviewer_notes: reviewerNotes,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId)
      .select('*')
      .single();
    if (error) throw error;
    return data as ChangeRequest;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const idx = db.changeRequests.findIndex((r) => r.id === requestId);
    db.changeRequests[idx] = {
      ...db.changeRequests[idx],
      status,
      reviewer_notes: reviewerNotes,
      reviewed_at: new Date().toISOString(),
    };
    saveOfflineDB(db);
    return db.changeRequests[idx];
  }
}

export async function fetchFeeTransactions(studentId: string): Promise<FeeTransaction[]> {
  try {
    const { data, error } = await supabase
      .from('portal_fee_transactions')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []) as FeeTransaction[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().feeTransactions.filter((t) => t.student_id === studentId);
  }
}

export async function fetchNotificationsForStudent(
  studentId: string,
  batchId?: string | null
): Promise<PortalNotification[]> {
  try {
    const { data: allNotifs, error } = await supabase
      .from('portal_notifications')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;

    const { data: reads } = await supabase
      .from('portal_notification_reads')
      .select('notification_id')
      .eq('student_id', studentId);

    const readSet = new Set((reads || []).map((r) => r.notification_id));

    return ((allNotifs || []) as PortalNotification[])
      .filter(
        (n) =>
          (!n.target_student_id || n.target_student_id === studentId) &&
          (!n.batch_id || !batchId || n.batch_id === batchId)
      )
      .map((n) => ({ ...n, is_read: readSet.has(n.id) }));
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const readSet = new Set(
      db.notificationReads
        .filter((r) => r.student_id === studentId)
        .map((r) => r.notification_id)
    );
    return db.notifications
      .filter(
        (n) =>
          (!n.target_student_id || n.target_student_id === studentId) &&
          (!n.batch_id || !batchId || n.batch_id === batchId)
      )
      .map((n) => ({ ...n, is_read: readSet.has(n.id) }));
  }
}

export async function markNotificationRead(
  notificationId: string,
  studentId: string
): Promise<void> {
  try {
    await supabase
      .from('portal_notification_reads')
      .upsert(
        { notification_id: notificationId, student_id: studentId },
        { onConflict: 'notification_id,student_id' }
      );
  } catch {
    const db = loadOfflineDB();
    if (
      !db.notificationReads.some(
        (r) => r.notification_id === notificationId && r.student_id === studentId
      )
    ) {
      db.notificationReads.push({ notification_id: notificationId, student_id: studentId });
      saveOfflineDB(db);
    }
  }
}

export async function fetchAllNotifications(): Promise<PortalNotification[]> {
  try {
    const { data, error } = await supabase
      .from('portal_notifications')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []) as PortalNotification[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().notifications;
  }
}

export async function createAnnouncement(payload: {
  batch_id?: string | null;
  title: string;
  body: string;
  category: string;
  priority: string;
  external_url?: string;
  external_label?: string;
}): Promise<PortalNotification> {
  try {
    const { data, error } = await supabase
      .from('portal_notifications')
      .insert({
        batch_id: payload.batch_id || null,
        title: payload.title,
        body: payload.body,
        category: payload.category,
        priority: payload.priority,
        external_url: payload.external_url || null,
        external_label: payload.external_label || null,
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as PortalNotification;
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    const db = loadOfflineDB();
    const created: PortalNotification = {
      id: crypto.randomUUID(),
      batch_id: payload.batch_id || null,
      title: payload.title,
      body: payload.body,
      category: payload.category,
      priority: payload.priority,
      external_url: payload.external_url || null,
      external_label: payload.external_label || null,
      created_at: new Date().toISOString(),
    };
    db.notifications.unshift(created);
    saveOfflineDB(db);
    return created;
  }
}

export async function fetchFacultyList(): Promise<FacultyProfile[]> {
  try {
    const { data, error } = await supabase
      .from('portal_faculty')
      .select('id, full_name, email, role, department, campus, phone, avatar_url, schedule_slots, created_at')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []) as FacultyProfile[];
  } catch (err) {
    if (!isNetworkFetchError(err)) throw err;
    return loadOfflineDB().faculty.map(({ password_plain: _, ...f }) => f);
  }
}
