const db = require('../../common/config/db');

const APTITUDE_PATTERN = [
  { subject: 'Quantitative Aptitude', questions: 10, marks: 10 },
  { subject: 'Logical Reasoning', questions: 8, marks: 8 },
  { subject: 'Verbal Ability', questions: 7, marks: 7 }
];

const TECHNICAL_PATTERN = [
  { subject: 'Technical MCQs', questions: 20, time: '20 min' },
  { subject: 'Subjective Questions', questions: 3, time: '10 min' },
  { subject: 'Coding Problems', questions: 2, time: '30 min' }
];

const ROUND_CONFIG = {
  aptitude: {
    roundNumber: 1,
    roundName: 'Aptitude and Reasoning',
    roundType: 'aptitude',
    durationMinutes: 30,
    totalQuestions: 25,
    totalMarks: 25,
    pattern: APTITUDE_PATTERN
  },
  jam: {
    roundNumber: 2,
    roundName: 'Offline JAM Round',
    roundType: 'jam',
    durationMinutes: null,
    totalQuestions: 0,
    totalMarks: 0,
    pattern: []
  },
  technical: {
    roundNumber: 3,
    roundName: 'Technical Assessment',
    roundType: 'technical',
    durationMinutes: 60,
    totalQuestions: 25,
    totalMarks: 25,
    pattern: TECHNICAL_PATTERN
  },
  technical_interview: {
    roundNumber: 4, roundName: 'Technical Interview', roundType: 'technical_interview', durationMinutes: null, totalQuestions: 0, totalMarks: 0, pattern: []
  },
  hr_interview: {
    roundNumber: 5, roundName: 'HR Interview', roundType: 'hr_interview', durationMinutes: null, totalQuestions: 0, totalMarks: 0, pattern: []
  }
};

const normalizeAnswer = (answer) => {
  if (Array.isArray(answer)) return answer;
  if (answer === undefined || answer === null || answer === '') return [];
  return [answer];
};

const normalizeRoundType = (roundType = 'aptitude') => {
  const key = String(roundType || 'aptitude').toLowerCase();
  return ROUND_CONFIG[key] ? key : 'aptitude';
};

const nextRoundTypeByRoundName = {
  [ROUND_CONFIG.aptitude.roundName]: 'jam',
  [ROUND_CONFIG.jam.roundName]: 'technical',
  [ROUND_CONFIG.technical_interview.roundName]: 'hr_interview'
};

