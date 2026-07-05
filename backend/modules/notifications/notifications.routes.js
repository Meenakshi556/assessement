const express = require('express');
const { z } = require('zod');
const { StatusCodes } = require('http-status-codes');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const model = require('./notifications.model');

const router = express.Router();

const createSchema = z.object({
  body: z.object({
    user_id: z.coerce.number().int().positive().optional(),
    role_name: z.enum(['student', 'admin', 'recruiter', 'coordinator', 'evaluator']).optional(),
    title: z.string().min(3),
    body: z.string().min(3),
    type: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

const idSchema = z.object({
  body: z.object({}),
  params: z.object({ notificationId: z.string().regex(/^\d+$/) }),
  query: z.object({})
});

router.get('/', auth, asyncHandler(async (req, res) => {
  const data = await model.listNotifications(req.user);
  return sendResponse(res, StatusCodes.OK, 'Notifications fetched', data);
}));
router.get('/activity-feed/live',auth,authorize('admin','coordinator'),asyncHandler(async(req,res)=>{
 const data=await model.listActivityFeed();return sendResponse(res,StatusCodes.OK,'Live activity fetched',data);
}));
router.get('/analytics/live',auth,authorize('admin','coordinator'),asyncHandler(async(req,res)=>sendResponse(res,StatusCodes.OK,'Live analytics fetched',await model.getLiveAnalytics())));

router.post('/', auth, authorize('admin', 'coordinator'), validate(createSchema), asyncHandler(async (req, res) => {
  const data = await model.createNotification(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Notification created', data);
}));

router.post('/:notificationId/read', auth, validate(idSchema), asyncHandler(async (req, res) => {
  const data = await model.markRead(Number(req.params.notificationId), req.user.id);
  return sendResponse(res, StatusCodes.OK, 'Notification marked read', data);
}));

module.exports = router;
