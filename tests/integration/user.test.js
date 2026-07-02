import { describe, it, expect } from 'vitest';
import * as UserService from '../../src/services/user.service.js';

describe('User APIs Test', () => {
  describe('GET /users', () => {
    it('should return an array of users', async () => {
      const users = await UserService.getAllUsers();

      expect(users).toBeInstanceOf(Array);
    });
  });
});
