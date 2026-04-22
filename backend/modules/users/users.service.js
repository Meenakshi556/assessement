const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { StatusCodes } = require('http-status-codes');
const usersModel = require('./users.model');
const ApiError = require('../../common/utils/ApiError');

const getUsers = async () => usersModel.listUsers();

const generateTemporaryPassword = () => {
  const randomPart = crypto.randomBytes(6).toString('base64url');
  return `Temp#${randomPart}9`;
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

module.exports = { getUsers, resetPassword };
