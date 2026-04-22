const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');
const ApiError = require('../../common/utils/ApiError');
const env = require('../../common/config/env');
const authModel = require('./auth.model');
const patientsModel = require('../patients/patients.model');

const register = async (payload) => {
  const existing = await authModel.findByEmail(payload.email);
  if (existing) {
    throw new ApiError(StatusCodes.CONFLICT, 'Email already registered');
  }

  const password_hash = await bcrypt.hash(payload.password, 10);
  const user = await authModel.createUser({ ...payload, password_hash });

  if (user.role_name === 'patient') {
    await patientsModel.ensurePatientProfile(user.id);
  }

  return user;
};

const login = async ({ email, password }) => {
  const user = await authModel.findByEmail(email);
  if (!user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid credentials');
  }

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid credentials');
  }

  if (user.role_name === 'patient') {
    await patientsModel.ensurePatientProfile(user.id);
  }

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
      phone: user.phone
    }
  };
};

module.exports = { register, login };
