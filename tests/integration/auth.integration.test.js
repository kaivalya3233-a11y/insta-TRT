import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock SendGrid to avoid sending real emails during testing
const sendMock = vi.fn().mockResolvedValue({});
vi.mock('@sendgrid/mail', () => ({
  default: {
    setApiKey: vi.fn(),
    send: sendMock
  }
}));

// Mock jsonwebtoken for token generation and verification
const jwtSignMock = vi.fn();
const jwtVerifyMock = vi.fn();
vi.mock('jsonwebtoken', () => ({
  default: {
    sign: jwtSignMock,
    verify: jwtVerifyMock
  }
}));

let authService, userService;

beforeEach(async () => {
  process.env.SENDGRID_API_KEY = 'test-key';
  process.env.JWT_SECRET = 'test-secret';
  process.env.API_URL = 'http://localhost:3000';
  const authModule = await import('../../src/services/auth.service.js');
  const userModule = await import('../../src/services/user.service.js');
  const modelsModule = await import('../../src/models/index.js');
  const { User } = modelsModule.default;
  // Clear users table before each test
  await User.destroy({ where: {} });
  // Reset mocks and set default implementations
  sendMock.mockReset().mockResolvedValue({});
  jwtSignMock.mockReset().mockReturnValue('fake-token');
  jwtVerifyMock.mockReset().mockReturnValue({ id: 1 }); // default, will be overridden as needed
  // Assign all exported functions
  authService = {
    register: authModule.register,
    login: authModule.login,
    getUserProfile: authModule.getUserProfile,
    updateUserProfile: authModule.updateUserProfile,
    forgotPassword: authModule.forgotPassword,
    resetPassword: authModule.resetPassword,
    getMe: authModule.getMe
  };
  userService = {
    getUserById: userModule.getUserById,
    // add any others if needed
  };
});

describe('🔐 AUTH INTEGRATION TESTS', () => {

  // ✅ TEST 1: Complete Registration Flow
  it('should complete full user registration flow', async () => {
    const userData = {
      first_name: 'Integration',
      last_name: 'User',
      email: 'integration@example.com',
      password: 'SecurePass123',
      role: 'user',
      employee_id: 'EMP001',
      organization: 'Test Org',
      circle: 'Test Circle' // optional but include
    };

    // Step 1: Register user
    const result = await authService.register(userData);

    // Step 2: Verify user created in database
    const createdUser = await userService.getUserById(result.user.id);

    // Step 3: Login with credentials
    const loginResult = await authService.login(userData.email, userData.password);

    // Assertions
    expect(createdUser.email).toBe(userData.email);
    expect(createdUser.employee_id).toBe(userData.employee_id);
    expect(createdUser.organization).toBe(userData.organization);
    expect(loginResult.token).toBeDefined();
  });

  // ✅ TEST 2: Password Reset Flow
  it('should complete password reset workflow', async () => {
    // First, create a user to reset password for
    const userData = {
      first_name: 'Reset',
      last_name: 'User',
      email: 'user@example.com',
      password: 'OldPassword123',
      role: 'user',
      employee_id: 'EMP002',
      organization: 'Test Org',
      circle: 'Reset Circle'
    };
    const registerResult = await authService.register(userData);
    const userId = registerResult.user.id;

    // Step 1: Request password reset
    await authService.forgotPassword('user@example.com');

    // Step 2: Verify email sent (check mock)
    expect(sendMock).toHaveBeenCalled();
    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'user@example.com',
        subject: 'Reset your password',
      })
    );

    // Step 3: Reset password with token
    // The forgotPassword function should have called jwt.sign with the user's id
    // We expect jwt.sign to have been called with payload containing id: userId
    expect(jwtSignMock).toHaveBeenCalledWith(
      expect.objectContaining({
        id: userId
      }),
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    // Now set the verify mock to return the decoded payload
    jwtVerifyMock.mockReturnValueOnce({ id: userId });
    const token = 'fake-token'; // from our sign mock
    const result = await authService.resetPassword(token, 'NewPassword123');

    // Step 4: Login with new password
    const loginResult = await authService.login('user@example.com', 'NewPassword123');

    // Assertions
    expect(result.message).toBe('Password updated successfully');
    expect(loginResult.token).toBeDefined();
  });

  // ✅ TEST 3: User Profile Update Flow
  it('should update user profile and verify changes', async () => {
    // Step 0: Create a user
    const userData = {
      first_name: 'Test',
      last_name: 'User',
      email: 'test@example.com',
      password: 'password123',
      role: 'user',
      employee_id: 'EMP003',
      organization: 'Test Org',
      circle: 'Initial Circle'
    };
    const registerResult = await authService.register(userData);
    const userId = registerResult.user.id;

    // Step 1: Get current user
    const user = await authService.getUserProfile(userId);

    // Step 2: Update user information
    const updated = await authService.updateUserProfile(userId, {
      first_name: 'Updated',
      circle: 'Updated Circle'
    });

    // Step 3: Verify changes persisted
    const verified = await authService.getUserProfile(userId);

    // Assertions
    expect(verified.first_name).toBe('Updated');
    expect(verified.circle).toBe('Updated Circle');
    // employee_id and organization should remain unchanged
    expect(verified.employee_id).toBe(userData.employee_id);
    expect(verified.organization).toBe(userData.organization);
  });
});