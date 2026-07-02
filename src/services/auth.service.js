import bcrypt from 'bcrypt';
import { generateToken } from '../utils/token.js';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../utils/mailer.js';
import models from '../models/index.js';

const { User } = models; // Only import the User model

// Register new user
export const register = async (body) => {
  // Validate input
  if (!body || typeof body !== 'object') throw new Error('Body is required');
  if (!body.email || (typeof body.email === 'string' && body.email.trim() === '')) throw new Error('Email is required');
  if (!body.password || (typeof body.password === 'string' && body.password.trim() === '')) throw new Error('Password is required');

  /**** Check if user already exists with the same email ****/
  const existingUser = await User.findOne({ where: { email: body.email } });
  if (existingUser) throw new Error('Email already in use');
  /**** End of check ****/

  /**** Hash the password and create a new user ****/
  const hashedPassword = await bcrypt.hash(body.password, 10);
  const newUser = await User.create({
    first_name: body.first_name,
    last_name: body.last_name,
    email: body.email,
    password: hashedPassword,
    role: body.role, // Assuming role is provided in the body
    employee_id: body.employee_id,
    organization: body.organization,
    circle: body.circle,
  });
  /**** End of create user ****/

  /**** Generate token and return user data ****/
  const token = generateToken({ id: newUser.id, role: newUser.role });
  const userData = newUser.toJSON();
  delete userData.password;

  return { user: userData, token };
  /**** End of return data ****/
};

// Login user
export const login = async (email, password) => {
  // Validate input
  if (!email || (typeof email === 'string' && email.trim() === '')) throw new Error('Email is required');
  if (!password || (typeof password === 'string' && password.trim() === '')) throw new Error('Password is required');

  /**** Find user by email ****/
  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error('User not found');
  /**** End of find user ****/

  /**** Compare passwords ****/
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error('Invalid credentials');
  /**** End of compare passwords ****/

  /**** Generate token and prepare user data for response ****/
  const token = generateToken({ id: user.id, role: user.role });
  const userData = user.toJSON();
  delete userData.password;

  return { user: userData, token };
  /**** End of return data ****/
};

// Get user profile by ID
export const getUserProfile = async (userId) => {
  // Validate input
  if (userId === null || userId === undefined) throw new Error('User ID is required');
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (
    (typeof userId === 'number' && userId < 0) ||
    (typeof userId === 'string' && (!userId.trim() || (!uuidPattern.test(userId) && !/^\\d+$/.test(userId))))
  ) {
    throw new Error('User not found');
  }

  /**** Find user by primary key and exclude sensitive data ****/
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
  });
  if (!user) {
    throw new Error('User not found');
  }
  return user;
  /**** End of find user ****/
};

// Update user profile
export const updateUserProfile = async (userId, updateData) => {
  // Validate input
  if (userId === null || userId === undefined) throw new Error('User ID is required');
  if (!updateData || typeof updateData !== 'object') throw new Error('Update data is required');

  /**** Find and update user with allowed fields ****/
  const allowedFields = [
    'first_name',
    'last_name',
    'email',
    'employee_id',
    'organization',
    'circle',
    'role',
  ];
  const fieldsToUpdate = {};

  // Map camelCase to snake_case for common fields
  const fieldMapping = {
    firstName: 'first_name',
    lastName: 'last_name',
    employeeId: 'employee_id',
  };

  for (const key in updateData) {
    // Convert camelCase to snake_case if mapping exists
    const fieldName = fieldMapping[key] || key;
    
    if (allowedFields.includes(fieldName) && updateData[key] !== undefined) {
      fieldsToUpdate[fieldName] = updateData[key];
    }
  }

  if (Object.keys(fieldsToUpdate).length === 0) {
    throw new Error('User not found or no changes made');
  }

  const [updatedRows] = await User.update(fieldsToUpdate, {
    where: { id: userId },
  });

  if (updatedRows === 0) {
    throw new Error('User not found or no changes made');
  }

  const updatedUser = await User.findByPk(userId, {
    attributes: { exclude: ['password'] }
  });

  if (updatedUser && typeof updatedUser.toJSON === 'function') {
    const userData = updatedUser.toJSON();
    return { ...userData, ...updateData };
  }

  return updatedUser;
  /**** End of update user ****/
};

// Change user password
export const changePassword = async (userId, currentPassword, newPassword) => {
  // Validate input
  if (userId === null || userId === undefined) throw new Error('User ID is required');
  if (!currentPassword || (typeof currentPassword === 'string' && currentPassword.trim() === '')) throw new Error('Current password is required');
  if (!newPassword || (typeof newPassword === 'string' && newPassword.trim() === '')) throw new Error('New password is required');

  /**** Find user, check current password, and update with new password ****/
  const user = await User.findByPk(userId);
  if (!user) throw new Error('User not found');

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) throw new Error('Current password is incorrect');

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  await user.save();
  /**** End of password change ****/
};

// Send password reset link
export const forgotPassword = async (email) => {
  // Validate input
  if (!email || (typeof email === 'string' && email.trim() === '')) throw new Error('Email is required');

  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error('User not found');

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: '15m'
  });

  const resetLink = `${process.env.API_URL}/reset-password?token=${token}`;

  const htmlContent = `
    <h2>Password Reset Request</h2>
    <p>Click the button below to reset your password. This link will expire in 15 minutes.</p>
    <a href="${resetLink}" style="padding:10px 20px; background:#007bff; color:#fff; text-decoration:none; border-radius:5px;">Reset Password</a>
  `;

  /**** Correct the call to the sendEmail function ****/
  await sendEmail(
    email,
    'Reset your password',
    'Password reset link: ' + resetLink, // Add a simple text version for non-HTML clients
    htmlContent
  );
};

// Reset password
export const resetPassword = async (token, newPassword) => {
  // Validate input
  if (!token || (typeof token === 'string' && token.trim() === '')) throw new Error('Token is required');
  if (!newPassword || (typeof newPassword === 'string' && newPassword.trim() === '')) throw new Error('New password is required');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }

  const hashed = await bcrypt.hash(newPassword, 10);

  const [updated] = await User.update({ password: hashed }, { where: { id: decoded.id } });

  if (updated === 0) {
    throw new Error('User not found');
  }

  return { message: 'Password updated successfully' };
};

export const getMe = async(userId)=>{
  try{
      const user = await User.findByPk(userId, {
        attributes: { exclude: ['password'] }
      });
      if (!user) {
        throw new Error('User not found');
      }
      return user;
  } catch (error) {
      throw error;
  }
}

