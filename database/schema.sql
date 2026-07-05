CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(40) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone VARCHAR(30),
  role_name VARCHAR(40) NOT NULL DEFAULT 'student',
  role_id INT REFERENCES roles(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS colleges (
  id SERIAL PRIMARY KEY,
  name VARCHAR(180) UNIQUE NOT NULL,
  city VARCHAR(100),
  state VARCHAR(100),
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  coordinator_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  registration_number VARCHAR(80) UNIQUE NOT NULL,
  college_id INT REFERENCES colleges(id),
  branch VARCHAR(100) NOT NULL,
  academic_year VARCHAR(40) NOT NULL,
  gender VARCHAR(40),
  resume_url TEXT,
  approval_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recruiters (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(160) NOT NULL,
  team_name VARCHAR(120),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hiring_drives (
  id SERIAL PRIMARY KEY,
  recruiter_id INT REFERENCES recruiters(id) ON DELETE SET NULL,
  company_name VARCHAR(160) NOT NULL,
  job_role VARCHAR(160) NOT NULL,
  package VARCHAR(80),
  job_description TEXT,
  eligible_branches TEXT[],
  eligible_year VARCHAR(40),
  registration_start DATE,
  registration_end DATE,
  assessment_start TIMESTAMP,
  assessment_end TIMESTAMP,
  number_of_rounds INT NOT NULL DEFAULT 5,
  manage_actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  results_published BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(30) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Hiring-drive upgrade (safe for existing installations).
ALTER TABLE hiring_drives ADD COLUMN IF NOT EXISTS drive_title VARCHAR(180);
ALTER TABLE hiring_drives ADD COLUMN IF NOT EXISTS college_name VARCHAR(180);
ALTER TABLE hiring_drives ADD COLUMN IF NOT EXISTS location VARCHAR(180);
ALTER TABLE hiring_drives ADD COLUMN IF NOT EXISTS drive_datetime TIMESTAMP;
ALTER TABLE hiring_drives ADD COLUMN IF NOT EXISTS assessment_type VARCHAR(40) DEFAULT 'aptitude';
ALTER TABLE hiring_drives ADD COLUMN IF NOT EXISTS visibility_status VARCHAR(20) NOT NULL DEFAULT 'hidden';
ALTER TABLE hiring_drives ADD COLUMN IF NOT EXISTS created_by_user_id INT REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS drive_colleges (
  drive_id INT REFERENCES hiring_drives(id) ON DELETE CASCADE,
  college_id INT REFERENCES colleges(id) ON DELETE CASCADE,
  PRIMARY KEY (drive_id, college_id)
);

CREATE TABLE IF NOT EXISTS drive_registrations (
  id SERIAL PRIMARY KEY,
  drive_id INT REFERENCES hiring_drives(id) ON DELETE CASCADE,
  student_id INT REFERENCES students(id) ON DELETE CASCADE,
  status VARCHAR(30) NOT NULL DEFAULT 'registered',
  registered_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (drive_id, student_id)
);

CREATE TABLE IF NOT EXISTS assessment_rounds (
  id SERIAL PRIMARY KEY,
  drive_id INT REFERENCES hiring_drives(id) ON DELETE CASCADE,
  round_number INT NOT NULL,
  round_name VARCHAR(120) NOT NULL,
  round_type VARCHAR(60) NOT NULL,
  duration_minutes INT,
  passing_marks NUMERIC(8,2),
  total_marks NUMERIC(8,2),
  weight_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  can_bypass BOOLEAN NOT NULL DEFAULT TRUE,
  is_mandatory BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (drive_id, round_number)
);

CREATE TABLE IF NOT EXISTS question_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS question_subjects (
  id SERIAL PRIMARY KEY,
  category_id INT REFERENCES question_categories(id) ON DELETE SET NULL,
  name VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  subject_id INT REFERENCES question_subjects(id) ON DELETE SET NULL,
  question_type VARCHAR(40) NOT NULL,
  difficulty VARCHAR(30) NOT NULL DEFAULT 'medium',
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answer JSONB,
  marks NUMERIC(8,2) NOT NULL DEFAULT 1,
  negative_marks NUMERIC(8,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS exam_type VARCHAR(20) NOT NULL DEFAULT 'Aptitude';

CREATE TABLE IF NOT EXISTS student_round_attempts (
  id SERIAL PRIMARY KEY,
  drive_registration_id INT REFERENCES drive_registrations(id) ON DELETE CASCADE,
  round_id INT REFERENCES assessment_rounds(id) ON DELETE CASCADE,
  started_at TIMESTAMP,
  submitted_at TIMESTAMP,
  score NUMERIC(8,2),
  status VARCHAR(30) NOT NULL DEFAULT 'locked',
  evaluator_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  feedback TEXT,
  attendance_status VARCHAR(30),
  recruiter_remarks TEXT,
  evaluation_status VARCHAR(30),
  UNIQUE (drive_registration_id, round_id)
);
ALTER TABLE student_round_attempts ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP;

CREATE TABLE IF NOT EXISTS jam_schedules (
  id SERIAL PRIMARY KEY,
  drive_id INT REFERENCES hiring_drives(id) ON DELETE CASCADE,
  round_id INT REFERENCES assessment_rounds(id) ON DELETE SET NULL,
  venue TEXT NOT NULL,
  reporting_time TIMESTAMP NOT NULL,
  instructions TEXT,
  created_by_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  student_id INT REFERENCES students(id) ON DELETE CASCADE,
  drive_id INT REFERENCES hiring_drives(id) ON DELETE SET NULL,
  reviewer_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(160) NOT NULL,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comments TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'open',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  role_name VARCHAR(40),
  title VARCHAR(160) NOT NULL,
  body TEXT NOT NULL,
  type VARCHAR(80) NOT NULL DEFAULT 'system',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS answers (
  id SERIAL PRIMARY KEY,
  attempt_id INT REFERENCES student_round_attempts(id) ON DELETE CASCADE,
  question_id INT REFERENCES questions(id) ON DELETE CASCADE,
  response JSONB,
  score_awarded NUMERIC(8,2),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interviews (
  id SERIAL PRIMARY KEY,
  attempt_id INT REFERENCES student_round_attempts(id) ON DELETE CASCADE,
  interviewer_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  scheduled_at TIMESTAMP NOT NULL,
  meeting_link TEXT,
  feedback TEXT,
  technical_knowledge INT,
  problem_solving INT,
  communication INT,
  leadership INT,
  cultural_fit INT,
  status VARCHAR(30) NOT NULL DEFAULT 'scheduled'
);

CREATE TABLE IF NOT EXISTS round_bypass_logs (
  id SERIAL PRIMARY KEY,
  attempt_id INT REFERENCES student_round_attempts(id) ON DELETE CASCADE,
  bypassed_by_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80),
  entity_id INT,
  ip_address VARCHAR(80),
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS violation_logs (
  id SERIAL PRIMARY KEY,
  attempt_id INT REFERENCES student_round_attempts(id) ON DELETE CASCADE,
  violation_type VARCHAR(100) NOT NULL,
  severity VARCHAR(30) NOT NULL DEFAULT 'medium',
  details TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_templates (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) UNIQUE NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_college_id ON students(college_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_students_registration_number_lower ON students(LOWER(registration_number));
CREATE INDEX IF NOT EXISTS idx_hiring_drives_status ON hiring_drives(status);
CREATE INDEX IF NOT EXISTS idx_attempts_status ON student_round_attempts(status);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_violation_logs_attempt_id ON violation_logs(attempt_id);
CREATE INDEX IF NOT EXISTS idx_reviews_student_id ON reviews(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_jam_schedules_drive_id ON jam_schedules(drive_id);
