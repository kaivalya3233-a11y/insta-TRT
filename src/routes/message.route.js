// src/routes/message.route.js
import express from 'express';
import * as MessageController from '../controllers/message.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

/**** Route to get all messages for a specific ticket ****/
router.get('/:id', userAuth, MessageController.getTicketMessages); 

export default router;