# Productivity Dashboard Tests

This directory contains unit tests and property-based tests for the Productivity Dashboard application.

## Setup

### Option 1: Node.js Environment (Recommended)

1. Install Node.js (v18 or higher recommended)
2. Install dependencies:
   ```bash
   npm install
   ```

### Option 2: Browser-Based Testing (No Node.js Required)

Simply open `tests/run-tests-browser.html` in your web browser to run the Storage Manager property tests.

## Running Tests

### With Node.js:

```bash
# Run all tests
npm test

# Run only property-based tests
npm run test:properties

# Run only unit tests
npm run test:unit

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode (for development)
npm run test:watch
```

### In Browser:

Open `tests/run-tests-browser.html` in any modern web browser and click "Run Tests".

## Test Structure

- `tests/properties/` - Property-based tests using fast-check
- `tests/unit/` - Unit tests for specific scenarios

## Property-Based Tests

Property-based tests verify that certain properties hold true across a wide range of inputs. Each test runs 100 iterations with randomly generated data.

### Storage Manager Properties (Task 2.2)

- **Property 5: User Name Persistence Round-Trip** - Validates that any user name can be stored and retrieved correctly
- **Property 12: Timer Duration Persistence Round-Trip** - Validates that any timer duration (1-120 minutes) can be stored and retrieved correctly
- **Property 24: Theme Persistence Round-Trip** - Validates that theme preferences (light/dark) can be stored and retrieved correctly

## Framework

- **Test Runner**: Vitest
- **Property Testing**: fast-check
- **Environment**: jsdom (for DOM mocking)
