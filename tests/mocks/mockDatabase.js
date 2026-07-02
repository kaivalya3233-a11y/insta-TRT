/**
 * Mock Database Module
 * Simulates database operations for testing
 */

export const mockDatabaseUser = {
  findAll: async () => [
    { id: 1, first_name: 'John', last_name: 'Doe', email: 'john@example.com' },
    { id: 2, first_name: 'Jane', last_name: 'Smith', email: 'jane@example.com' }
  ],

  findByPk: async (id) => {
    const users = {
      1: { id: 1, first_name: 'John', last_name: 'Doe', email: 'john@example.com' },
      2: { id: 2, first_name: 'Jane', last_name: 'Smith', email: 'jane@example.com' }
    };
    return users[id] || null;
  },

  findOne: async ({ where }) => {
    if (where.email === 'existing@example.com') {
      return { id: 1, email: 'existing@example.com' };
    }
    return null;
  },

  create: async (data) => {
    return { id: 3, ...data };
  },

  update: async (data, { where }) => {
    return [1]; // rows updated
  },

  destroy: async ({ where }) => {
    return 1; // rows deleted
  }
};

export const mockDatabaseTicket = {
  findAll: async () => [
    { id: 1, subject: 'Bug Report', status: 'Raised' },
    { id: 2, subject: 'Feature Request', status: 'In Progress' }
  ],

  findByPk: async (id) => {
    const tickets = {
      1: { id: 1, subject: 'Bug Report', status: 'Raised' },
      2: { id: 2, subject: 'Feature Request', status: 'In Progress' }
    };
    return tickets[id] || null;
  },

  findAndCountAll: async () => {
    return {
      rows: [
        { id: 1, subject: 'Bug Report', status: 'Raised' },
        { id: 2, subject: 'Feature Request', status: 'In Progress' }
      ],
      count: 2
    };
  },

  create: async (data) => {
    return { id: 3, ...data, status: 'Raised' };
  },

  update: async (data, { where }) => {
    return [1]; // rows updated
  },

  destroy: async ({ where }) => {
    return 1; // rows deleted
  }
};

export const mockDatabaseMessage = {
  findAll: async () => [
    { id: 1, ticket_id: 1, content: 'Message 1', sender: { id: 1, first_name: 'John' } },
    { id: 2, ticket_id: 1, content: 'Message 2', sender: { id: 2, first_name: 'Jane' } }
  ],

  findByPk: async (id) => {
    const messages = {
      1: { id: 1, ticket_id: 1, content: 'Message 1', sender: { id: 1, first_name: 'John' } },
      2: { id: 2, ticket_id: 1, content: 'Message 2', sender: { id: 2, first_name: 'Jane' } }
    };
    return messages[id] || null;
  },

  create: async (data) => {
    return { id: 3, ...data };
  }
};
