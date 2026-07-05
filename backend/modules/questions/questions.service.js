const { StatusCodes } = require('http-status-codes');
const ApiError = require('../../common/utils/ApiError');
const model = require('./questions.model');

const sanitizeForExam = (question) => ({
  id: question.id,
  question_type: question.question_type,
  difficulty: question.difficulty,
  question_text: question.question_text,
  options: question.options || [],
  marks: Number(question.marks),
  negative_marks: Number(question.negative_marks),
  subject_name: question.subject_name
});

const listQuestions = (query) => model.listQuestions(query);
const createQuestion = (payload) => model.createQuestion(payload);

const getQuestionCoverage = async () => {
  const coverage = await model.listQuestionCoverage();
  const aptitude = [
    { section: 'Quantitative Aptitude', required: 10, available: coverage.quantitative_aptitude || 0 },
    { section: 'Logical Reasoning', required: 8, available: coverage.logical_reasoning || 0 },
    { section: 'Verbal Ability', required: 7, available: coverage.verbal_ability || 0 }
  ];
  const technical = [
    { section: 'Technical MCQs', required: 20, available: coverage.technical_mcqs || 0 },
    { section: 'Coding Problems', required: 2, available: coverage.coding_problems || 0 },
    { section: 'Subjective Questions', required: 3, available: coverage.subjective_questions || 0 }
  ];

  return {
    aptitude: aptitude.map((row) => ({ ...row, missing: Math.max(row.required - row.available, 0) })),
    technical: technical.map((row) => ({ ...row, missing: Math.max(row.required - row.available, 0) }))
  };
};

const updateQuestion = async (id, payload) => {
  const question = await model.updateQuestion(id, payload);
  if (!question) throw new ApiError(StatusCodes.NOT_FOUND, 'Question not found');
  return question;
};

const deleteQuestion = async (id) => {
  await model.deleteQuestion(id);
  return { id };
};

const importQuestions = async (questions) => {
  const created = [];
  for (const question of questions) {
    created.push(await model.createQuestion(question));
  }
  return created;
};

const getExam = async (userId) => {
  const attempts = await model.getStudentAttempts(userId);
  const aptitude = attempts.find((attempt) => attempt.round_name === model.ROUND_CONFIG.aptitude.roundName);
  const jam = attempts.find((attempt) => attempt.round_name === model.ROUND_CONFIG.jam.roundName);
  const technical = attempts.find((attempt) => attempt.round_name === model.ROUND_CONFIG.technical.roundName);
  const technicalInterview = attempts.find((attempt) => attempt.round_name === model.ROUND_CONFIG.technical_interview.roundName);
  const hrInterview = attempts.find((attempt) => attempt.round_name === model.ROUND_CONFIG.hr_interview.roundName);
  const canStartTechnical = jam && ['moved_next_round', 'bypassed_to_next_round'].includes(jam.status);

  if (hrInterview) return { already_submitted: true, stage: 'HR Interview', awaiting_recruiter: true, attempt: { ...hrInterview, score: undefined }, questions: [], next_round: 'Final recruiter decision' };
  if (technicalInterview) return { already_submitted: true, stage: 'Technical Interview', awaiting_recruiter: true, attempt: { ...technicalInterview, score: undefined }, questions: [], next_round: technicalInterview.status === 'moved_next_round' ? 'HR Interview' : 'HR Interview after recruiter approval' };

  if (technical) {
    return {
      already_submitted: true,
      awaiting_recruiter: technical.status === 'submitted',
      attempt: { ...technical, score: undefined },
      questions: [], next_round: ['moved_next_round', 'bypassed_to_next_round'].includes(technical.status) ? 'Selected by recruiter' : 'Recruiter Review'
    };
  }

  if (aptitude && !canStartTechnical) {
    const nextRound = ['moved_next_round', 'bypassed_to_next_round'].includes(aptitude.status)
      ? 'Offline JAM Round'
      : 'Recruiter Review';
    return {
      already_submitted: true,
      awaiting_recruiter: aptitude.status === 'submitted',
      attempt: { ...aptitude, score: undefined },
      questions: [],
      next_round: nextRound
    };
  }

  const roundType = canStartTechnical ? 'technical' : 'aptitude';
  const config = model.ROUND_CONFIG[roundType];
  const questions = await model.listExamQuestions(config.totalQuestions, roundType);
  return {
    already_submitted: false,
    round_type: roundType,
    round_name: config.roundName,
    duration_minutes: config.durationMinutes,
    total_questions: config.totalQuestions,
    total_marks: config.totalMarks,
    pattern: config.pattern,
    questions: questions.map(sanitizeForExam)
  };
};

const submitExam = (userId, answers, roundType) => model.submitExam(userId, answers, roundType);

const listSubmittedAttempts = (query,user) => model.listSubmittedAttempts(query,user);

const listSelectedForNextRound = () => model.listSelectedForNextRound();
const listRoundDecisionReport = () => model.listRoundDecisionReport();
const logViolation=(userId,payload)=>model.logViolation(userId,payload.type,payload.details);
const logAssessmentStarted=userId=>model.logAssessmentStarted(userId);

const actOnAttempt = async (attemptId, payload, actor) => {
  const attempt = await model.actOnAttempt(attemptId, payload.action, payload.reason, actor);
  if (!attempt) throw new ApiError(StatusCodes.NOT_FOUND, 'Assessment attempt not found');
  return attempt;
};

module.exports = {
  listQuestions,
  getQuestionCoverage,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  importQuestions,
  getExam,
  submitExam,
  listSubmittedAttempts,
  actOnAttempt,
  listSelectedForNextRound,
  listRoundDecisionReport
  ,logViolation
  ,logAssessmentStarted
};
