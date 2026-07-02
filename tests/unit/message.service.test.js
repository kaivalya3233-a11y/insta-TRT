import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as messageService from '../../src/services/message.service.js';

// Mock dependencies - need to provide both Message and User
vi.mock('../../src/models/index.js', () => ({
  default: {
    Message: {
      create: vi.fn(),
      findByPk: vi.fn(),
      findAll: vi.fn(),
    },
    User: {
      findByPk: vi.fn(),
    }
  }
}));

describe('💬 MESSAGE SERVICE TESTS', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ✅ TEST 1: Create New Message
  it('should create a new message and return with sender details', async () => {
    const messageData = {
      ticketId: 1,
      userId: 10,
      content: 'I have a problem with login'
    };

    const mockNewMessage = {
      id: 1,
      ...messageData
    };

    const mockMessageWithSender = {
      id: 1,
      ticket_id: 1,
      user_id: 10,
      content: 'I have a problem with login',
      sender: {
        id: 10,
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        role: 'user'
      },
      createdAt: new Date()
    };

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.create.mockResolvedValue(mockNewMessage);
    Message.findByPk.mockResolvedValue(mockMessageWithSender);

    const result = await messageService.createMessage(messageData);

    expect(result.id).toBe(1);
    expect(result.content).toBe('I have a problem with login');
    expect(result.sender.first_name).toBe('John');
  });

  // ✅ TEST 2: Create Message - Returns Sender Info
  it('should include sender user details in the message', async () => {
    const messageData = {
      ticketId: 1,
      userId: 20,
      content: 'Message from engineer'
    };

    const mockNewMessage = { id: 2, ...messageData };
    const mockMessageWithSender = {
      id: 2,
      ticket_id: 1,
      user_id: 20,
      content: 'Message from engineer',
      sender: {
        id: 20,
        first_name: 'Sarah',
        last_name: 'Engineer',
        email: 'sarah@example.com',
        role: 'engineer'
      }
    };

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.create.mockResolvedValue(mockNewMessage);
    Message.findByPk.mockResolvedValue(mockMessageWithSender);

    const result = await messageService.createMessage(messageData);

    expect(result.sender).toBeDefined();
    expect(result.sender.role).toBe('engineer');
    expect(result.sender.id).toBe(20);
  });

  // ✅ TEST 3: Get Messages By Ticket ID
  it('should retrieve all messages for a specific ticket', async () => {
    const mockMessages = [
      {
        id: 1,
        ticket_id: 1,
        content: 'First message',
        sender: { id: 10, first_name: 'John', email: 'john@example.com' },
        createdAt: new Date('2024-01-01')
      },
      {
        id: 2,
        ticket_id: 1,
        content: 'Second message',
        sender: { id: 20, first_name: 'Sarah', email: 'sarah@example.com' },
        createdAt: new Date('2024-01-02')
      }
    ];

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.findAll.mockResolvedValue(mockMessages);

    const result = await messageService.getMessagesByTicketId(1);

    expect(result).toHaveLength(2);
    expect(result[0].content).toBe('First message');
    expect(result[1].content).toBe('Second message');
  });

  // ✅ TEST 4: Get Messages Ordered Chronologically
  it('should return messages ordered by creation date (oldest first)', async () => {
    const mockMessages = [
      {
        id: 1,
        content: 'Message 1',
        createdAt: new Date('2024-01-01T10:00:00')
      },
      {
        id: 2,
        content: 'Message 2',
        createdAt: new Date('2024-01-01T11:00:00')
      },
      {
        id: 3,
        content: 'Message 3',
        createdAt: new Date('2024-01-01T12:00:00')
      }
    ];

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.findAll.mockResolvedValue(mockMessages);

    const result = await messageService.getMessagesByTicketId(1);

    expect(result[0].id).toBe(1);
    expect(result[1].id).toBe(2);
    expect(result[2].id).toBe(3);
  });

  // ✅ TEST 5: Get Messages - Empty Ticket
  it('should return empty array for ticket with no messages', async () => {
    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.findAll.mockResolvedValue([]);

    const result = await messageService.getMessagesByTicketId(999);

    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  // ✅ TEST 6: Get Messages - Multiple Senders
  it('should handle messages from multiple senders', async () => {
    const mockMessages = [
      {
        id: 1,
        content: 'From user',
        sender: { id: 10, first_name: 'John', role: 'user' }
      },
      {
        id: 2,
        content: 'From engineer',
        sender: { id: 20, first_name: 'Sarah', role: 'engineer' }
      },
      {
        id: 3,
        content: 'From user again',
        sender: { id: 10, first_name: 'John', role: 'user' }
      }
    ];

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.findAll.mockResolvedValue(mockMessages);

    const result = await messageService.getMessagesByTicketId(1);

    expect(result).toHaveLength(3);
    expect(result[0].sender.role).toBe('user');
    expect(result[1].sender.role).toBe('engineer');
    expect(result[2].sender.role).toBe('user');
  });

  // ✅ TEST 7: Message Content Preserved
  it('should preserve full message content', async () => {
    const longMessage = 'This is a detailed problem description with multiple lines.\nI tried:\n1. Restarting the app\n2. Clearing cache\n3. Reinstalling';

    const mockMsgObj = {
      id: 1,
      ticket_id: 1,
      content: longMessage,
      sender: { id: 10, first_name: 'John', email: 'john@example.com' }
    };

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.create.mockResolvedValue(mockMsgObj);
    Message.findByPk.mockResolvedValue(mockMsgObj);

    const result = await messageService.createMessage({
      ticketId: 1,
      userId: 10,
      content: longMessage
    });

    expect(result.content).toBe(longMessage);
    expect(result.content).toContain('multiple lines');
    expect(result.content).toContain('Reinstalling');
  });

  // ✅ TEST 8: Create Message Records in Database
  it('should call Message.create with correct parameters', async () => {
    const messageData = {
      ticketId: 5,
      userId: 15,
      content: 'Test message'
    };

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.create.mockResolvedValue({ id: 1 });
    Message.findByPk.mockResolvedValue({
      id: 1,
      ...messageData,
      sender: { id: 15, first_name: 'Test', email: 'test@example.com' }
    });

    await messageService.createMessage(messageData);

    expect(Message.create).toHaveBeenCalledWith({
      ticket_id: 5,
      user_id: 15,
      content: 'Test message'
    });
  });

  // ✅ TEST 9: Get Messages - Includes All Sender Attributes
  it('should include all necessary sender attributes in messages', async () => {
    const mockMessages = [
      {
        id: 1,
        content: 'Test',
        sender: {
          id: 10,
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@example.com',
          role: 'user'
        }
      }
    ];

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.findAll.mockResolvedValue(mockMessages);

    const result = await messageService.getMessagesByTicketId(1);

    const sender = result[0].sender;
    expect(sender.id).toBeDefined();
    expect(sender.first_name).toBeDefined();
    expect(sender.last_name).toBeDefined();
    expect(sender.email).toBeDefined();
    expect(sender.role).toBeDefined();
  });

  // ✅ TEST 10: Create Message - Returns Message with Timestamp
  it('should return message with creation timestamp', async () => {
    const now = new Date();
    const mockNewMessage = {
      id: 1,
      ticket_id: 1,
      user_id: 10,
      content: 'Test'
    };

    const mockMessageWithTimestamp = {
      ...mockNewMessage,
      createdAt: now,
      sender: { id: 10, first_name: 'John', email: 'john@example.com', role: 'user' }
    };

    const module = await import('../../src/models/index.js');
    const { Message } = module.default;
    Message.create.mockResolvedValue(mockNewMessage);
    Message.findByPk.mockResolvedValue(mockMessageWithTimestamp);

    const result = await messageService.createMessage({
      ticketId: 1,
      userId: 10,
      content: 'Test'
    });

    expect(result.createdAt).toBeDefined();
    expect(result.createdAt).toEqual(now);
  });

  describe('NEGATIVE MESSAGE SERVICE TESTS', () => {
    it('should throw error when creating message without ticketId', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.create.mockRejectedValue(new Error('ticket_id cannot be null'));

      await expect(messageService.createMessage({
        userId: 10,
        content: 'Test message'
      })).rejects.toThrow('ticket_id cannot be null');
    });

    it('should throw error when creating message without userId', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.create.mockRejectedValue(new Error('user_id cannot be null'));

      await expect(messageService.createMessage({
        ticketId: 1,
        content: 'Test message'
      })).rejects.toThrow('user_id cannot be null');
    });

    it('should throw error when creating message without content', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.create.mockRejectedValue(new Error('content cannot be null'));

      await expect(messageService.createMessage({
        ticketId: 1,
        userId: 10
      })).rejects.toThrow('content cannot be null');
    });

    it('should throw error when creating message with empty content', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.create.mockRejectedValue(new Error('content cannot be empty'));

      await expect(messageService.createMessage({
        ticketId: 1,
        userId: 10,
        content: ''
      })).rejects.toThrow('content cannot be empty');
    });

    it('should throw error when Message.create fails', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.create.mockRejectedValue(new Error('Database error'));

      await expect(messageService.createMessage({
        ticketId: 1,
        userId: 10,
        content: 'Test message'
      })).rejects.toThrow('Database error');
    });

    it('should return null when created message cannot be fetched', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.create.mockResolvedValue({ id: 1 });
      Message.findByPk.mockResolvedValue(null);

      const result = await messageService.createMessage({
        ticketId: 1,
        userId: 10,
        content: 'Test message'
      });

      expect(result).toBeNull();
    });

    it('should throw error when getting messages without ticketId', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.findAll.mockRejectedValue(new Error('ticket_id is required'));

      await expect(messageService.getMessagesByTicketId(undefined))
        .rejects.toThrow('ticket_id is required');
    });

    it('should throw error when Message.findAll fails', async () => {
      const module = await import('../../src/models/index.js');
      const { Message } = module.default;
      Message.findAll.mockRejectedValue(new Error('Database error'));

      await expect(messageService.getMessagesByTicketId(1))
        .rejects.toThrow('Database error');
    });
  });
});
