import models from '../models/index.js';
const { Message, User } = models;

/**
 * Saves a new chat message and retrieves it with sender details.
 */
export const createMessage = async ({ ticketId, userId, content }) => {
  // 1. Create the message in database
  const newMessage = await Message.create({
    ticket_id: ticketId,
    user_id: userId,
    content: content,
  });
  
  // 2. Fetch with associations for the WebSocket broadcast
  const messageWithSender = await Message.findByPk(newMessage.id, {
    include: [{ 
      model: User, 
      as: 'sender', 
      attributes: ['id', 'first_name', 'last_name', 'email', 'role'] 
    }],
  });
  
  return messageWithSender;
};

export const getMessagesByTicketId = async (ticketId) => {
  return await Message.findAll({
    where: { ticket_id: ticketId },
    include: [{ 
      model: User, 
      as: 'sender', 
      attributes: ['id', 'first_name', 'last_name', 'email', 'role'] 
    }],
    order: [['createdAt', 'ASC']],
  });
};