// src/controllers/message.controller.js
import HttpStatus from 'http-status-codes';
import * as MessageService from '../services/message.service.js';

/**
 * Get all messages for a single ticket by ID.
 */
export const getTicketMessages = async (req, res, next) => {
    try {
        const messages = await MessageService.getMessagesByTicketId(req.params.id);
        res.status(HttpStatus.OK).json({
            code: HttpStatus.OK,
            message: 'Messages fetched successfully',
            data: messages,
        });
    } catch (error) {
        next(error);
    }
};