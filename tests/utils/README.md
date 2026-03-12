# Test Utilities Documentation

This directory contains reusable test utilities, mocks, and helper functions for the Productivity Dashboard test suite.

## Overview

The test utilities provide:
- **Local Storage Mock**: In-memory localStorage implementation for testing
- **DOM Mock Utilities**: Mock DOM elements and document objects
- **Test Data Generators**: Functions to generate valid test data
- **Assertion Helpers**: Common assertions for validating data structures
- **Time and Date Helpers**: Utilities for testing time-based features
- **Console Mock Helpers**: Functions to suppress console output in tests
- **Timer Helpers**: Time formatting and parsing utilities
- **Async Helpers**: Utilities for testing asynchronous behavior

## Installation

Import the utilities you need in your test files:

```javascript
import {
    LocalStorageMock,
    setupLocalStorageMock,
    createMockElement,
    createMockDashboardDOM,
    generateTask,
    generateTasks,
    generateLink,
    generateLinks,
    assertValidTask,
    assertValidLink,
    assertTaskArraysEqual,
    mockConsoleError,
    formatTime,
    wait
} from '../utils/test-helpers.js';
```

## Local Storage Mock

### LocalStorageMock Class

A complete mock implementation of browser localStorage:

```javascript
import { LocalStorageMock, setupLocalStorageMock } from '../utils/test-helpers.js';

describe('My Test Suite', () => {
    beforeEach(() => {
        setupLocalStorageMock();
    });

    test('should store data', () => {
        localStorage.setItem('key', 'value');
        expect(localStorage.getItem('key')).toBe('value');
    });
});
```

### createFailingLocalStorageMock

Create a localStorage mock that throws errors for testing error handling:

```javascript
import { createFailingLocalStorageMock } from '../utils/test-helpers.js';

test('should handle storage errors', () => {
    global.localStorage = createFailingLocalStorageMock('setItem', 'QuotaExceededError');
    
    // Test error handling code
});
```

## DOM Mock Utilities

### createMockElement

Create a mock DOM element with common properties and methods:

```javascript
import { createMockElement } from '../utils/test-helpers.js';

const button = createMockElement('button', { 
    id: 'my-button',
    className: 'btn primary'
});

button.textContent = 'Click me';
button.click(); // Triggers click event listeners
```

### createMockDashboardDOM

Create a complete mock DOM structure for the dashboard:

```javascript
import { createMockDashboardDOM } from '../utils/test-helpers.js';

const mockDOM = createMockDashboardDOM();

// Access any dashboard element
mockDOM.taskInput.value = 'New task';
mockDOM.addTaskButton.click();
```

### createMockDocument

Create a mock document object with getElementById support:

```javascript
import { createMockDocument } from '../utils/test-helpers.js';

const elements = {
    'my-element': createMockElement('div', { id: 'my-element' })
};

const mockDoc = createMockDocument(elements);
const element = mockDoc.getElementById('my-element');
```

## Test Data Generators

### generateTask

Generate a single task object:

```javascript
import { generateTask } from '../utils/test-helpers.js';

const task = generateTask({
    text: 'Custom task text',
    completed: true
});

// Returns: { id, text, completed, createdAt }
```

### generateTasks

Generate multiple task objects:

```javascript
import { generateTasks } from '../utils/test-helpers.js';

const tasks = generateTasks(5); // Creates 5 tasks
const completedTasks = generateTasks(3, { completed: true });
```

### generateLink

Generate a single link object:

```javascript
import { generateLink } from '../utils/test-helpers.js';

const link = generateLink({
    title: 'GitHub',
    url: 'https://github.com'
});

// Returns: { id, title, url, createdAt }
```

### generateLinks

Generate multiple link objects:

```javascript
import { generateLinks } from '../utils/test-helpers.js';

const links = generateLinks(5); // Creates 5 links
```

### generateAppState

Generate a complete application state:

```javascript
import { generateAppState } from '../utils/test-helpers.js';

const state = generateAppState({
    userName: 'John Doe',
    tasks: generateTasks(3),
    theme: 'dark'
});
```

## Assertion Helpers

### assertValidTask

Validate that a task object has all required properties:

```javascript
import { assertValidTask } from '../utils/test-helpers.js';

const task = { id: '1', text: 'Task', completed: false, createdAt: Date.now() };
assertValidTask(task); // Throws if invalid
```

### assertValidLink

Validate that a link object has all required properties:

```javascript
import { assertValidLink } from '../utils/test-helpers.js';

const link = { id: '1', title: 'Link', url: 'https://example.com', createdAt: Date.now() };
assertValidLink(link); // Throws if invalid
```

### assertTaskArraysEqual

Compare two task arrays for equality:

```javascript
import { assertTaskArraysEqual } from '../utils/test-helpers.js';

const expected = [task1, task2];
const actual = loadTasksFromStorage();
assertTaskArraysEqual(actual, expected);
```

### assertLinkArraysEqual

Compare two link arrays for equality:

```javascript
import { assertLinkArraysEqual } from '../utils/test-helpers.js';

const expected = [link1, link2];
const actual = loadLinksFromStorage();
assertLinkArraysEqual(actual, expected);
```