const ensureSubject = async (client, categoryName, subjectName) => {
  const category = await client.query(
    `INSERT INTO question_categories (name)
     VALUES ($1)
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [categoryName]
  );

  const subject = await client.query(
    `INSERT INTO question_subjects (category_id, name)
     VALUES ($1, $2)
     RETURNING id`,
    [category.rows[0].id, subjectName]
  );

  return subject.rows[0].id;
};

const serializeQuestion = (payload) => ({
  ...payload,
  options: JSON.stringify(payload.options || []),
  correct_answer: JSON.stringify(normalizeAnswer(payload.correct_answer))
});

const listQuestions = async ({ search = '', subject = '', difficulty = '', type = '', page = 1, limit = 50 }) => {
  const offset = (page - 1) * limit;
  const result = await db.query(
    `SELECT q.id, q.question_type, q.difficulty, q.question_text, q.options, q.correct_answer,
            q.marks, q.negative_marks, q.is_active, q.created_at, q.exam_type,
            qs.name AS subject_name, qc.name AS category_name
     FROM questions q
     LEFT JOIN question_subjects qs ON qs.id = q.subject_id
     LEFT JOIN question_categories qc ON qc.id = qs.category_id
     WHERE ($1 = '%%' OR q.question_text ILIKE $1 OR COALESCE(qs.name, '') ILIKE $1 OR COALESCE(qc.name, '') ILIKE $1)
       AND ($2 = '' OR COALESCE(qs.name, '') = $2)
       AND ($3 = '' OR q.difficulty = $3)
       AND ($4 = '' OR q.question_type = $4)
     ORDER BY q.created_at DESC
     LIMIT $5 OFFSET $6`,
    [`%${search}%`, subject, difficulty, type, limit, offset]
  );
  return result.rows;
};

const createQuestion = async (payload) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const subjectId = await ensureSubject(client, payload.category_name, payload.subject_name);
    const question = serializeQuestion(payload);
    const result = await client.query(
      `INSERT INTO questions (subject_id, question_type, difficulty, question_text, options, correct_answer, marks, negative_marks, is_active, exam_type)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8, $9, $10)
       RETURNING *`,
      [subjectId, question.question_type, question.difficulty, question.question_text, question.options, question.correct_answer, question.marks, question.negative_marks, question.is_active, payload.exam_type]
    );
    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const updateQuestion = async (id, payload) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const subjectId = await ensureSubject(client, payload.category_name, payload.subject_name);
    const question = serializeQuestion(payload);
    const result = await client.query(
      `UPDATE questions
       SET subject_id = $2,
           question_type = $3,
           difficulty = $4,
           question_text = $5,
           options = $6::jsonb,
           correct_answer = $7::jsonb,
           marks = $8,
           negative_marks = $9,
           is_active = $10, exam_type = $11
       WHERE id = $1
       RETURNING *`,
      [id, subjectId, question.question_type, question.difficulty, question.question_text, question.options, question.correct_answer, question.marks, question.negative_marks, question.is_active, payload.exam_type]
    );
    await client.query('COMMIT');
    return result.rows[0] || null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const deleteQuestion = async (id) => {
  await db.query('DELETE FROM questions WHERE id = $1', [id]);
};

const listExamQuestions = async (limit = 25, roundType = 'aptitude') => {
  const isTechnical = roundType === 'technical';
  const result = await db.query(
    `SELECT q.id, q.question_type, q.difficulty, q.question_text, q.options, q.marks, q.negative_marks,
            qs.name AS subject_name
     FROM questions q
     LEFT JOIN question_subjects qs ON qs.id = q.subject_id
     WHERE q.is_active = TRUE
       AND q.exam_type = $2
     ORDER BY
       CASE
         WHEN $3::boolean = TRUE AND q.question_type IN ('MCQ', 'Multiple Select', 'True/False') THEN 1
         WHEN $3::boolean = TRUE AND q.question_type = 'Descriptive' THEN 2
         WHEN $3::boolean = TRUE AND q.question_type = 'Coding' THEN 3
         ELSE 1
       END,
       CASE
         WHEN $3::boolean = FALSE AND COALESCE(qs.name, '') ILIKE '%quantitative%' THEN 1
         WHEN $3::boolean = FALSE AND COALESCE(qs.name, '') ILIKE '%logical%' THEN 2
         WHEN $3::boolean = FALSE AND COALESCE(qs.name, '') ILIKE '%verbal%' THEN 3
         ELSE 4
       END,
       LOWER(COALESCE(qs.name, 'General')),
       RANDOM()
     LIMIT $1`,
    [limit, isTechnical ? 'Technical' : 'Aptitude', isTechnical]
  );
  return result.rows;
};

const listQuestionCoverage = async () => {
  const result = await db.query(
    `SELECT
       COUNT(*) FILTER (WHERE q.is_active = TRUE AND q.exam_type='Aptitude' AND COALESCE(qs.name, '') ILIKE '%quantitative%')::int AS quantitative_aptitude,
       COUNT(*) FILTER (WHERE q.is_active = TRUE AND q.exam_type='Aptitude' AND COALESCE(qs.name, '') ILIKE '%logical%')::int AS logical_reasoning,
       COUNT(*) FILTER (WHERE q.is_active = TRUE AND q.exam_type='Aptitude' AND COALESCE(qs.name, '') ILIKE '%verbal%')::int AS verbal_ability,
       COUNT(*) FILTER (WHERE q.is_active = TRUE AND q.exam_type='Technical' AND q.question_type NOT IN ('Coding', 'Descriptive'))::int AS technical_mcqs,
       COUNT(*) FILTER (WHERE q.is_active = TRUE AND q.question_type = 'Coding')::int AS coding_problems,
       COUNT(*) FILTER (WHERE q.is_active = TRUE AND q.question_type = 'Descriptive')::int AS subjective_questions
     FROM questions q
     LEFT JOIN question_subjects qs ON qs.id = q.subject_id`
  );
  return result.rows[0];
};

const getStudentAttempts = async (userId) => {
  const result = await db.query(
    `SELECT sra.id, sra.score, sra.status, sra.submitted_at, ar.round_name, ar.round_type, ar.round_number, hd.company_name, hd.job_role
     FROM users u
     JOIN students s ON s.user_id = u.id
     JOIN drive_registrations dr ON dr.student_id = s.id
     JOIN hiring_drives hd ON hd.id = dr.drive_id
     JOIN student_round_attempts sra ON sra.drive_registration_id = dr.id
     JOIN assessment_rounds ar ON ar.id = sra.round_id
     WHERE u.id = $1
     ORDER BY sra.submitted_at DESC
     LIMIT 10`,
    [userId]
  );
  return result.rows;
};

const ensureDriveRound = async (client, roundType = 'aptitude', existingDriveId = null) => {
  const config = ROUND_CONFIG[roundType] || ROUND_CONFIG.aptitude;
  let drive = existingDriveId
    ? await client.query('SELECT id FROM hiring_drives WHERE id = $1 LIMIT 1', [existingDriveId])
    : await client.query(`SELECT id FROM hiring_drives WHERE status = 'active' ORDER BY created_at DESC LIMIT 1`);
  if (!drive.rows[0]) {
    drive = await client.query(
      `INSERT INTO hiring_drives (company_name, job_role, job_description, number_of_rounds, status, manage_actions)
       VALUES ('AmivelTech', 'General Assessment', 'Default live assessment drive', 5, 'active', '["view","move","bypass","reject","hold"]'::jsonb)
       RETURNING id`
    );
  }

  let round = await client.query(
    `SELECT id FROM assessment_rounds WHERE drive_id = $1 AND round_number = $2 LIMIT 1`,
    [drive.rows[0].id, config.roundNumber]
  );
  if (!round.rows[0]) {
    round = await client.query(
      `INSERT INTO assessment_rounds (drive_id, round_number, round_name, round_type, duration_minutes, passing_marks, total_marks, weight_percent, can_bypass, is_mandatory)
       VALUES ($1, $2, $3, $4, $5, 0, $6, 100, $7, TRUE)
       RETURNING id`,
      [drive.rows[0].id, config.roundNumber, config.roundName, config.roundType, config.durationMinutes, config.totalMarks, roundType !== 'aptitude']
    );
  }

  return { driveId: drive.rows[0].id, roundId: round.rows[0].id };
};

const getStudentAttemptSummary = async (userId) => {
  const attempts = await getStudentAttempts(userId);
  return attempts[0] || null;
};

const submitExam = async (userId, answers, roundType = 'aptitude') => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const config = ROUND_CONFIG[normalizeRoundType(roundType)];

    const existing = await client.query(
      `SELECT sra.id, sra.score, sra.status, sra.submitted_at
       FROM users u
       JOIN students s ON s.user_id = u.id
       JOIN drive_registrations dr ON dr.student_id = s.id
       JOIN student_round_attempts sra ON sra.drive_registration_id = dr.id
       JOIN assessment_rounds ar ON ar.id = sra.round_id
       WHERE u.id = $1 AND ar.round_name = $2
       LIMIT 1`,
      [userId, config.roundName]
    );

    if (existing.rows[0]) {
      await client.query('COMMIT');
      return { already_submitted: true, attempt: existing.rows[0], message: 'This assessment was already submitted. Only one attempt is allowed.' };
    }

    let student = await client.query('SELECT id FROM students WHERE user_id = $1', [userId]);
    if (!student.rows[0]) {
      const user = await client.query(
        `SELECT id, full_name
         FROM users
         WHERE id = $1 AND role_name = 'student'`,
        [userId]
      );

      if (!user.rows[0]) throw new Error('Student profile not found');

      const college = await client.query(
        `INSERT INTO colleges (name)
         VALUES ('Unassigned College')
         ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`
      );

      student = await client.query(
        `INSERT INTO students (user_id, registration_number, college_id, branch, academic_year, approval_status)
         VALUES ($1, $2, $3, 'Not specified', 'Not specified', 'approved')
         ON CONFLICT (user_id) DO UPDATE SET updated_at = NOW()
         RETURNING id`,
        [user.rows[0].id, `AUTO-${user.rows[0].id}`, college.rows[0].id]
      );
    }

    const { driveId, roundId } = await ensureDriveRound(client, roundType);

    const registration = await client.query(
      `INSERT INTO drive_registrations (drive_id, student_id, status)
       VALUES ($1, $2, 'registered')
       ON CONFLICT (drive_id, student_id) DO UPDATE SET status = EXCLUDED.status
       RETURNING id`,
      [driveId, student.rows[0].id]
    );

    const questionIds = answers.map((answer) => answer.question_id);
    const questions = questionIds.length
      ? await client.query('SELECT id, correct_answer, marks, negative_marks FROM questions WHERE id = ANY($1::int[])', [questionIds])
      : { rows: [] };

    const byId = new Map(questions.rows.map((question) => [question.id, question]));
    let score = 0;
    let totalMarks = 0;

    answers.forEach((answer) => {
      const question = byId.get(answer.question_id);
      if (!question) return;
      totalMarks += Number(question.marks);
      const correct = normalizeAnswer(question.correct_answer).map(String).sort();
      const response = normalizeAnswer(answer.response).map(String).sort();
      const isCorrect = correct.length > 0 && JSON.stringify(correct) === JSON.stringify(response);
      score += isCorrect ? Number(question.marks) : -Number(question.negative_marks || 0);
    });

    if (score < 0) score = 0;

    const attempt = await client.query(
      `INSERT INTO student_round_attempts (drive_registration_id, round_id, started_at, submitted_at, score, status)
       VALUES ($1, $2, NOW(), NOW(), $3, 'submitted')
       ON CONFLICT (drive_registration_id, round_id) DO UPDATE
       SET submitted_at = COALESCE(student_round_attempts.submitted_at, EXCLUDED.submitted_at)
       RETURNING *`,
      [registration.rows[0].id, roundId, score]
    );

    for (const answer of answers) {
      const question = byId.get(answer.question_id);
      if (!question) continue;
      const correct = normalizeAnswer(question.correct_answer).map(String).sort();
      const response = normalizeAnswer(answer.response).map(String).sort();
      const isCorrect = correct.length > 0 && JSON.stringify(correct) === JSON.stringify(response);
      await client.query(
        `INSERT INTO answers (attempt_id, question_id, response, score_awarded)
         VALUES ($1, $2, $3::jsonb, $4)`,
        [attempt.rows[0].id, answer.question_id, JSON.stringify(response), isCorrect ? question.marks : 0]
      );
    }
    await client.query(`INSERT INTO activity_logs(user_id,action,entity_type,entity_id) VALUES($1,'assessment_submitted','assessment_attempt',$2)`,[userId,attempt.rows[0].id]);

    await client.query('COMMIT');
    return { already_submitted: false, attempt: attempt.rows[0], score, total_marks: totalMarks };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const listSubmittedAttempts = async ({ search = '' }, user) => {
  const result = await db.query(
    `SELECT sra.id, sra.score, sra.status, sra.submitted_at, sra.recruiter_remarks,
            ar.round_name, ar.round_number, ar.can_bypass,
            u.full_name AS candidate_name, u.email AS candidate_email,
            s.registration_number, s.branch, s.academic_year,
            COALESCE(c.name, 'Unassigned College') AS college_name,
            hd.company_name, hd.job_role
     FROM student_round_attempts sra
     JOIN assessment_rounds ar ON ar.id = sra.round_id
     JOIN drive_registrations dr ON dr.id = sra.drive_registration_id
     JOIN students s ON s.id = dr.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN colleges c ON c.id = s.college_id
     JOIN hiring_drives hd ON hd.id = dr.drive_id
     WHERE ($2::boolean = FALSE OR EXISTS(SELECT 1 FROM recruiters rx WHERE rx.id=hd.recruiter_id AND rx.user_id=$3))
       AND ($1 = '%%'
       OR u.full_name ILIKE $1
       OR u.email ILIKE $1
       OR s.registration_number ILIKE $1
       OR COALESCE(c.name, '') ILIKE $1
       OR ar.round_name ILIKE $1)
     ORDER BY sra.submitted_at DESC NULLS LAST, sra.id DESC
     LIMIT 100`,
    [`%${search}%`, user.role === 'recruiter', user.id]
  );
  const attemptIds = result.rows.map((row) => row.id);
  if (!attemptIds.length) return [];

  const answerResult = await db.query(
    `SELECT a.attempt_id,
            q.id AS question_id,
            q.question_text,
            q.question_type,
            q.options,
            q.correct_answer,
            q.marks,
            a.response,
            a.score_awarded,
            qs.name AS subject_name
     FROM answers a
     JOIN questions q ON q.id = a.question_id
     LEFT JOIN question_subjects qs ON qs.id = q.subject_id
     WHERE a.attempt_id = ANY($1::int[])
     ORDER BY a.attempt_id, a.id`,
    [attemptIds]
  );

  const answersByAttempt = answerResult.rows.reduce((acc, row) => {
    const correct = normalizeAnswer(row.correct_answer).map(String).sort();
    const response = normalizeAnswer(row.response).map(String).sort();
    const isCorrect = correct.length > 0 && JSON.stringify(correct) === JSON.stringify(response);
    if (!acc[row.attempt_id]) acc[row.attempt_id] = [];
    acc[row.attempt_id].push({
      question_id: row.question_id,
      question_text: row.question_text,
      question_type: row.question_type,
      subject_name: row.subject_name,
      options: row.options || [],
      response,
      correct_answer: correct,
      marks: Number(row.marks || 0),
      score_awarded: Number(row.score_awarded || 0),
      is_correct: isCorrect
    });
    return acc;
  }, {});

  return result.rows.map((row) => {
    const answers = answersByAttempt[row.id] || [];
    return {
      ...row,
      total_questions: answers.length,
      correct_count: answers.filter((answer) => answer.is_correct).length,
      wrong_count: answers.filter((answer) => !answer.is_correct).length,
      answers
    };
  });
};

const createNextRoundAttempt = async (client, attempt, recruiterUserId, status, reason) => {
  const nextRoundType = nextRoundTypeByRoundName[attempt.round_name];
  if (!nextRoundType) return null;
  if (nextRoundType === 'technical') return ROUND_CONFIG.technical;

  const next = await ensureDriveRound(client, nextRoundType, attempt.drive_id);
  const nextConfig = ROUND_CONFIG[nextRoundType];
  const nextStatus = nextRoundType === 'jam' ? 'offline_jam_pending' : 'interview_pending';
  const nextSubmittedAt = status === 'bypassed_to_next_round' && nextRoundType === 'jam' ? 'NOW()' : 'NULL';
  const nextAttemptStatus = status === 'bypassed_to_next_round' && nextRoundType === 'jam'
    ? 'bypassed_to_next_round'
    : nextStatus;

  await client.query(
    `INSERT INTO student_round_attempts (drive_registration_id, round_id, started_at, submitted_at, status, evaluator_user_id, recruiter_remarks, evaluation_status)
     VALUES ($1, $2, NOW(), ${nextSubmittedAt}, $3, $4, $5, $3)
     ON CONFLICT (drive_registration_id, round_id) DO UPDATE
     SET status = EXCLUDED.status,
         submitted_at = COALESCE(student_round_attempts.submitted_at, EXCLUDED.submitted_at),
         evaluator_user_id = EXCLUDED.evaluator_user_id,
         recruiter_remarks = EXCLUDED.recruiter_remarks,
         evaluation_status = EXCLUDED.evaluation_status`,
    [
      attempt.registration_id,
      next.roundId,
      nextAttemptStatus,
      recruiterUserId,
      reason || `Advanced to ${nextConfig.roundName}`
    ]
  );

  return nextConfig;
};

const actOnAttempt = async (attemptId, action, reason, actor) => {
  const recruiterUserId = actor.id;
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const current = await client.query(
      `SELECT sra.*, ar.round_name, ar.round_number, dr.id AS registration_id, dr.drive_id
       FROM student_round_attempts sra
       JOIN assessment_rounds ar ON ar.id = sra.round_id
       JOIN drive_registrations dr ON dr.id = sra.drive_registration_id
       WHERE sra.id = $1 AND ($2::boolean=FALSE OR EXISTS(SELECT 1 FROM hiring_drives hx JOIN recruiters rx ON rx.id=hx.recruiter_id WHERE hx.id=dr.drive_id AND rx.user_id=$3))
       LIMIT 1`,
      [attemptId, actor.role === 'recruiter', recruiterUserId]
    );

    if (!current.rows[0]) {
      await client.query('ROLLBACK');
      return null;
    }

    const attempt = current.rows[0];
    const statusByAction = {
      move_next: 'moved_next_round',
      bypass_round: 'bypassed_to_next_round',
      reject: 'rejected',
      hold: 'on_hold'
    };
    const status = statusByAction[action];
    const result = await client.query(
      `UPDATE student_round_attempts
       SET status = $2,
           evaluator_user_id = $3,
           recruiter_remarks = $4,
           evaluation_status = $2
       WHERE id = $1
       RETURNING *`,
      [attemptId, status, recruiterUserId, reason || null]
    );

    await client.query(`UPDATE drive_registrations SET status=$2 WHERE id=$1`,[attempt.registration_id,status]);
    if(action==='reject') await client.query(`UPDATE users SET is_active=FALSE,updated_at=NOW() WHERE id=(SELECT s.user_id FROM drive_registrations dr JOIN students s ON s.id=dr.student_id WHERE dr.id=$1)`,[attempt.registration_id]);
    await client.query(`INSERT INTO activity_logs(user_id,action,entity_type,entity_id,metadata) VALUES($1,$2,'assessment_attempt',$3,$4::jsonb)`,[recruiterUserId,`student_${status}`,attemptId,JSON.stringify({reason:reason||''})]);

    if (action === 'move_next') {
      await createNextRoundAttempt(client, attempt, recruiterUserId, status, reason);
    }

    if (action === 'bypass_round') {
      await client.query(
        `INSERT INTO round_bypass_logs (attempt_id, bypassed_by_user_id, reason)
         VALUES ($1, $2, $3)`,
        [attemptId, recruiterUserId, reason || 'Round bypassed by recruiter']
      );

      await createNextRoundAttempt(client, attempt, recruiterUserId, status, reason || 'Round bypassed by recruiter');
    }

    await client.query('COMMIT');
    return result.rows[0] || null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const listSelectedForNextRound = async () => {
  const result = await db.query(
    `SELECT DISTINCT ON (u.id, ar.round_name)
            u.full_name AS student_name,
            u.email,
            u.phone,
            s.registration_number,
            COALESCE(c.name, 'Unassigned College') AS college_name,
            s.branch,
            s.academic_year,
            hd.company_name,
            hd.job_role,
            ar.round_name AS cleared_round,
            sra.score,
            sra.status,
            sra.submitted_at,
            sra.recruiter_remarks
     FROM student_round_attempts sra
     JOIN assessment_rounds ar ON ar.id = sra.round_id
     JOIN drive_registrations dr ON dr.id = sra.drive_registration_id
     JOIN hiring_drives hd ON hd.id = dr.drive_id
     JOIN students s ON s.id = dr.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN colleges c ON c.id = s.college_id
     WHERE sra.status IN ('moved_next_round', 'bypassed_to_next_round')
     ORDER BY u.id, ar.round_name, sra.submitted_at DESC NULLS LAST, sra.id DESC`
  );
  return result.rows;
};

const listRoundDecisionReport = async () => {
  const result = await db.query(
    `SELECT u.full_name AS student_name,
            u.email,
            u.phone,
            s.registration_number,
            COALESCE(c.name, 'Unassigned College') AS college_name,
            s.branch,
            s.academic_year,
            hd.company_name,
            hd.job_role,
            ar.round_number,
            ar.round_name,
            sra.score,
            sra.status,
            sra.submitted_at,
            sra.recruiter_remarks
     FROM student_round_attempts sra
     JOIN assessment_rounds ar ON ar.id = sra.round_id
     JOIN drive_registrations dr ON dr.id = sra.drive_registration_id
     JOIN hiring_drives hd ON hd.id = dr.drive_id
     JOIN students s ON s.id = dr.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN colleges c ON c.id = s.college_id
     WHERE sra.status IN ('moved_next_round', 'bypassed_to_next_round', 'rejected')
     ORDER BY ar.round_number, sra.status, u.full_name`
  );
  return result.rows;
};

const logViolation=async(userId,type,details)=>{
 const result=await db.query(`INSERT INTO violation_logs(attempt_id,violation_type,severity,details)
 SELECT sra.id,$2,'medium',$3 FROM students s JOIN drive_registrations dr ON dr.student_id=s.id
 LEFT JOIN student_round_attempts sra ON sra.drive_registration_id=dr.id WHERE s.user_id=$1 ORDER BY sra.id DESC NULLS LAST LIMIT 1 RETURNING *`,[userId,type,details||null]);
 await db.query(`INSERT INTO activity_logs(user_id,action,entity_type,metadata) VALUES($1,'violation_logged','assessment',$2::jsonb)`,[userId,JSON.stringify({type,details})]);
 return result.rows[0]||{violation_type:type};
};
const logAssessmentStarted=async userId=>{await db.query(`INSERT INTO activity_logs(user_id,action,entity_type) VALUES($1,'assessment_started','assessment')`,[userId]);return{started:true};};

module.exports = {
  ROUND_CONFIG,
  listQuestions,
  listQuestionCoverage,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  listExamQuestions,
  getStudentAttemptSummary,
  getStudentAttempts,
  submitExam,
  listSubmittedAttempts,
  actOnAttempt,
  listSelectedForNextRound,
  listRoundDecisionReport
  ,logViolation
  ,logAssessmentStarted
};
