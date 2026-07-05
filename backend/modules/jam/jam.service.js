const model = require('./jam.model');

const listSchedules = (query) => model.listSchedules(query);
const createSchedule = (payload, actor) => model.upsertSchedule({ ...payload, created_by_user_id: actor.id });
const markAttendance = (payload, actor) => model.markAttendance({ ...payload, evaluator_user_id: actor.id });

module.exports = { listSchedules, createSchedule, markAttendance };
