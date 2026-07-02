import models from '../models/index.js';
import bcrypt from 'bcrypt';

const { User } = models;
const DEFAULT_PASSWORD = '123456';

/**** Get all users from the database ****/
export const getAllUsers = async () => {
  /**** Exclude password and fetch all users ****/
  const users = await User.findAll({
    attributes: { exclude: ['password'] }
  });
  return users;
};

/**** Get a single user by ID ****/
export const getUserById = async (id) => {
  /**** Find user by primary key and exclude password ****/
  const user = await User.findByPk(id, {
    attributes: { exclude: ['password'] }
  });
  if (!user) throw new Error('User not found');
  return user;
};

/**** Add a new user with a default hashed password ****/
export const addUser = async (userData) => {
  if (!userData || typeof userData !== 'object') throw new Error('User data is required');
  if (!userData.email || (typeof userData.email === 'string' && userData.email.trim() === '')) throw new Error('Email is required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) throw new Error('Invalid email format');

  /**** Check for existing user ****/
  const existingUser = await User.findOne({ where: { email: userData.email } });
  if (existingUser) throw new Error('Email already in use');

  /**** Hash the default password ****/
  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  /**** Create the new user with hashed password ****/
  const newUser = await User.create({
    ...userData,
    password: hashedPassword,
  });

  /**** Remove password from the returned object ****/
  const userResponse = newUser.toJSON();
  delete userResponse.password;
  return userResponse;
};

/**** Update a user by ID ****/
export const updateUserById = async (id, updateData) => {
  /**** Validate input ****/
  if (id === null || id === undefined) throw new Error('User ID is required');
  if (!updateData || typeof updateData !== 'object') throw new Error('Update data is required');
  if (Object.keys(updateData).length === 0) throw new Error('User not found or no changes made');

  /**** Update the user with provided data ****/
  const [updatedRows] = await User.update(updateData, {
    where: { id: id },
    individualHooks: true,
  });

  if (updatedRows === 0) {
    throw new Error('User not found or no changes made');
  }

  /**** Find and return the updated user ****/
  const updatedUser = await User.findByPk(id, {
    attributes: { exclude: ['password'] }
  });
  return updatedUser;
};

/**** Delete a user by ID ****/
export const deleteUserById = async (id) => {
  /**** Validate input ****/
  if (id === null || id === undefined) throw new Error('User ID is required');
  if (typeof id === 'number' && id < 0) throw new Error('User not found');
  if (typeof id === 'string' && (!id.trim() || isNaN(id))) throw new Error('User not found');

  /**** Check if the user exists before attempting to delete ****/
  const user = await User.findByPk(id);
  if (!user) {
    throw new Error('User not found');
  }

  /**** Delete the user ****/
  await user.destroy();
  return { message: 'User deleted successfully' };
};


export const addMemberToTeam = async (memberData) => {
  try {
    if (!memberData || typeof memberData !== 'object') throw new Error('Member data is required');
    if (!memberData.email || (typeof memberData.email === 'string' && memberData.email.trim() === '')) throw new Error('Email is required');
    memberData.role = 'engineer';
    const existingUser = await User.findOne({ where: { email: memberData.email } });
    if (existingUser) throw new Error('Email already in use');
    const plainPassword = memberData.password || DEFAULT_PASSWORD;
    memberData.password = await bcrypt.hash(plainPassword, 10);
    const newMember = await User.create(memberData);
    return newMember;
  } catch (error) {
    throw new Error(error.message);
  }
};
