const { z } = require('zod');

const optionSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1)
});

const questionBody = z.object({
  exam_type: z.enum(['Aptitude', 'Technical']).default('Aptitude'),
  subject_name: z.string().min(2).default('General Aptitude'),
  category_name: z.string().min(2).default('Aptitude and Reasoning'),
  question_type: z.enum(['MCQ', 'Multiple Select', 'True/False', 'Descriptive', 'Coding', 'JAM Topic']).default('MCQ'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  question_text: z.string().min(5),
  options: z.array(optionSchema).optional().default([]),
  correct_answer: z.union([z.string(), z.array(z.string())]).optional(),
  marks: z.coerce.number().positive().default(1),
  negative_marks: z.coerce.number().min(0).default(0),
  is_active: z.coerce.boolean().default(true)
});

const idParams = z.object({
  questionId: z.string().regex(/^\d+$/)
});

const attemptParams = z.object({
  attemptId: z.string().regex(/^\d+$/)
});

const listSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().optional().default(''),
    subject: z.string().optional().default(''),
    difficulty: z.string().optional().default(''),
    type: z.string().optional().default(''),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(200).optional().default(50)
  })
});

const createSchema = z.object({ body: questionBody, params: z.object({}), query: z.object({}) });
const updateSchema = z.object({ body: questionBody, params: idParams, query: z.object({}) });
const deleteSchema = z.object({ body: z.object({}), params: idParams, query: z.object({}) });

const importSchema = z.object({
  body: z.object({
    questions: z.array(questionBody).min(1)
  }),
  params: z.object({}),
  query: z.object({})
});

const submitExamSchema = z.object({
  body: z.object({
    round_type: z.enum(['aptitude', 'technical']).optional().default('aptitude'),
    answers: z.array(z.object({
      question_id: z.coerce.number().int().positive(),
      response: z.union([z.string(), z.array(z.string())]).optional().default('')
    })).default([])
  }),
  params: z.object({}),
  query: z.object({})
});

const attemptActionSchema = z.object({
  body: z.object({
    action: z.enum(['move_next', 'bypass_round', 'reject', 'hold']),
    reason: z.string().trim().max(600).optional().default('')
  }),
  params: attemptParams,
  query: z.object({})
});

module.exports = {
  listSchema,
  createSchema,
  updateSchema,
  deleteSchema,
  importSchema,
  submitExamSchema,
  attemptActionSchema
};
