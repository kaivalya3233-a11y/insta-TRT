import express from 'express';
import * as AuthController from '../controllers/auth.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

//route to login a user
router.post('/login', AuthController.login);

//route to register a user
router.post('/register', AuthController.register);

//route to get forgot password link
router.post('/forgot', AuthController.forgotPassword);

//route to reset password
router.post('/reset', AuthController.resetPassword);

//route to get user details
router.get('/me', userAuth, AuthController.getMe);

//route to change password by validating existing password
router.post('/change', userAuth, AuthController.changePassword);

export default router;
