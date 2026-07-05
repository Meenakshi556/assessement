INSERT INTO roles (name, description) VALUES
  ('admin', 'Complete platform control'),
  ('recruiter', 'Creates hiring drives and reviews candidates'),
  ('coordinator', 'Tracks students from one college'),
  ('evaluator', 'Evaluates manual assessment rounds'),
  ('student', 'Registers and attends assessment rounds')
ON CONFLICT (name) DO NOTHING;

INSERT INTO colleges (name, city, state, is_approved) VALUES
  ('ABC Engineering College', 'Hyderabad', 'Telangana', TRUE),
  ('XYZ Engineering College', 'Bengaluru', 'Karnataka', TRUE),
  ('Amivel Institute of Technology', 'Chennai', 'Tamil Nadu', TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO question_categories (name) VALUES
  ('Aptitude and Reasoning'),
  ('Technical Test'),
  ('Interview Evaluation')
ON CONFLICT (name) DO NOTHING;

INSERT INTO question_subjects (category_id, name)
SELECT qc.id, subject_name
FROM question_categories qc
CROSS JOIN (VALUES
  ('Quantitative Aptitude'),
  ('Logical Reasoning'),
  ('Verbal Ability'),
  ('Java'),
  ('Python'),
  ('SQL'),
  ('JavaScript'),
  ('React'),
  ('Node.js'),
  ('Data Structures'),
  ('Algorithms')
) AS subjects(subject_name)
WHERE qc.name IN ('Aptitude and Reasoning', 'Technical Test')
ON CONFLICT DO NOTHING;

INSERT INTO email_templates (name, subject, body) VALUES
  ('Registration Success', 'Registration confirmed for {CompanyName}', 'Hello {StudentName}, your registration number {RegNo} has been submitted for {CompanyName}.'),
  ('Round Pass', 'You cleared {RoundName}', 'Congratulations {StudentName}. You scored {Score} in {RoundName}.'),
  ('Interview Scheduled', 'Interview scheduled for {JobRole}', 'Your interview is scheduled on {InterviewDate} at {InterviewTime}.'),
  ('Final Selection', 'Congratulations from {CompanyName}', 'You have been selected for {JobRole}. Package: {Package}.')
ON CONFLICT (name) DO NOTHING;

INSERT INTO questions (subject_id, question_type, difficulty, question_text, options, correct_answer, marks, negative_marks, is_active)
SELECT qs.id, q.question_type, q.difficulty, q.question_text, q.options::jsonb, q.correct_answer::jsonb, q.marks, q.negative_marks, TRUE
FROM question_subjects qs
JOIN (VALUES
  ('Quantitative Aptitude', 'MCQ', 'easy', 'If 15% of a number is 45, what is the number?', '[{"label":"200","value":"A"},{"label":"250","value":"B"},{"label":"300","value":"C"},{"label":"350","value":"D"}]', '["C"]', 2, 0),
  ('Logical Reasoning', 'MCQ', 'medium', 'Find the next number in the series: 2, 6, 12, 20, 30, ?', '[{"label":"36","value":"A"},{"label":"40","value":"B"},{"label":"42","value":"C"},{"label":"44","value":"D"}]', '["C"]', 2, 0),
  ('Verbal Ability', 'MCQ', 'easy', 'Choose the correctly spelled word.', '[{"label":"Accomodate","value":"A"},{"label":"Acommodate","value":"B"},{"label":"Accommodate","value":"C"},{"label":"Acomodate","value":"D"}]', '["C"]', 1, 0),
  ('SQL', 'MCQ', 'easy', 'Which SQL clause filters grouped records?', '[{"label":"WHERE","value":"A"},{"label":"GROUP BY","value":"B"},{"label":"HAVING","value":"C"},{"label":"ORDER BY","value":"D"}]', '["C"]', 2, 0),
  ('JavaScript', 'MCQ', 'medium', 'Which method converts a JSON string into a JavaScript object?', '[{"label":"JSON.parse","value":"A"},{"label":"JSON.stringify","value":"B"},{"label":"Object.assign","value":"C"},{"label":"Array.from","value":"D"}]', '["A"]', 2, 0),
  ('React', 'MCQ', 'medium', 'Which React hook is commonly used for side effects?', '[{"label":"useMemo","value":"A"},{"label":"useEffect","value":"B"},{"label":"useRef","value":"C"},{"label":"useReducer","value":"D"}]', '["B"]', 2, 0),
  ('Node.js', 'MCQ', 'medium', 'What is middleware in Express commonly used for?', '[{"label":"Styling pages","value":"A"},{"label":"Handling request processing before route handlers","value":"B"},{"label":"Compiling SQL","value":"C"},{"label":"Rendering images","value":"D"}]', '["B"]', 2, 0),
  ('Data Structures', 'MCQ', 'medium', 'Which data structure follows FIFO order?', '[{"label":"Stack","value":"A"},{"label":"Queue","value":"B"},{"label":"Tree","value":"C"},{"label":"Graph","value":"D"}]', '["B"]', 2, 0),
  ('Algorithms', 'MCQ', 'medium', 'What is the average time complexity of binary search on a sorted array?', '[{"label":"O(1)","value":"A"},{"label":"O(log n)","value":"B"},{"label":"O(n)","value":"C"},{"label":"O(n log n)","value":"D"}]', '["B"]', 2, 0),
  ('Python', 'MCQ', 'easy', 'Which keyword defines a function in Python?', '[{"label":"func","value":"A"},{"label":"function","value":"B"},{"label":"def","value":"C"},{"label":"lambda","value":"D"}]', '["C"]', 1, 0)
) AS q(subject_name, question_type, difficulty, question_text, options, correct_answer, marks, negative_marks)
  ON qs.name = q.subject_name
WHERE NOT EXISTS (
  SELECT 1 FROM questions existing WHERE existing.question_text = q.question_text
);
