/**
 * Mock Data Fixtures
 * Reusable test data
 */

export const mockUsers = [
  {
    id: 1,
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@example.com',
    password: 'hashedPassword123',
    role: 'user'
  },
  {
    id: 2,
    first_name: 'Jane',
    last_name: 'Smith',
    email: 'jane@example.com',
    password: 'hashedPassword456',
    role: 'engineer'
  },
  {
    id: 3,
    first_name: 'Sarah',
    last_name: 'Johnson',
    email: 'sarah@example.com',
    password: 'hashedPassword789',
    role: 'admin'
  }
];

export const mockTickets = [
  {
    id: 1,
    subject: 'Login not working',
    description: 'Cannot login to app',
    device_type: 'Mobile',
    issue_type: 'Bug',
    status: 'Raised',
    priority: 'High',
    user_id: 1
  },
  {
    id: 2,
    subject: 'Add dark mode',
    description: 'Request for dark mode feature',
    device_type: 'Web',
    issue_type: 'Feature',
    status: 'In Progress',
    priority: 'Medium',
    user_id: 2,
    engineer_id: 3
  },
  {
    id: 3,
    subject: 'App crashes on startup',
    description: 'App crashes when opening',
    device_type: 'iOS',
    issue_type: 'Bug',
    status: 'Completed',
    priority: 'Critical',
    user_id: 1,
    engineer_id: 2
  }
];

export const mockMessages = [
  {
    id: 1,
    ticket_id: 1,
    user_id: 1,
    content: 'I cannot login with my credentials',
    sender: mockUsers[0]
  },
  {
    id: 2,
    ticket_id: 1,
    user_id: 2,
    content: 'Can you try resetting your password?',
    sender: mockUsers[1]
  },
  {
    id: 3,
    ticket_id: 1,
    user_id: 1,
    content: 'Password reset worked! Thank you.',
    sender: mockUsers[0]
  }
];

export const invalidUserData = [
  {
    name: 'Missing email',
    data: {
      first_name: 'John',
      last_name: 'Doe'
      // email missing
    }
  },
  {
    name: 'Missing first_name',
    data: {
      email: 'john@example.com',
      last_name: 'Doe'
      // first_name missing
    }
  },
  {
    name: 'Short first_name',
    data: {
      first_name: 'Jo', // Too short
      last_name: 'Doe',
      email: 'john@example.com'
    }
  }
];

export const validUserData = {
  first_name: 'John',
  last_name: 'Doe',
  email: 'john@example.com',
  password: 'SecurePassword123',
  role: 'user',
  employee_id: 'EMP001',
  organization: 'TechCorp',
  circle: 'Engineering'
};
