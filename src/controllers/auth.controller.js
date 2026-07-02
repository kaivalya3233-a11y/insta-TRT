import HttpStatus from 'http-status-codes';
import * as AuthService from '../services/auth.service.js';

// Registration
export const register = async (req, res, next) => {
  try {
    // Pass body and avatarPath to service
    const { user, token } = await AuthService.register(req.body);

    res.status(HttpStatus.CREATED).json({
      code: HttpStatus.CREATED,
      message: 'User registered successfully',
      data: { user, token }
    });
  } catch (error) {
    next(error);
  }
};

// Login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await AuthService.login(email, password);

    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      message: 'Login successful',
      data: { user, token }
    });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await AuthService.getUserProfile(req.user.id);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const updated = await AuthService.updateUserProfile(req.user.id, req.body);
    res.status(200).json({ user: updated });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    await AuthService.changePassword(userId, currentPassword, newPassword);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    await AuthService.forgotPassword(req.body.email);
    res.json({ message: 'Password reset email sent' });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const result = await AuthService.resetPassword(token, password);
    res.json(result);
  } catch (err) {
    next(err);
  }
};


export const getMe = async (req, res, next) => {
  try {
    const user = await AuthService.getUserProfile(req.user.id);
    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      message: 'User profile retrieved successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};
