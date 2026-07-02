import '../setup.js';
import { describe, it, expect, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { generateToken } from '../../src/utils/token.js';

describe('🔐 TOKEN GENERATION TESTS', () => {

  // ✅ TEST 1: Token is generated successfully
  it('should generate a token when valid payload is provided', () => {
    // ARRANGE: Prepare test data
    const payload = { userId: 1, email: 'test@example.com' };

    // ACT: Call the function
    const token = generateToken(payload);

    // ASSERT: Check if token exists
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
  });

  // ✅ TEST 2: Token has correct format (3 parts separated by dots)
  it('should return a valid JWT format (header.payload.signature)', () => {
    const payload = { userId: 1 };
    const token = generateToken(payload);

    // JWT has 3 parts separated by dots
    const parts = token.split('.');
    expect(parts.length).toBe(3);
  });

  // ✅ TEST 3: Token contains the payload data
  it('should contain the payload data inside the token', () => {
    const payload = { userId: 1, email: 'test@example.com' };
    const token = generateToken(payload);

    // Decode token (without verifying signature for testing)
    const decoded = jwt.decode(token);

    expect(decoded.userId).toBe(1);
    expect(decoded.email).toBe('test@example.com');
  });

  // ✅ TEST 4: Token has expiration set to 1 week
  it('should set expiration to 1 week', () => {
    const payload = { userId: 1 };
    const token = generateToken(payload);

    const decoded = jwt.decode(token);
    const currentTime = Math.floor(Date.now() / 1000);
    const expirationTime = decoded.exp - currentTime;

    // 1 week = 7 * 24 * 60 * 60 = 604800 seconds
    // Allow 10 seconds difference for test execution time
    expect(expirationTime).toBeGreaterThan(604790);
    expect(expirationTime).toBeLessThan(604810);
  });
});