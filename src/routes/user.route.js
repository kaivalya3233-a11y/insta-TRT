import express from 'express';
import * as userController from '../controllers/user.controller.js';
import { newUserValidator } from '../validators/user.validator.js';
import { userAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

//route to get all users
router.get('', userController.getAllUsers);

//route to create a new user
router.post('', newUserValidator, userController.addUser);

//route to get a single user by their user id
router.get('/:id', userAuth, userController.getUserById);

//route to update a single user by their user id
router.put('/:id', userAuth, userController.updateUserById);

//route to delete a single user by their user id
router.delete('/:id', userAuth, userController.deleteUserById);

router.post('/member', userController.addMemberToTeam);

export default router;
