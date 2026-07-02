import HttpStatus from 'http-status-codes';
import * as TicketService from '../services/ticket.service.js';
import { broadcastTicketStats } from '../utils/websocket.js';

export const createTicket = async (req, res, next) => {
  try {
    const data = await TicketService.createTicket({
      userId: req.user.id,
      ticketData: req.body
    });
    broadcastTicketStats();
    res.status(HttpStatus.CREATED).json({ code: HttpStatus.CREATED, data });
  } catch (error) {
    next(error);
  }
};

export const getAllTickets = async (req, res, next) => {
  try {
    const { pageSize = 10, pageNumber = 1, searchTerm = '', ...filters } = req.query;
    const limit = parseInt(pageSize, 10);
    const offset = (parseInt(pageNumber, 10) - 1) * limit;

    const { tickets, totalCount } = await TicketService.getAllTickets({
      limit,
      offset,
      search: searchTerm,
      filters
    });

    res.status(HttpStatus.OK).json({
      code: HttpStatus.OK,
      data: {
        tickets,
        pagination: {
          totalItems: totalCount,
          totalPages: Math.ceil(totalCount / limit),
          currentPage: parseInt(pageNumber, 10),
          pageSize: limit
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (req, res, next) => {
  try {
    const data = await TicketService.getTicketById(req.params.id);
    res.status(HttpStatus.OK).json({ code: HttpStatus.OK, data });
  } catch (error) {
    next(error);
  }
};

export const updateTicket = async (req, res, next) => {
  try {
    const data = await TicketService.updateTicket(req.params.id, req.body);
    broadcastTicketStats();
    res.status(HttpStatus.OK).json({ code: HttpStatus.OK, data });
  } catch (error) {
    next(error);
  }
};

export const deleteTicket = async (req, res, next) => {
  try {
    await TicketService.deleteTicket(req.params.id);
    broadcastTicketStats();
    res.status(HttpStatus.OK).json({ code: HttpStatus.OK, message: 'Deleted' });
  } catch (error) {
    next(error);
  }
};

export const assignTicketToEngineer = async (req, res, next) => {
  try {
    const data = await TicketService.assignTicketToEngineer(req.params.id, req.body.engineerId);
    broadcastTicketStats();
    res.status(HttpStatus.OK).json({ code: HttpStatus.OK, data });
  } catch (error) {
    next(error);
  }
};

export const getTicketsRaisedByUser = async (req, res, next) => {
  try {
    const data = await TicketService.getTicketsByUserId(req.user.id);
    res.status(HttpStatus.OK).json({ code: HttpStatus.OK, data });
  } catch (error) {
    next(error);
  }
};

export const getTicketsAssignedToUser = async (req, res, next) => {
  try {
    const data = await TicketService.getTicketsByEngineerId(req.user.id);
    res.status(HttpStatus.OK).json({ code: HttpStatus.OK, data });
  } catch (error) {
    next(error);
  }
};