### assertTaskListRendered

Validate that a task list DOM element contains expected tasks:

```javascript
import { assertTaskListRendered } from '../utils/test-helpers.js';

const taskList = createMockElement('ul');
renderTasks(taskList, tasks);
assertTaskListRendered(taskList, tasks);
```

### assertLinkListRendered

Validate that a link list DOM element contains expected links:

```javascript
import { assertLinkListRendered } from '../utils/test-helpers.js';

const linkList = createMockElement('ul');
renderLinks(linkList, links);
assertLinkListRendered(linkList, links);
```

### assertStorageContains

Validate that localStorage contains expected data:

```javascript
import { assertStorageContains } from '../utils/test-helpers.js';

StorageManager.set('dashboard_tasks', tasks);
assertStorageContains('dashboard_tasks', tasks);
```

### assertValidTimerFormat

Validate timer display format (MM:SS):

```javascript
import { assertValidTimerFormat } from '../utils/test-helpers.js';

const display = '25:00';
assertValidTimerFormat(display); // Passes
```

### assertValidGreeting

Validate greeting message format:

```javascript
import { assertValidGreeting } from '../utils/test-helpers.js';

const greeting = 'Good Morning, John!';
assertValidGreeting(greeting, 'Good Morning', 'John');
```

## Time and Date Helpers

### createDateAtHour

Create a Date object for a specific hour:

```javascript
import { createDateAtHour } from '../utils/test-helpers.js';

const morningDate = createDateAtHour(8);  // 8:00 AM
const eveningDate = createDateAtHour(20); // 8:00 PM
```

### createDatesForAllHours

Create Date objects for all 24 hours:

```javascript
import { createDatesForAllHours } from '../utils/test-helpers.js';

const allHours = createDatesForAllHours();
allHours.forEach(date => {
    const greeting = getGreetingMessage(date.getHours());
    // Test greeting for each hour
});
```

## Console Mock Helpers

### mockConsoleError

Suppress console.error output in tests:

```javascript
import { mockConsoleError } from '../utils/test-helpers.js';

describe('Error Handling', () => {
    beforeEach(() => {
        mockConsoleError();
    });

    test('should handle errors gracefully', () => {
        // Test code that logs errors
        expect(console.error).toHaveBeenCalled();
    });
});
```

### mockConsoleLog

Suppress console.log output in tests:

```javascript
import { mockConsoleLog } from '../utils/test-helpers.js';

beforeEach(() => {
    mockConsoleLog();
});
```

## Timer Helpers

### formatTime

Convert seconds to MM:SS format:

```javascript
import { formatTime } from '../utils/test-helpers.js';

expect(formatTime(125)).toBe('02:05');
expect(formatTime(3600)).toBe('60:00');
```

### parseTimeString

Convert MM:SS format to seconds:

```javascript
import { parseTimeString } from '../utils/test-helpers.js';

expect(parseTimeString('02:05')).toBe(125);
expect(parseTimeString('60:00')).toBe(3600);
```

## Async Helpers

### wait

Wait for a specified number of milliseconds:

```javascript
import { wait } from '../utils/test-helpers.js';

test('should wait', async () => {
    await wait(100); // Wait 100ms
    // Continue test
});
```

### waitFor

Wait for a condition to become true:

```javascript
import { waitFor } from '../utils/test-helpers.js';

test('should wait for condition', async () => {
    let ready = false;
    setTimeout(() => ready = true, 100);
    
    await waitFor(() => ready, 1000, 50);
    expect(ready).toBe(true);
});
```

## Complete Example

Here's a complete example using multiple utilities:

```javascript
import { describe, test, expect, beforeEach } from 'vitest';
import {
    setupLocalStorageMock,
    createMockDashboardDOM,
    generateTasks,
    assertTaskArraysEqual,
    assertTaskListRendered,
    mockConsoleError
} from '../utils/test-helpers.js';

describe('Task List Integration', () => {
    let mockDOM;
    
    beforeEach(() => {
        setupLocalStorageMock();
        mockConsoleError();
        mockDOM = createMockDashboardDOM();
    });

    test('should persist and render tasks', () => {
        // Generate test data
        const tasks = generateTasks(3);
        
        // Save to storage
        StorageManager.set('dashboard_tasks', tasks);
        
        // Verify storage
        const stored = StorageManager.get('dashboard_tasks', []);
        assertTaskArraysEqual(stored, tasks);
        
        // Render tasks
        renderTasks(mockDOM.taskList, tasks);
        
        // Verify rendering
        assertTaskListRendered(mockDOM.taskList, tasks);
    });
});
```

## Best Practices

1. **Always use setupLocalStorageMock() in beforeEach** to ensure clean state between tests
2. **Use mockConsoleError()** when testing error conditions to keep test output clean
3. **Use data generators** instead of manually creating test objects for consistency
4. **Use assertion helpers** to reduce boilerplate and improve test readability
5. **Import only what you need** to keep test files focused and maintainable

## Contributing

When adding new utilities:
1. Add the function to `test-helpers.js`
2. Document it in this README with examples
3. Include JSDoc comments in the code
4. Add unit tests if the utility is complex
