const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { StatusCodes } = require('http-status-codes');
const usersModel = require('./users.model');
const authModel = require('../auth/auth.model');
const ApiError = require('../../common/utils/ApiError');

const getUsers = async () => usersModel.listUsers();
const getStudents = async (query) => usersModel.listStudents(query);
const getRecruiters = async (query) => usersModel.listRecruiters(query);

const generateTemporaryPassword = () => {
  const randomPart = crypto.randomBytes(6).toString('base64url');
  return `Temp#${randomPart}9`;
};

const ensureEmailAvailable = async (email) => {
  const existing = await authModel.findByEmail(email);
  if (existing) {
    throw new ApiError(StatusCodes.CONFLICT, 'Email already registered');
  }
};

const ensureRegistrationNumberAvailable = async (registrationNumber) => {
  const existing = await usersModel.findStudentByRegistrationNumber(registrationNumber);
  if (existing) {
    throw new ApiError(StatusCodes.CONFLICT, 'Registration number already registered');
  }
};

const ensureRecruiterEmailAvailable = async (email, recruiterId) => {
  const existing = await authModel.findByEmail(email);
  if (!existing) return;

  const recruiter = await usersModel.findRecruiterById(recruiterId);
  if (!recruiter || Number(existing.id) !== Number(recruiter.user_id)) {
    throw new ApiError(StatusCodes.CONFLICT, 'Email already registered');
  }
};

const createStudent = async (payload) => {
  await ensureEmailAvailable(payload.email);
  await ensureRegistrationNumberAvailable(payload.registration_number);
  const temporaryPassword = generateTemporaryPassword();
  const password_hash = await bcrypt.hash(temporaryPassword, 10);
  const data = await usersModel.createStudentAccount({ ...payload, password_hash });
  return { ...data, temporary_password: temporaryPassword };
};

const createRecruiter = async (payload) => {
  await ensureEmailAvailable(payload.email);
  const temporaryPassword = generateTemporaryPassword();
  const password_hash = await bcrypt.hash(temporaryPassword, 10);
  const data = await usersModel.createRecruiterAccount({ ...payload, password_hash });
  return { ...data, temporary_password: temporaryPassword };
};

const updateRecruiter = async (recruiterId, payload) => {
  await ensureRecruiterEmailAvailable(payload.email, recruiterId);
  const data = await usersModel.updateRecruiterAccount(recruiterId, payload);
  if (!data) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Recruiter not found');
  }
  return data;
};

const deleteRecruiter = async (recruiterId) => {
  const data = await usersModel.deleteRecruiterAccount(recruiterId);
  if (!data) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Recruiter not found');
  }
  return data;
};

const resetPassword = async (userId, newPassword, actor) => {
  const user = await usersModel.findUserById(userId);
  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'User not found');
  }

  if (actor?.id === user.id) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Use the normal change-password flow for your own account');
  }

  const temporaryPassword = newPassword || generateTemporaryPassword();
  const passwordHash = await bcrypt.hash(temporaryPassword, 10);
  const updatedUser = await usersModel.updatePasswordHash(userId, passwordHash);

  return {
    user: updatedUser,
    temporary_password: temporaryPassword
  };
};

module.exports = {
  getUsers,
  getStudents,
  getRecruiters,
  createStudent,
  createRecruiter,
  updateRecruiter,
  deleteRecruiter,
  resetPassword
};
