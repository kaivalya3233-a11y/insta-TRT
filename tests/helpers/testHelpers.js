/**
 * Test Helpers - Utility functions for testing
 */

/**
 * Create mock user object
 */
export const mockUser = (overrides = {}) => {
  return {
    id: 1,
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@example.com',
    password: 'hashedPassword123',
    role: 'user',
    employee_id: 'EMP001',
    organization: 'TechCorp',
    circle: 'Engineering',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  };
};

/**
 * Create mock ticket object
 */
export const mockTicket = (overrides = {}) => {
  return {
    id: 1,
    subject: 'Test Ticket',
    description: 'This is a test ticket',
    device_type: 'Mobile',
    issue_type: 'Bug',
    status: 'Raised',
    priority: 'Medium',
    user_id: 1,
    engineer_id: null,
    attachment: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  };
};

/**
 * Create mock message object
 */
export const mockMessage = (overrides = {}) => {
  return {
    id: 1,
    ticket_id: 1,
    user_id: 1,
    content: 'Test message content',
    createdAt: new Date(),
    updatedAt: new Date(),
    sender: mockUser(),
    ...overrides
  };
};

/**
 * Create mock token
 */
export const mockToken = (payload = {}) => {
  return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTcxNjk0NzY4MH0.mock-signature';
};

/**
 * Create mock request object
 */
export const mockRequest = (overrides = {}) => {
  return {
    body: {},
    params: {},
    query: {},
    headers: {},
    user: mockUser(),
    ...overrides
  };
};

/**
 * Create mock response object
 */
export const mockResponse = () => {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    send: vi.fn().mockReturnThis(),
    cookie: vi.fn().mockReturnThis(),
    header: vi.fn().mockReturnThis(),
  };
};

/**
 * Sleep for testing async operations
 */
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Generate random email
 */
export const generateRandomEmail = () => {
  return `test-${Math.random().toString(36).substring(7)}@example.com`;
};

/**
 * Generate random user data
 */
export const generateRandomUser = () => {
  return {
    first_name: `First${Math.random().toString(36).substring(7)}`,
    last_name: `Last${Math.random().toString(36).substring(7)}`,
    email: generateRandomEmail(),
    password: 'SecurePass123',
    role: 'user',
    employee_id: `EMP${Math.floor(Math.random() * 10000)}`,
    organization: 'TechCorp',
    circle: 'Engineering'
  };
};
