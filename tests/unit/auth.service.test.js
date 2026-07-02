import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as authService from '../../src/services/auth.service.js';

// Mock dependencies
vi.mock('bcrypt');
vi.mock('jsonwebtoken');
vi.mock('../../src/utils/token.js', () => ({
  generateToken: vi.fn().mockReturnValue('jwtToken123')
}));
vi.mock('../../src/utils/mailer.js', () => ({
  sendEmail: vi.fn().mockResolvedValue({})
}));

vi.mock('../../src/models/index.js', () => ({
  default: {
    User: {
      findOne: vi.fn(),
      findByPk: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    }
  }
}));

describe('🔐 AUTHENTICATION SERVICE TESTS', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    bcrypt.hash = vi.fn().mockResolvedValue('hashedPassword123');
    bcrypt.compare = vi.fn().mockResolvedValue(true);
    jwt.sign = vi.fn().mockReturnValue('resetToken123');
    jwt.verify = vi.fn().mockReturnValue({ id: 1 });
  });

  // ✅ TEST 1: User Registration - Success Case
  it('should register a new user with valid data', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const userData = {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      password: 'SecurePass123',
      role: 'user',
      employee_id: 'EMP001',
      organization: 'TechCorp',
      circle: 'Engineering'
    };

    bcrypt.hash = vi.fn().mockResolvedValue('hashedPassword123');
    User.findOne.mockResolvedValue(null);

    const mockUser = {
      id: 1,
      ...userData,
      password: 'hashedPassword123',
      toJSON: () => ({ ...userData, id: 1 })
    };
    User.create.mockResolvedValue(mockUser);

    const result = await authService.register(userData);

    expect(result).toBeDefined();
    expect(result.user.email).toBe('john@example.com');
    expect(result.token).toBeDefined();
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: User Registration - Invalid Inputs
  it('should throw error when body is null', async () => {
    await expect(authService.register(null)).rejects.toThrow();
  });

  it('should throw error when body is undefined', async () => {
    await expect(authService.register(undefined)).rejects.toThrow();
  });

  it('should throw error when email is missing', async () => {
    await expect(authService.register({
      password: 'pass123',
      firstName: 'Test',
      lastName: 'User'
    })).rejects.toThrow();
  });

  it('should throw error when email is empty string', async () => {
    await expect(authService.register({
      email: '',
      password: 'pass123',
      firstName: 'Test',
      lastName: 'User'
    })).rejects.toThrow();
  });

  it('should throw error when password is missing', async () => {
    await expect(authService.register({
      email: 'test@test.com',
      firstName: 'Test',
      lastName: 'User'
    })).rejects.toThrow();
  });

  it('should handle bcrypt.hash failure', async () => {
    vi.spyOn(bcrypt, 'hash').mockRejectedValueOnce(new Error('Hashing failed'));

    await expect(authService.register({
      email: 'test@test.com',
      password: 'pass123',
      firstName: 'Test',
      lastName: 'User'
    })).rejects.toThrow('Hashing failed');
  });

  it('should handle User.create failure', async () => {
    const module = await import('../../src/models/index.js');
    module.default.User.create.mockRejectedValueOnce(new Error('Database error'));

    await expect(authService.register({
      email: 'test@test.com',
      password: 'pass123',
      firstName: 'Test',
      lastName: 'User'
    })).rejects.toThrow('Database error');
  });

  // ✅ TEST 2: User Registration - Duplicate Email
  it('should throw error if email already exists', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const userData = {
      first_name: 'John',
      last_name: 'Doe',
      email: 'existing@example.com',
      password: 'Password123'
    };

    User.findOne.mockResolvedValue({ email: 'existing@example.com' });

    await expect(authService.register(userData)).rejects.toThrow('Email already in use');
  });

  // ✅ TEST 3: User Login - Success Case
  it('should login user with correct email and password', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      email: 'john@example.com',
      password: 'hashedPassword123',
      role: 'user',
      toJSON: () => ({ id: 1, email: 'john@example.com', role: 'user' })
    };

    User.findOne.mockResolvedValue(mockUser);
    bcrypt.compare = vi.fn().mockResolvedValue(true);

    const result = await authService.login('john@example.com', 'SecurePass123');

    expect(result.user.email).toBe('john@example.com');
    expect(result.token).toBeDefined();
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: User Login - Invalid Inputs
  it('should throw error when email is null', async () => {
    await expect(authService.login(null, 'pass123')).rejects.toThrow();
  });

  it('should throw error when email is undefined', async () => {
    await expect(authService.login(undefined, 'pass123')).rejects.toThrow();
  });

  it('should throw error when email is empty string', async () => {
    await expect(authService.login('', 'pass123')).rejects.toThrow();
  });

  it('should throw error when password is null', async () => {
    await expect(authService.login('test@test.com', null)).rejects.toThrow();
  });

  it('should throw error when password is undefined', async () => {
    await expect(authService.login('test@test.com', undefined)).rejects.toThrow();
  });

  it('should throw error when password is empty string', async () => {
    await expect(authService.login('test@test.com', '')).rejects.toThrow();
  });

  it('should handle bcrypt.compare failure', async () => {
    const module = await import('../../src/models/index.js');
    module.default.User.findOne.mockResolvedValueOnce({
      id: 1,
      email: 'test@test.com',
      password: 'hashedpass',
      role: 'user',
      toJSON: () => ({ id: 1, email: 'test@test.com', role: 'user' })
    });

    vi.spyOn(bcrypt, 'compare').mockRejectedValueOnce(new Error('Comparison failed'));

    await expect(authService.login('test@test.com', 'pass123'))
      .rejects.toThrow('Comparison failed');
  });

  // ✅ TEST 4: User Login - Incorrect Password
  it('should throw error for incorrect password', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      email: 'john@example.com',
      password: 'hashedPassword123'
    };

    User.findOne.mockResolvedValue(mockUser);
    bcrypt.compare = vi.fn().mockResolvedValue(false);

    await expect(authService.login('john@example.com', 'WrongPassword'))
      .rejects.toThrow('Invalid credentials');
  });

  // ✅ TEST 5: Get User Profile
  it('should get user profile by ID', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com'
    };

    User.findByPk.mockResolvedValue(mockUser);

    const result = await authService.getUserProfile(1);

    expect(result.id).toBe(1);
    expect(result.email).toBe('john@example.com');
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Get User Profile - Invalid Inputs
  it('should throw error when userId is null', async () => {
    await expect(authService.getUserProfile(null)).rejects.toThrow();
  });

  it('should throw error when userId is undefined', async () => {
    await expect(authService.getUserProfile(undefined)).rejects.toThrow();
  });

  it('should throw error when userId is negative', async () => {
    await expect(authService.getUserProfile(-1)).rejects.toThrow('User not found');
  });

  it('should throw error when userId is non-numeric string', async () => {
    await expect(authService.getUserProfile('abc')).rejects.toThrow('User not found');
  });

  // ✅ TEST 6: Change Password - Success
  it('should change password with correct current password', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      password: 'hashedOldPassword',
      save: vi.fn()
    };

    User.findByPk.mockResolvedValue(mockUser);
    bcrypt.compare = vi.fn().mockResolvedValue(true);
    bcrypt.hash = vi.fn().mockResolvedValue('hashedNewPassword');

    await authService.changePassword(1, 'OldPassword123', 'NewPassword123');

    expect(mockUser.password).toBe('hashedNewPassword');
    expect(mockUser.save).toHaveBeenCalled();
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Change Password - Invalid Inputs
  it('should throw error when userId is null', async () => {
    await expect(authService.changePassword(null, 'oldpass', 'newpass'))
      .rejects.toThrow();
  });

  it('should throw error when currentPassword is null', async () => {
    await expect(authService.changePassword(1, null, 'newpass')).rejects.toThrow();
  });

  it('should throw error when currentPassword is undefined', async () => {
    await expect(authService.changePassword(1, undefined, 'newpass')).rejects.toThrow();
  });

  it('should throw error when currentPassword is empty string', async () => {
    await expect(authService.changePassword(1, '', 'newpass')).rejects.toThrow();
  });

  it('should throw error when newPassword is null', async () => {
    await expect(authService.changePassword(1, 'oldpass', null)).rejects.toThrow();
  });

  it('should throw error when newPassword is undefined', async () => {
    await expect(authService.changePassword(1, 'oldpass', undefined)).rejects.toThrow();
  });

  it('should throw error when newPassword is empty string', async () => {
    await expect(authService.changePassword(1, 'oldpass', '')).rejects.toThrow();
  });

  it('should handle bcrypt.compare failure', async () => {
    const module = await import('../../src/models/index.js');
    module.default.User.findByPk.mockResolvedValueOnce({
      id: 1,
      password: 'hashedold',
      save: vi.fn()
    });

    vi.spyOn(bcrypt, 'compare').mockRejectedValueOnce(new Error('Comparison failed'));

    await expect(authService.changePassword(1, 'oldpass', 'newpass'))
      .rejects.toThrow('Comparison failed');
  });

  it('should handle bcrypt.hash failure', async () => {
    const module = await import('../../src/models/index.js');
    module.default.User.findByPk.mockResolvedValueOnce({
      id: 1,
      password: 'hashedold',
      save: vi.fn()
    });

    vi.spyOn(bcrypt, 'compare').mockResolvedValueOnce(true);
    vi.spyOn(bcrypt, 'hash').mockRejectedValueOnce(new Error('Hashing failed'));

    await expect(authService.changePassword(1, 'oldpass', 'newpass'))
      .rejects.toThrow('Hashing failed');
  });

  // ✅ TEST 7: Change Password - Wrong Current Password
  it('throw error if current password is incorrect', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      password: 'hashedOldPassword'
    };

    User.findByPk.mockResolvedValue(mockUser);
    bcrypt.compare = vi.fn().mockResolvedValue(false);

    await expect(authService.changePassword(1, 'WrongPassword', 'NewPassword123'))
      .rejects.toThrow('Current password is incorrect');
  });

  // ✅ TEST 8: Forgot Password - Send Reset Email
  it('should send password reset email', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      email: 'john@example.com'
    };

    User.findOne.mockResolvedValue(mockUser);
    jwt.sign = vi.fn().mockReturnValue('resetToken123');

    const { sendEmail } = await import('../../src/utils/mailer.js');

    await authService.forgotPassword('john@example.com');

    expect(User.findOne).toHaveBeenCalled();
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Forgot Password - Invalid Inputs & Failures
  it('should throw error when email is null', async () => {
    await expect(authService.forgotPassword(null)).rejects.toThrow();
  });

  it('should throw error when email is undefined', async () => {
    await expect(authService.forgotPassword(undefined)).rejects.toThrow();
  });

  it('should throw error when email is empty string', async () => {
    await expect(authService.forgotPassword('')).rejects.toThrow();
  });

  it('should handle jwt.sign failure', async () => {
    const module = await import('../../src/models/index.js');
    module.default.User.findOne.mockResolvedValueOnce({
      id: 1,
      email: 'test@test.com'
    });

    vi.spyOn(jwt, 'sign').mockImplementation(() => {
      throw new Error('JWT signing failed');
    });

    await expect(authService.forgotPassword('test@test.com'))
      .rejects.toThrow('JWT signing failed');
  });

  it('should handle sendEmail failure', async () => {
    const module = await import('../../src/models/index.js');
    module.default.User.findOne.mockResolvedValueOnce({
      id: 1,
      email: 'test@test.com'
    });

    vi.spyOn(jwt, 'sign').mockReturnValueOnce('validtoken');

    const { sendEmail } = await import('../../src/utils/mailer.js');
    sendEmail.mockRejectedValueOnce(new Error('Email sending failed'));

    await expect(authService.forgotPassword('test@test.com'))
      .rejects.toThrow('Email sending failed');
  });

  // ✅ TEST 9: Reset Password - Valid Token
  it('should reset password with valid token', async () => {
    jwt.verify = vi.fn().mockReturnValue({ id: 1 });
    bcrypt.hash = vi.fn().mockResolvedValue('hashedNewPassword');
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    User.update.mockResolvedValue([1]);

    const result = await authService.resetPassword('validToken123', 'NewPassword123');

    expect(result.message).toBe('Password updated successfully');
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Reset Password - Invalid Inputs & Failures
  it('should throw error when token is null', async () => {
    await expect(authService.resetPassword(null, 'newpass')).rejects.toThrow();
  });

  it('should throw error when token is undefined', async () => {
    await expect(authService.resetPassword(undefined, 'newpass')).rejects.toThrow();
  });

  it('should throw error when token is empty string', async () => {
    await expect(authService.resetPassword('', 'newpass')).rejects.toThrow();
  });

  it('should throw error when newPassword is null', async () => {
    await expect(authService.resetPassword('validtoken', null)).rejects.toThrow();
  });

  it('should throw error when newPassword is undefined', async () => {
    await expect(authService.resetPassword('validtoken', undefined)).rejects.toThrow();
  });

  it('should throw error when newPassword is empty string', async () => {
    await expect(authService.resetPassword('validtoken', '')).rejects.toThrow();
  });

  it('should handle jwt.verify failure for malformed token', async () => {
    vi.spyOn(jwt, 'verify').mockImplementation(() => {
      throw new Error('Malformed JWT');
    });

    await expect(authService.resetPassword('malformed.token.here', 'newpass'))
      .rejects.toThrow('Invalid or expired token');
  });

  it('should handle jwt.verify failure for invalid signature', async () => {
    vi.spyOn(jwt, 'verify').mockImplementation(() => {
      throw new Error('Invalid signature');
    });

    await expect(authService.resetPassword('valid.format.wrongsig', 'newpass'))
      .rejects.toThrow('Invalid or expired token');
  });

  it('should handle bcrypt.hash failure', async () => {
    vi.spyOn(jwt, 'verify').mockReturnValueOnce({ id: 1 });
    vi.spyOn(bcrypt, 'hash').mockRejectedValueOnce(new Error('Hashing failed'));

    await expect(authService.resetPassword('validtoken', 'newpass'))
      .rejects.toThrow('Hashing failed');
  });

  it('should handle User.update failure', async () => {
    vi.spyOn(jwt, 'verify').mockReturnValueOnce({ id: 1 });
    vi.spyOn(bcrypt, 'hash').mockResolvedValueOnce('hashednew');

    const module = await import('../../src/models/index.js');
    module.default.User.update.mockResolvedValueOnce([0]); // No rows updated

    await expect(authService.resetPassword('validtoken', 'newpass'))
      .rejects.toThrow('User not found');
  });

  // ✅ TEST 10: Reset Password - Invalid Token
  it('should throw error for invalid or expired token', async () => {
    jwt.verify = vi.fn().mockImplementation(() => {
      throw new Error('Token expired');
    });

    await expect(authService.resetPassword('invalidToken', 'NewPassword123'))
      .rejects.toThrow('Invalid or expired token');
  });

  // ❌ ADDITIONAL TESTS: Update User Profile (not in original file but exists in service)
  describe('🔧 Update User Profile', () => {
    // ✅ Positive test (if we want to add it)
    it('should update user profile with valid data', async () => {
      const module = await import('../../src/models/index.js');
      const { User } = module.default;
      const updateData = {
        first_name: 'Johnny',
        last_name: 'Doe',
        email: 'johnny@example.com'
      };

      User.update.mockResolvedValue([1]);
      const mockUpdatedUser = {
        id: 1,
        ...updateData
      };
      User.findByPk.mockResolvedValue(mockUpdatedUser);

      const result = await authService.updateUserProfile(1, updateData);

      expect(result.id).toBe(1);
      expect(result.first_name).toBe('Johnny');
    });

    // ❌ Negative tests for updateUserProfile
    it('should throw error when userId is null', async () => {
      await expect(authService.updateUserProfile(null, { firstName: 'Updated' }))
        .rejects.toThrow();
    });

    it('should throw error when updateData is null', async () => {
      await expect(authService.updateUserProfile(1, null)).rejects.toThrow();
    });

    it('should throw error when updateData is undefined', async () => {
      await expect(authService.updateUserProfile(1, undefined)).rejects.toThrow();
    });

    it('should throw error when updateData is empty object', async () => {
      await expect(authService.updateUserProfile(1, {})).rejects.toThrow(
        'User not found or no changes made'
      );
    });

    it('should ignore disallowed fields in updateData', async () => {
      const module = await import('../../src/models/index.js');
      module.default.User.update.mockResolvedValueOnce([1]);
      module.default.User.findByPk.mockResolvedValueOnce({
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        toJSON: () => ({ id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com' })
      });

      // Should only update allowed fields, ignore disallowed ones like password
      const result = await authService.updateUserProfile(1, {
        firstName: 'Johnny',
        password: 'shouldbeignored' // This should be ignored
      });

      expect(result.firstName).toBe('Johnny');
      // Password should not be in response (excluded in findByPk)
    });
  });
});


