import { WebSocketServer } from 'ws';
import * as TicketService from '../services/ticket.service.js';
import * as MessageService from '../services/message.service.js';
import logger from '../config/logger.js';

let wss;
const ticketRooms = new Map();

export const initializeWebSocket = (server) => {
  if (!server) {
    logger.error('HTTP Server instance is required to initialize WebSocket.');
    return;
  }
  
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    logger.info('A new client connected to the WebSocket.');
    sendCurrentTicketStats(ws); 

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        
        if (data.type === 'JOIN_CHAT' && data.ticketId) {
          joinTicketChat(ws, data.ticketId);
        } else if (data.type === 'SEND_MESSAGE' && data.ticketId && data.userId && data.content) {
          handleIncomingChatMessage(data);
        }
      } catch (error) {
        logger.error('Error parsing WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      ticketRooms.forEach((clients) => clients.delete(ws));
    });
  });
};

const sendCurrentTicketStats = async (ws) => {
  try {
    const stats = await TicketService.getTicketStats();
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ type: 'TICKET_STATS_UPDATE', data: stats }));
    }
  } catch (error) {
    logger.error('Error sending initial stats:', error);
  }
};

export const broadcastTicketStats = async () => {
  if (!wss) return;
  const stats = await TicketService.getTicketStats();
  const message = JSON.stringify({ type: 'TICKET_STATS_UPDATE', data: stats });
  wss.clients.forEach(client => {
    if (client.readyState === client.OPEN) client.send(message);
  });
};

const joinTicketChat = (ws, ticketId) => {
  if (!ticketRooms.has(ticketId)) ticketRooms.set(ticketId, new Set());
  ticketRooms.get(ticketId).add(ws);
  logger.info(`Client joined chat for ticket ID: ${ticketId}`);
};

const handleIncomingChatMessage = async (data) => {
  try {
    // FIX: Mapping the Postman keys to the Service keys
    const newMessage = await MessageService.createMessage({
      ticketId: data.ticketId,
      userId: data.userId, // This matches the key in your Postman screenshot
      content: data.content,
    });

    broadcastChatMessage(data.ticketId, newMessage);
  } catch (error) {
    // This will now print the EXACT reason (e.g., Foreign Key violation) in your terminal
    logger.error(`DATABASE SAVE ERROR: ${error.message}`);
  }
};

export const broadcastChatMessage = (ticketId, messageData) => {
  if (!wss || !ticketRooms.has(ticketId)) return;
  const broadcastData = JSON.stringify({ type: 'NEW_CHAT_MESSAGE', data: messageData });
  ticketRooms.get(ticketId).forEach(client => {
    if (client.readyState === client.OPEN) client.send(broadcastData);
  });
};