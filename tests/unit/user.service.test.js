import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import * as userService from '../../src/services/user.service.js';

// Mock dependencies
vi.mock('bcrypt');

vi.mock('../../src/models/index.js', () => ({
  default: {
    User: {
      findAll: vi.fn(),
      findByPk: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    }
  }
}));

describe('👥 USER SERVICE TESTS', () => {

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await import('../../src/models/index.js');
    module.default.User.findOne.mockResolvedValue(null);
    module.default.User.findByPk.mockResolvedValue(null);
    module.default.User.update.mockResolvedValue([0]);
    bcrypt.hash = vi.fn().mockResolvedValue('hashedPassword');
  });


  // ✅ TEST 1: Get All Users
  it('should retrieve all users without passwords', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUsers = [
      { id: 1, first_name: 'John', last_name: 'Doe', email: 'john@example.com' },
      { id: 2, first_name: 'Jane', last_name: 'Smith', email: 'jane@example.com' }
    ];

    User.findAll.mockResolvedValue(mockUsers);

    const result = await userService.getAllUsers();

    expect(result).toHaveLength(2);
    expect(result[0].first_name).toBe('John');
  });

  // ✅ TEST 2: Get User By ID - Found
  it('should get a user by ID', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com'
    };

    User.findByPk.mockResolvedValue(mockUser);

    const result = await userService.getUserById(1);

    expect(result.id).toBe(1);
    expect(result.first_name).toBe('John');
  });

  // ❌ TEST 3: Get User By ID - Not Found
  it('should throw error when user not found', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    User.findByPk.mockResolvedValue(null);

    await expect(userService.getUserById(999)).rejects.toThrow('User not found');
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Get User By ID - Invalid Inputs
  it('should throw error when ID is null', async () => {
    await expect(userService.getUserById(null)).rejects.toThrow();
  });

  it('should throw error when ID is undefined', async () => {
    await expect(userService.getUserById(undefined)).rejects.toThrow();
  });

  it('should throw error when ID is negative', async () => {
    await expect(userService.getUserById(-1)).rejects.toThrow('User not found');
  });

  it('should throw error when ID is non-numeric string', async () => {
    await expect(userService.getUserById('abc')).rejects.toThrow('User not found');
  });

  it('should throw error when ID is empty string', async () => {
    await expect(userService.getUserById('')).rejects.toThrow('User not found');
  });

  // ✅ TEST 4: Add New User
  it('should add a new user with default password', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const userData = {
      first_name: 'Alice',
      last_name: 'Brown',
      email: 'alice@example.com'
    };

    User.findOne.mockResolvedValue(null);
    bcrypt.hash = vi.fn().mockResolvedValue('hashedDefaultPassword');

    const mockNewUser = {
      id: 3,
      ...userData,
      password: 'hashedDefaultPassword',
      toJSON: () => ({ id: 3, ...userData })
    };

    User.create.mockResolvedValue(mockNewUser);

    const result = await userService.addUser(userData);

    expect(result.id).toBe(3);
    expect(result.first_name).toBe('Alice');
    expect(result.password).toBeUndefined();
  });

  // ❌ TEST 5: Add User - Duplicate Email
  it('should throw error when email already exists', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const userData = {
      first_name: 'Bob',
      last_name: 'Wilson',
      email: 'existing@example.com'
    };

    User.findOne.mockResolvedValue({ email: 'existing@example.com' });

    await expect(userService.addUser(userData)).rejects.toThrow('Email already in use');
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Add User - Invalid Inputs
  it('should throw error when userData is null', async () => {
    await expect(userService.addUser(null)).rejects.toThrow();
  });

  it('should throw error when userData is undefined', async () => {
    await expect(userService.addUser(undefined)).rejects.toThrow();
  });

  it('should throw error when email is null', async () => {
    await expect(userService.addUser({ email: null, firstName: 'Test', lastName: 'User' }))
      .rejects.toThrow();
  });

  it('should throw error when email is empty string', async () => {
    await expect(userService.addUser({ email: '', firstName: 'Test', lastName: 'User' }))
      .rejects.toThrow();
  });

  it('should throw error when email is invalid format', async () => {
    await expect(userService.addUser({ email: 'invalid-email', firstName: 'Test', lastName: 'User' }))
      .rejects.toThrow();
  });

  it('should throw error when bcrypt.hash fails', async () => {
    vi.spyOn(bcrypt, 'hash').mockRejectedValueOnce(new Error('Hashing failed'));

    await expect(userService.addUser({
      email: 'test@test.com',
      firstName: 'Test',
      lastName: 'User'
    })).rejects.toThrow('Hashing failed');
  });

  // ✅ TEST 6: Update User By ID
  it('should update user information', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const updateData = {
      first_name: 'John',
      last_name: 'Updated',
      email: 'john.updated@example.com'
    };

    User.update.mockResolvedValue([1]);
    const mockUpdatedUser = {
      id: 1,
      ...updateData
    };
    User.findByPk.mockResolvedValue(mockUpdatedUser);

    const result = await userService.updateUserById(1, updateData);

    expect(result.id).toBe(1);
    expect(result.last_name).toBe('Updated');
  });

  // ❌ TEST 7: Update User - Not Found
  it('should throw error when updating non-existent user', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    User.update.mockResolvedValue([0]);

    await expect(userService.updateUserById(999, { first_name: 'Test' }))
      .rejects.toThrow('User not found or no changes made');
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Update User By ID - Invalid Inputs
  it('should throw error when ID is null', async () => {
    await expect(userService.updateUserById(null, { firstName: 'Updated' }))
      .rejects.toThrow();
  });

  it('should throw error when updateData is null', async () => {
    await expect(userService.updateUserById(1, null)).rejects.toThrow();
  });

  it('should throw error when updateData is undefined', async () => {
    await expect(userService.updateUserById(1, undefined)).rejects.toThrow();
  });

  it('should throw error when updateData is empty object', async () => {
    await expect(userService.updateUserById(1, {})).rejects.toThrow(
      'User not found or no changes made'
  );
  });

  // ✅ TEST 8: Delete User By ID
  it('should delete a user', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const mockUser = {
      id: 1,
      destroy: vi.fn()
    };

    User.findByPk.mockResolvedValue(mockUser);

    const result = await userService.deleteUserById(1);

    expect(result.message).toBe('User deleted successfully');
    expect(mockUser.destroy).toHaveBeenCalled();
  });

  // ❌ TEST 9: Delete User - Not Found
  it('should throw error when deleting non-existent user', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    User.findByPk.mockResolvedValue(null);

    await expect(userService.deleteUserById(999)).rejects.toThrow('User not found');
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Delete User By ID - Invalid Inputs
  it('should throw error when ID is null', async () => {
    await expect(userService.deleteUserById(null)).rejects.toThrow();
  });

  it('should throw error when ID is undefined', async () => {
    await expect(userService.deleteUserById(undefined)).rejects.toThrow();
  });

  it('should throw error when ID is negative', async () => {
    await expect(userService.deleteUserById(-1)).rejects.toThrow('User not found');
  });

  // ✅ TEST 10: Add Member To Team
  it('should add a new team member with engineer role', async () => {
    const module = await import('../../src/models/index.js');
    const { User } = module.default;
    const memberData = {
      first_name: 'Sarah',
      last_name: 'Engineer',
      email: 'sarah@example.com',
      password: 'TempPassword123'
    };

    User.findOne.mockResolvedValue(null);
    bcrypt.hash = vi.fn().mockResolvedValue('hashedPassword');

    const mockNewMember = {
      id: 4,
      role: 'engineer',
      ...memberData,
      password: 'hashedPassword'
    };

    User.create.mockResolvedValue(mockNewMember);

    const result = await userService.addMemberToTeam(memberData);

    expect(result.role).toBe('engineer');
    expect(result.id).toBe(4);
  });

  // ❌ ADDITIONAL NEGATIVE TESTS: Add Member To Team - Invalid Inputs
  it('should throw error when memberData is null', async () => {
    await expect(userService.addMemberToTeam(null)).rejects.toThrow();
  });

  it('should throw error when email is null', async () => {
    await expect(userService.addMemberToTeam({
      email: null,
      firstName: 'Test',
      lastName: 'Member',
      password: 'pass123'
    })).rejects.toThrow();
  });

  it('should handle bcrypt.hash failure', async () => {
    vi.spyOn(bcrypt, 'hash').mockRejectedValueOnce(new Error('Hashing failed'));

    await expect(userService.addMemberToTeam({
      email: 'test@test.com',
      firstName: 'Test',
      lastName: 'Member',
      password: 'pass123'
    })).rejects.toThrow('Hashing failed');
  });
});


