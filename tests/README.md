/**
 * README - Test Structure
 * Guide for understanding test folder organization
 */

# Test Folder Structure

## 📁 Directory Layout

```
tests/
├── setup.js                    # Test environment setup
├── unit/                       # Unit tests (56 tests)
│   ├── token.test.js
│   ├── user.validator.test.js
│   ├── mailer.test.js
│   ├── auth.service.test.js
│   ├── user.service.test.js
│   ├── ticket.service.test.js
│   └── message.service.test.js
├── integration/                # Integration tests (coming soon)
│   └── README.md
├── fixtures/                   # Test data
│   └── testData.js            # Mock users, tickets, messages
├── mocks/                      # Mock modules
│   └── mockDatabase.js        # Database mocks
└── helpers/                    # Test utilities
    └── testHelpers.js         # Helper functions
```

## 🎯 What's in Each Folder?

### 📝 `unit/` - Unit Tests
- **Purpose**: Test individual functions in isolation
- **Files**: 7 test files covering all services and utilities
- **Run**: `npm test` or `npm test -- tests/unit/`

### 🔗 `integration/` - Integration Tests
- **Purpose**: Test how components work together
- **Status**: Ready for expansion
- **Example**: Testing auth + email together

### 🗂️ `fixtures/` - Test Data
- **Purpose**: Reusable mock data
- **Contains**: mockUsers, mockTickets, mockMessages, invalidUserData
- **Usage**: Import and use in any test file

### 🎭 `mocks/` - Mock Modules
- **Purpose**: Simulate database and external services
- **Contains**: mockDatabaseUser, mockDatabaseTicket, mockDatabaseMessage
- **Usage**: Mock database calls in tests

### 🛠️ `helpers/` - Test Utilities
- **Purpose**: Helper functions for tests
- **Contains**: mockUser(), mockTicket(), sleep(), generateRandomEmail()
- **Usage**: Use in test setup and assertions

### ⚙️ `setup.js` - Configuration
- **Purpose**: Initialize test environment
- **Contains**: Environment variables, global setup
- **Runs**: Before all tests

## 📖 How to Use

### Run All Tests
```bash
npm test
```

### Run Specific Test File
```bash
npm test -- tests/unit/auth.service.test.js
```

### Run Unit Tests Only
```bash
npm test -- tests/unit/
```

### Run with UI
```bash
npm test:ui
```

### Generate Coverage Report
```bash
npm test:coverage
```

## 📊 Test Statistics

- **Total Test Files**: 7
- **Total Tests**: 56
- **Total Lines of Code**: 1,197
- **Coverage Areas**:
  - ✅ Token Generation (4 tests)
  - ✅ User Validation (5 tests)
  - ✅ Email Service (5 tests)
  - ✅ Authentication (10 tests)
  - ✅ User Management (10 tests)
  - ✅ Ticket Management (12 tests)
  - ✅ Message Service (10 tests)

## 🔧 Adding New Tests

### Step 1: Create Test File
```bash
# Create in tests/unit/
touch tests/unit/myfeature.test.js
```

### Step 2: Import Helpers
```javascript
import { describe, it, expect, vi } from 'vitest';
import { mockUser, mockTicket } from '../helpers/testHelpers.js';
import { mockUsers, mockTickets } from '../fixtures/testData.js';
```

### Step 3: Write Tests
```javascript
describe('My Feature Tests', () => {
  it('should do something', () => {
    const user = mockUser({ id: 99 });
    expect(user.id).toBe(99);
  });
});
```

## 📝 File Naming Conventions

- **Test Files**: `*.test.js` (e.g., auth.service.test.js)
- **Mock Files**: `mock*.js` (e.g., mockDatabase.js)
- **Helper Files**: `*Helpers.js` (e.g., testHelpers.js)
- **Fixture Files**: `*Data.js` (e.g., testData.js)

## 🚀 Best Practices

1. ✅ Keep tests in `unit/` folder
2. ✅ Use mock data from `fixtures/`
3. ✅ Use helpers from `helpers/`
4. ✅ Use mocks from `mocks/`
5. ✅ One test file per source file
6. ✅ Descriptive test names
7. ✅ Arrange-Act-Assert pattern

## 📞 Questions?

Refer to individual test files for examples of:
- How to mock functions
- How to test async operations
- How to test error cases
- How to use test helpers
