import HttpStatus from 'http-status-codes';
import * as UserService from '../services/user.service.js';

/**** Get all users ****/
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await UserService.getAllUsers();
    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      message: 'Users fetched successfully',
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**** Get a single user by ID ****/
export const getUserById = async (req, res, next) => {
  try {
    const user = await UserService.getUserById(req.params.id);
    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      message: 'User fetched successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**** Add a new user ****/
export const addUser = async (req, res, next) => {
  try {
    const newUser = await UserService.addUser(req.body);
    res.status(HttpStatus.CREATED).json({
      code: HttpStatus.CREATED,
      message: 'User added successfully',
      data: newUser
    });
  } catch (error) {
    next(error);
  }
};

/**** Update a user by ID ****/
export const updateUserById = async (req, res, next) => {
  try {
    const updatedUser = await UserService.updateUserById(req.params.id, req.body);
    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

/**** Delete a user by ID ****/
export const deleteUserById = async (req, res, next) => {
  try {
    await UserService.deleteUserById(req.params.id);
    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};


export const addMemberToTeam = async (req, res, next) => {
  try {
    const result = await UserService.addMemberToTeam(req.body);
    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      message: 'Member added to team successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};