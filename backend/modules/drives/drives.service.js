const { StatusCodes } = require('http-status-codes');
const model = require('./drives.model');
const ApiError = require('../../common/utils/ApiError');

const listDrives = (query,user) => model.listDrives(query,user,false);
const publicDrives = (query) => model.listDrives(query,null,true);
const createDrive = async (payload,user) => {
  if(user.role==='recruiter') payload.recruiter_id=await model.findRecruiterId(user.id);
  const drive=await model.createDrive(payload,user.id);
  await model.createActivity(user.id,'drive_created',drive.id,{visibility:drive.visibility_status});
  await model.notifyRecruiter(drive.recruiter_id,drive);
  return drive;
};
const updateDrive=async(id,payload,user)=>{const drive=await model.updateDrive(id,payload,user);if(!drive)throw new ApiError(StatusCodes.NOT_FOUND,'Drive not found');await model.createActivity(user.id,`drive_${drive.visibility_status}`,id);await model.notifyRecruiter(drive.recruiter_id,drive);return drive;};
const deleteDrive=async(id,user)=>{await model.createActivity(user.id,'drive_deleted',id);await model.deleteDrive(id);return{id};};
const publishResults=async id=>{const d=await model.setResultsPublished(id,true);if(!d)throw new ApiError(404,'Drive not found');return d;};
const hideResults=async id=>{const d=await model.setResultsPublished(id,false);if(!d)throw new ApiError(404,'Drive not found');return d;};
const setVisibility=async(id,value,user)=>{const d=await model.setVisibility(id,value);if(!d)throw new ApiError(404,'Drive not found');await model.createActivity(user.id,`drive_${value}`,id);return d;};
const candidateResults=async userId=>{const rows=await model.listCandidateResults(userId);const ok=rows.some(r=>r.results_published);return{results_published:ok,results:ok?rows.filter(r=>r.results_published):[]};};
module.exports={listDrives,publicDrives,createDrive,updateDrive,deleteDrive,publishResults,hideResults,setVisibility,candidateResults};
