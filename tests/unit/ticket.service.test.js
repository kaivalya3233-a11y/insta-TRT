import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as ticketService from '../../src/services/ticket.service.js';

// Mock dependencies
vi.mock('../../src/models/index.js', () => ({
  default: {
    Ticket: {
      findOne: vi.fn(),
      findByPk: vi.fn(),
      findAll: vi.fn(),
      findAndCountAll: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      destroy: vi.fn(),
    },
    User: {
      findByPk: vi.fn(),
    }
  }
}));

vi.mock('../../src/config/database.js', () => ({
  default: {
    literal: vi.fn((str) => str),
  }
}));

describe('🎫 TICKET SERVICE TESTS', () => {

  // ✅ TEST 1: Get Ticket Statistics
  it('should get ticket statistics dashboard data', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    const mockStats = {
      raised: 5,
      in_progress: 3,
      resolved_today: 2,
      urgent: 1
    };

    Ticket.findOne.mockResolvedValue(mockStats);

    const result = await ticketService.getTicketStats();

    expect(result.raised).toBe(5);
    expect(result.in_progress).toBe(3);
    expect(result.resolved_today).toBe(2);
    expect(result.urgent).toBe(1);
  });

  // ✅ TEST 2: Create New Ticket
  it('should create a new support ticket', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    const ticketData = {
      subject: 'Login not working',
      device_type: 'Mobile',
      issue_type: 'Bug',
      description: 'Cannot login to app',
      attachment: 'screenshot.png'
    };

    const mockTicket = {
      id: 1,
      user_id: 10,
      ...ticketData,
      status: 'Raised',
      createdAt: new Date()
    };

    Ticket.create.mockResolvedValue(mockTicket);

    const result = await ticketService.createTicket({
      userId: 10,
      ticketData
    });

    expect(result.id).toBe(1);
    expect(result.subject).toBe('Login not working');
    expect(result.user_id).toBe(10);
  });

  // ✅ TEST 3: Get All Tickets With Pagination
  it('should get all tickets with pagination and search', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    const mockTickets = [
      { id: 1, subject: 'Bug Report', status: 'Raised' },
      { id: 2, subject: 'Feature Request', status: 'In Progress' }
    ];

    Ticket.findAndCountAll.mockResolvedValue({
      rows: mockTickets,
      count: 2
    });

    const result = await ticketService.getAllTickets({
      limit: 10,
      offset: 0,
      search: 'Bug'
    });

    expect(result.tickets).toHaveLength(2);
    expect(result.totalCount).toBe(2);
  });

  // ✅ TEST 4: Get Ticket By ID
  it('should get a specific ticket by ID', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    const mockTicket = {
      id: 1,
      subject: 'Login Issue',
      status: 'In Progress',
      raisedBy: { id: 10, first_name: 'John' },
      assignedTo: { id: 20, first_name: 'Sarah' }
    };

    Ticket.findByPk.mockResolvedValue(mockTicket);

    const result = await ticketService.getTicketById(1);

    expect(result.id).toBe(1);
    expect(result.subject).toBe('Login Issue');
    expect(result.raisedBy.first_name).toBe('John');
  });

  // ✅ TEST 5: Get Ticket By ID - Not Found
  it('should throw error when ticket not found', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    Ticket.findByPk.mockResolvedValue(null);

    await expect(ticketService.getTicketById(999)).rejects.toThrow('Ticket not found');
  });

  // ✅ TEST 6: Update Ticket
  it('should update ticket information', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    const updateData = {
      status: 'Completed',
      priority: 'High'
    };

    Ticket.update.mockResolvedValue([1]);
    const mockUpdatedTicket = {
      id: 1,
      subject: 'Login Issue',
      ...updateData
    };
    Ticket.findByPk.mockResolvedValue(mockUpdatedTicket);

    const result = await ticketService.updateTicket(1, updateData);

    expect(result.status).toBe('Completed');
    expect(result.priority).toBe('High');
  });

  // ✅ TEST 7: Update Ticket - Not Found
  it('should throw error when updating non-existent ticket', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    Ticket.update.mockResolvedValue([0]);

    await expect(ticketService.updateTicket(999, { status: 'Completed' }))
      .rejects.toThrow('Ticket not found or no changes made');
  });

  // ✅ TEST 8: Delete Ticket
  it('should delete a ticket', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    Ticket.destroy.mockResolvedValue(1);

    const result = await ticketService.deleteTicket(1);

    expect(result).toBeUndefined();
  });

  // ✅ TEST 9: Delete Ticket - Not Found
  it('should throw error when deleting non-existent ticket', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    Ticket.destroy.mockResolvedValue(0);

    await expect(ticketService.deleteTicket(999))
      .rejects.toThrow('Ticket not found');
  });

  // ✅ TEST 10: Assign Ticket To Engineer
  it('should assign ticket to an engineer', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket, User } = module.default;

    const mockTicket = {
      id: 1,
      update: vi.fn()
    };

    const mockEngineer = {
      id: 20,
      first_name: 'Sarah'
    };

    Ticket.findByPk = vi.fn()
      .mockResolvedValueOnce(mockTicket)
      .mockResolvedValueOnce({
        id: 1,
        status: 'Assigned',
        engineer_id: 20
      });

    User.findByPk.mockResolvedValue(mockEngineer);

    const result = await ticketService.assignTicketToEngineer(1, 20);

    expect(result.status).toBe('Assigned');
  });

  // ✅ TEST 11: Get Tickets By User ID
  it('should get all tickets raised by a user', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    const mockTickets = [
      { id: 1, subject: 'Bug 1', user_id: 10 },
      { id: 2, subject: 'Bug 2', user_id: 10 }
    ];

    Ticket.findAll.mockResolvedValue(mockTickets);

    const result = await ticketService.getTicketsByUserId(10);

    expect(result).toHaveLength(2);
    expect(result[0].user_id).toBe(10);
  });

  // ✅ TEST 12: Get Tickets By Engineer ID
  it('should get all tickets assigned to an engineer', async () => {
    const module = await import('../../src/models/index.js');
    const { Ticket } = module.default;
    const mockTickets = [
      { id: 1, subject: 'Ticket 1', engineer_id: 20 },
      { id: 2, subject: 'Ticket 2', engineer_id: 20 }
    ];

    Ticket.findAll.mockResolvedValue(mockTickets);

    const result = await ticketService.getTicketsByEngineerId(20);

    expect(result).toHaveLength(2);
    expect(result[0].engineer_id).toBe(20);
  });
});