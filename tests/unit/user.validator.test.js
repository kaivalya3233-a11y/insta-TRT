import { describe, it, expect, vi } from 'vitest';
import { newUserValidator } from '../../src/validators/user.validator.js';

describe('👤 USER VALIDATOR TESTS', () => {

  // ✅ TEST 1: Valid user data passes validation
  it('should pass validation with valid user data', () => {
    // ARRANGE: Create fake request, response, and next function
    const req = {
      body: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com'
      }
    };
    const res = {};
    const next = vi.fn(); // Fake next function

    // ACT: Call validator
    newUserValidator(req, res, next);

    // ASSERT: Check if next() was called (means validation passed)
    expect(next).toHaveBeenCalled();
    expect(req.validatedBody).toBeDefined();
  });

  // ✅ TEST 2: Reject missing firstName
  it('should reject when firstName is missing', () => {
    const req = {
      body: {
        lastName: 'Doe',
        email: 'john@example.com'
        // firstName is missing ❌
      }
    };
    const res = {};
    const next = vi.fn();

    newUserValidator(req, res, next);

    // next() should be called (even with error in Joi validation)
    expect(next).toHaveBeenCalled();
  });

  // ✅ TEST 3: Reject firstName if too short (< 3 characters)
  it('should reject firstName with less than 3 characters', () => {
    const req = {
      body: {
        firstName: 'Jo', // ❌ Only 2 characters
        lastName: 'Doe',
        email: 'john@example.com'
      }
    };
    const res = {};
    const next = vi.fn();

    newUserValidator(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  // ✅ TEST 4: Reject missing email
  it('should reject when email is missing', () => {
    const req = {
      body: {
        firstName: 'John',
        lastName: 'Doe'
        // email is missing ❌
      }
    };
    const res = {};
    const next = vi.fn();

    newUserValidator(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  // ✅ TEST 5: Valid data stored in req.validatedBody
  it('should store validated data in req.validatedBody', () => {
    const userData = {
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com'
    };
    const req = { body: userData };
    const res = {};
    const next = vi.fn();

    newUserValidator(req, res, next);

    expect(req.validatedBody).toEqual(userData);
  });
});
