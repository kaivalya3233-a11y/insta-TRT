import models from '../models/index.js';
import sequelize from '../config/database.js';
import { Op } from 'sequelize';

const { Ticket, User } = models;

/**
 * Fetches ticket counts for dashboard statistics.
 * Uses direct sequelize instance to avoid circular dependency issues.
 */
export const getTicketStats = async () => {
  const stats = await Ticket.findOne({
    attributes: [
      [sequelize.literal("COUNT(CASE WHEN status = 'Raised' THEN 1 END)"), 'raised'],
      [sequelize.literal("COUNT(CASE WHEN status = 'In Progress' THEN 1 END)"), 'in_progress'],
      [sequelize.literal(`COUNT(CASE WHEN status = 'Completed' AND DATE("Ticket".resolved_at) = CURRENT_DATE THEN 1 END)`), 'resolved_today'],
      [sequelize.literal("COUNT(CASE WHEN status != 'Completed' AND priority = 'Critical' THEN 1 END)"), 'urgent']
    ],
    raw: true
  });

  return {
    raised: parseInt(stats?.raised, 10) || 0,
    in_progress: parseInt(stats?.in_progress, 10) || 0,
    resolved_today: parseInt(stats?.resolved_today, 10) || 0,
    urgent: parseInt(stats?.urgent, 10) || 0
  };
};

export const createTicket = async ({ userId, ticketData }) => {
  return await Ticket.create({
    subject: ticketData.subject,
    device_type: ticketData.device_type,
    issue_type: ticketData.issue_type,
    description: ticketData.description,
    attachment: ticketData.attachment,
    user_id: userId
  });
};

export const getAllTickets = async ({ limit = 10, offset = 0, search = '', filters = {} }) => {
  const whereCondition = {};
  if (search) {
    whereCondition[Op.or] = [
      { subject: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } }
    ];
  }
  Object.assign(whereCondition, filters);

  const result = await Ticket.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [
      { model: User, as: 'raisedBy', attributes: ['first_name', 'last_name', 'email'] },
      { model: User, as: 'assignedTo', attributes: ['first_name', 'last_name', 'email'] }
    ],
    distinct: true
  });

  return { tickets: result.rows, totalCount: result.count };
};

export const getTicketById = async (id) => {
  const ticket = await Ticket.findByPk(id, {
    include: [
      { model: User, as: 'raisedBy', attributes: ['first_name', 'last_name', 'email'] },
      { model: User, as: 'assignedTo', attributes: ['first_name', 'last_name', 'email'] }
    ]
  });
  if (!ticket) throw new Error('Ticket not found');
  return ticket;
};

export const updateTicket = async (id, updateData) => {
  const [updatedRows] = await Ticket.update(updateData, { where: { id } });
  if (updatedRows === 0) throw new Error('Ticket not found or no changes made');
  return await getTicketById(id);
};

export const deleteTicket = async (id) => {
  const deleted = await Ticket.destroy({ where: { id } });
  if (deleted === 0) throw new Error('Ticket not found');
};

export const assignTicketToEngineer = async (ticketId, engineerId) => {
  const ticket = await Ticket.findByPk(ticketId);
  if (!ticket) throw new Error('Ticket not found');

  const engineer = await User.findByPk(engineerId);
  if (!engineer) throw new Error('Engineer not found');

  await ticket.update({ engineer_id: engineerId, status: 'Assigned' });
  return await getTicketById(ticketId);
};

export const getTicketsByUserId = async (userId) => {
  return await Ticket.findAll({
    where: { user_id: userId },
    include: [
      { model: User, as: 'raisedBy', attributes: ['first_name', 'last_name', 'email'] },
      { model: User, as: 'assignedTo', attributes: ['first_name', 'last_name', 'email'] }
    ]
  });
};

export const getTicketsByEngineerId = async (engineerId) => {
  return await Ticket.findAll({
    where: { engineer_id: engineerId },
    include: [
      { model: User, as: 'raisedBy', attributes: ['first_name', 'last_name', 'email'] },
      { model: User, as: 'assignedTo', attributes: ['first_name', 'last_name', 'email'] }
    ]
  });
};