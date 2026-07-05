const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');
const ApiError = require('../../common/utils/ApiError');
const env = require('../../common/config/env');
const authModel = require('./auth.model');
const usersModel = require('../users/users.model');

const createSession = (user) => {
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role_name, full_name: user.full_name },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return {
    token,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role_name: user.role_name,
      phone: user.phone,
      must_change_password: user.must_change_password
    }
  };
};

const register = async (payload) => {
  const existing = await authModel.findByEmail(payload.email);
  if (existing) {
    throw new ApiError(StatusCodes.CONFLICT, 'Email already registered');
  }

  const password_hash = await bcrypt.hash(payload.password, 10);
  let user;

  if (payload.role_name === 'student') {
    const existingRegistration = await usersModel.findStudentByRegistrationNumber(payload.registration_number);
    if (existingRegistration) {
      throw new ApiError(StatusCodes.CONFLICT, 'Registration number already registered');
    }

    const data = await usersModel.createStudentAccount({
      ...payload,
      college_name: payload.college_name || payload.college,
      academic_year: payload.academic_year || payload.year,
      password_hash,
      must_change_password: false
    });
    user = data.user;
  } else {
    user = await authModel.createUser({ ...payload, password_hash });
  }

  return createSession(user);
};

const login = async ({ email, password }) => {
  const user = await authModel.findByEmail(email);
  if (!user || !user.is_active) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid credentials');
  }

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid credentials');
  }

  return createSession(user);
};

const changePassword = async (userId, { current_password, new_password }) => {
  const account = await authModel.findById(userId);
  if (!account) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'User not found');
  }

  const ok = await bcrypt.compare(current_password, account.password_hash);
  if (!ok) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Current password is incorrect');
  }

  if (current_password === new_password) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'New password must be different from current password');
  }

  const password_hash = await bcrypt.hash(new_password, 10);
  const updated = await authModel.updatePasswordHash(userId, password_hash);
  return createSession(updated);
};

module.exports = { register, login, changePassword };
