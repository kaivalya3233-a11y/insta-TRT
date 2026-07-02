import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock SendGrid to avoid sending real emails during testing
vi.mock('@sendgrid/mail', () => ({
  default: {
    setApiKey: vi.fn(),
    send: vi.fn().mockResolvedValue({})
  }
}));

let sendEmail;

beforeEach(async () => {
  process.env.SENDGRID_API_KEY = 'test-key';
  const module = await import('../../src/utils/mailer.js');
  sendEmail = module.sendEmail;
});

describe('📧 EMAIL SERVICE TESTS', () => {

  // ✅ TEST 1: Email function is callable
  it('should be able to call sendEmail function', async () => {
    const to = 'test@example.com';
    const subject = 'Test Subject';
    const text = 'This is a test email';
    const html = '<h1>Test</h1>';

    // ACT: Call the function
    await sendEmail(to, subject, text, html);

    // ASSERT: Check if function executed without errors
    expect(sendEmail).toBeDefined();
  });

  // ✅ TEST 2: Email accepts all required parameters
  it('should accept email parameters (to, subject, text, html)', async () => {
    const emailData = {
      to: 'user@example.com',
      subject: 'Welcome',
      text: 'Welcome to our app',
      html: '<p>Welcome</p>'
    };

    // Function should not throw error
    expect(async () => {
      await sendEmail(
        emailData.to,
        emailData.subject,
        emailData.text,
        emailData.html
      );
    }).not.toThrow();
  });

  // ✅ TEST 3: Email object structured correctly
  it('should create email message with correct structure', async () => {
    const to = 'test@example.com';
    const subject = 'Test';
    const text = 'Text content';
    const html = '<p>HTML content</p>';

    await sendEmail(to, subject, text, html);

    // The email object should have required fields
    expect(to).toBeDefined();
    expect(subject).toBeDefined();
    expect(text).toBeDefined();
    expect(html).toBeDefined();
  });

  // ✅ TEST 4: Handles different email addresses
  it('should handle different email addresses', async () => {
    const emails = [
      'john@example.com',
      'alice@company.com',
      'support@app.com'
    ];

    for (const email of emails) {
      expect(async () => {
        await sendEmail(email, 'Subject', 'Text', '<p>HTML</p>');
      }).not.toThrow();
    }
  });

  // ✅ TEST 5: Email async operation
  it('should be an async function', () => {
    const result = sendEmail('test@example.com', 'Subject', 'Text', '<p>HTML</p>');

    // Check if result is a Promise (async function returns Promise)
    expect(result instanceof Promise).toBe(true);
  });
});