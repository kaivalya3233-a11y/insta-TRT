import express from 'express';
import * as TicketController from '../controllers/ticket.controller.js';
import { userAuth, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

/****
 * * Routes for users to manage their own tickets
 * ****/

/**** Route to create a new ticket ****/
router.post('/', TicketController.createTicket);

/**** Route to get all tickets raised by the authenticated user ****/
router.get('/my-raised', TicketController.getTicketsRaisedByUser);

/**** Route to get all tickets assigned to the authenticated user ****/
router.get('/my-assigned', TicketController.getTicketsAssignedToUser);

/****
 * * Routes for administration
 * Requires 'admin' or 'engineer' role
 * ****/

/**** Route to get all tickets (for admins/engineers) ****/
router.get('/', authorize(['admin', 'engineer']), TicketController.getAllTickets);

/**** Route to get a single ticket by ID ****/
router.get('/:id', authorize(['admin', 'engineer']), TicketController.getTicketById);

/**** Route to update a ticket by ID ****/
router.put('/:id', authorize(['admin', 'engineer']), TicketController.updateTicket);

/**** Route to delete a ticket by ID ****/
router.delete('/:id', authorize(['admin']), TicketController.deleteTicket);

/**** Route to assign a ticket to an engineer ****/
router.post('/assign/:id', authorize(['admin']), TicketController.assignTicketToEngineer);

export default router;