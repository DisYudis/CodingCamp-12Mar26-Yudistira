# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a single-page web application built with vanilla JavaScript, HTML, and CSS. It provides five core features: time-based greeting display, focus timer, task list management, quick links, and theme toggling. All data persists to browser Local Storage, enabling a stateful experience without requiring a backend server.

The application follows a modular architecture where each feature is implemented as a logical component with clear separation of concerns. A centralized Storage Manager handles all Local Storage operations, providing a consistent interface for data persistence and retrieval. The design prioritizes simplicity, maintainability, and cross-browser compatibility.

Key design principles:
- No external dependencies or frameworks
- Single HTML file with semantic structure
- Single CSS file with CSS custom properties for theming
- Single JavaScript file with modular organization
- Immediate persistence of all user actions
- Graceful degradation for corrupted data

## Architecture

### High-Level Structure

```
productivity-dashboard/
├── index.html           # Single HTML file with semantic markup
├── css/
│   └── styles.css      # Single CSS file with theme variables
└── js/
    └── app.js          # Single JavaScript file with all logic
```

### Application Flow

```mermaid
graph TD
    A[Page Load] --> B[Initialize Storage Manager]
    B --> C[Load Data from Local Storage]
    C --> D[Initialize Components]
    D --> E[Render Initial UI]
    E --> F[Attach Event Listeners]
    F --> G[Start Time Updates]
    
    H[User Action] --> I[Update State]
    I --> J[Persist to Local Storage]
    J --> K[Update UI]
    K --> L[Ready for Next Action]
```

### Component Architecture

The application is organized into five logical components, each responsible for a specific feature:

1. **Greeting Display Component**
   - Reads current time and user name from state
   - Updates time display every minute
   - Provides UI for setting user name
   - Calculates time-based greeting message

2. **Focus Timer Component**
   - Manages timer state (running, stopped, reset)
   - Handles countdown logic with setInterval
   - Provides controls for start, stop, reset
   - Supports preset and custom durations
   - Persists duration preference

3. **Task List Component**
   - Manages array of task objects
   - Provides CRUD operations (Create, Read, Update, Delete)
   - Renders task list with completion status
   - Persists all changes immediately

4. **Quick Links Component**
   - Manages array of link objects
   - Provides add and delete operations
   - Renders clickable links that open in new tabs
   - Persists all changes immediately

5. **Theme Manager Component**
   - Toggles between light and dark themes
   - Updates CSS custom properties
   - Persists theme preference

### Storage Manager Module

The Storage Manager provides a centralized interface for all Local Storage operations:

```javascript
const StorageManager = {
  get(key, defaultValue),      // Retrieve and parse data
  set(key, value),              // Stringify and store data
  remove(key),                  // Delete data
  clear(),                      // Clear all data
  isAvailable()                 // Check Local Storage support
}
```

This module handles:
- JSON serialization/deserialization
- Error handling for corrupted data
- Fallback to default values
- Consistent error logging

## Components and Interfaces

### 1. Greeting Display Component

**DOM Elements:**
- `#greeting-message` - Container for greeting text
- `#current-time` - Display for time
- `#current-date` - Display for date
- `#user-name-display` - Display for user name
- `#user-name-input` - Input field for setting name
- `#set-name-button` - Button to save name

**State:**
```javascript
{
  userName: string | null,
  currentTime: Date
}
```

**Functions:**
- `updateGreeting()` - Updates greeting based on current hour
- `updateTime()` - Updates time and date displays
- `setUserName()` - Saves user name to storage
- `getGreetingMessage(hour)` - Returns appropriate greeting string

**Update Frequency:** Every 60 seconds via setInterval

### 2. Focus Timer Component

**DOM Elements:**
- `#timer-display` - Shows MM:SS countdown
- `#timer-start` - Start button
- `#timer-stop` - Stop button
- `#timer-reset` - Reset button
- `#timer-duration-select` - Dropdown for preset durations
- `#timer-custom-input` - Input for custom duration

**State:**
```javascript
{
  duration: number,        // Total duration in seconds
  remaining: number,       // Remaining time in seconds
  isRunning: boolean,      // Timer state
  intervalId: number | null // setInterval reference
}
```

**Functions:**
- `startTimer()` - Begins countdown
- `stopTimer()` - Pauses countdown
- `resetTimer()` - Resets to configured duration
- `updateTimerDisplay()` - Renders MM:SS format
- `setTimerDuration(minutes)` - Configures duration
- `formatTime(seconds)` - Converts seconds to MM:SS

**Update Frequency:** Every 1 second when running

### 3. Task List Component

**DOM Elements:**
- `#task-input` - Input field for new tasks
- `#add-task-button` - Button to add task
- `#task-list` - Container for task items
- `.task-item` - Individual task elements (dynamically created)
- `.task-checkbox` - Completion checkbox
- `.task-text` - Task description
- `.task-edit-button` - Edit button
- `.task-delete-button` - Delete button

**State:**
```javascript
{
  tasks: [
    {
      id: string,           // Unique identifier (timestamp-based)
      text: string,         // Task description
      completed: boolean,   // Completion status
      createdAt: number     // Timestamp
    }
  ]
}
```

**Functions:**
- `addTask(text)` - Creates new task
- `toggleTaskComplete(id)` - Toggles completion status
- `editTask(id, newText)` - Updates task text
- `deleteTask(id)` - Removes task
- `renderTasks()` - Renders entire task list
- `generateTaskId()` - Creates unique ID

### 4. Quick Links Component

**DOM Elements:**
- `#link-title-input` - Input for link title
- `#link-url-input` - Input for link URL
- `#add-link-button` - Button to add link
- `#quick-links-list` - Container for links
- `.link-item` - Individual link elements (dynamically created)
- `.link-anchor` - Clickable link
- `.link-delete-button` - Delete button

**State:**
```javascript
{
  links: [
    {
      id: string,      // Unique identifier
      title: string,   // Display text
      url: string,     // Target URL
      createdAt: number // Timestamp
    }
  ]
}
```

**Functions:**
- `addLink(title, url)` - Creates new link
- `deleteLink(id)` - Removes link
- `renderLinks()` - Renders entire link list
- `validateUrl(url)` - Ensures valid URL format
- `generateLinkId()` - Creates unique ID

### 5. Theme Manager Component

**DOM Elements:**
- `#theme-toggle` - Button or checkbox to toggle theme
- `body` - Root element with theme class

**State:**
```javascript
{
  currentTheme: 'light' | 'dark'
}
```

**Functions:**
- `toggleTheme()` - Switches between themes
- `applyTheme(theme)` - Updates CSS custom properties
- `getSystemTheme()` - Detects OS preference (optional enhancement)

**CSS Custom Properties:**
```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --text-primary: #333333;
  --text-secondary: #666666;
  --accent-color: #4a90e2;
  --border-color: #dddddd;
}

[data-theme="dark"] {
  --bg-primary: #1a1a1a;
  --bg-secondary: #2d2d2d;
  --text-primary: #e0e0e0;
  --text-secondary: #a0a0a0;
  --accent-color: #5ca3f5;
  --border-color: #444444;
}
```

## Data Models

### Local Storage Schema

All data is stored in Local Storage with the following keys and structures:

#### 1. User Name
**Key:** `dashboard_userName`
**Type:** `string | null`
**Example:**
```json
"John Doe"
```

#### 2. Timer Duration Preference
**Key:** `dashboard_timerDuration`
**Type:** `number` (minutes)
**Default:** `25`
**Example:**
```json
25
```

#### 3. Tasks
**Key:** `dashboard_tasks`
**Type:** `Array<Task>`
**Default:** `[]`
**Example:**
```json
[
  {
    "id": "1704067200000",
    "text": "Complete project documentation",
    "completed": false,
    "createdAt": 1704067200000
  },
  {
    "id": "1704070800000",
    "text": "Review pull requests",
    "completed": true,
    "createdAt": 1704070800000
  }
]
```

**Task Object Schema:**
```typescript
interface Task {
  id: string;           // Unique identifier (timestamp string)
  text: string;         // Task description (1-500 characters)
  completed: boolean;   // Completion status
  createdAt: number;    // Unix timestamp in milliseconds
}
```

#### 4. Quick Links
**Key:** `dashboard_links`
**Type:** `Array<Link>`
**Default:** `[]`
**Example:**
```json
[
  {
    "id": "1704067200001",
    "title": "GitHub",
    "url": "https://github.com",
    "createdAt": 1704067200001
  },
  {
    "id": "1704070800002",
    "title": "Documentation",
    "url": "https://developer.mozilla.org",
    "createdAt": 1704070800002
  }
]
```

**Link Object Schema:**
```typescript
interface Link {
  id: string;        // Unique identifier (timestamp string)
  title: string;     // Display text (1-100 characters)
  url: string;       // Valid URL with protocol
  createdAt: number; // Unix timestamp in milliseconds
}
```

#### 5. Theme Preference
**Key:** `dashboard_theme`
**Type:** `'light' | 'dark'`
**Default:** `'light'`
**Example:**
```json
"dark"
```

### Data Validation Rules

1. **User Name:**
   - Optional field
   - Maximum 50 characters
   - Trimmed of leading/trailing whitespace

2. **Timer Duration:**
   - Must be positive integer
   - Range: 1-120 minutes
   - Defaults to 25 if invalid

3. **Task Text:**
   - Required field
   - Minimum 1 character (after trimming)
   - Maximum 500 characters
   - Empty/whitespace-only tasks rejected

4. **Link URL:**
   - Required field
   - Must include protocol (http:// or https://)
   - Basic URL format validation
   - Auto-prepend https:// if missing

5. **Link Title:**
   - Required field
   - Minimum 1 character (after trimming)
   - Maximum 100 characters

### Error Handling for Corrupted Data

When loading data from Local Storage:

1. **Parse Errors:** If JSON.parse fails, log error and use default value
2. **Type Errors:** If data type doesn't match expected schema, use default value
3. **Missing Properties:** If required properties are missing, reconstruct with defaults
4. **Invalid Values:** If values fail validation, sanitize or use defaults

Example error handling:
```javascript
function loadTasks() {
  try {
    const data = localStorage.getItem('dashboard_tasks');
    if (!data) return [];
    
    const tasks = JSON.parse(data);
    if (!Array.isArray(tasks)) {
      console.error('Tasks data is not an array');
      return [];
    }
    
    // Validate each task
    return tasks.filter(task => {
      return task.id && 
             typeof task.text === 'string' && 
             typeof task.completed === 'boolean';
    });
  } catch (error) {
    console.error('Failed to load tasks:', error);
    return [];
  }
}
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Time Format Display

For any valid Date object, the time formatting function should return a string in either 12-hour format (with AM/PM) or 24-hour format (HH:MM).

**Validates: Requirements 1.1**

### Property 2: Date Format Display

For any valid Date object, the date formatting function should return a string containing the day of week, month name, and day number.

**Validates: Requirements 1.2**

### Property 3: Greeting Message Based on Hour

For any hour value from 0-23, the greeting function should return "Good Morning" for hours 5-11, "Good Afternoon" for hours 12-16, and "Good Evening" for hours 17-4.

**Validates: Requirements 1.3, 1.4, 1.5**

### Property 4: User Name in Greeting

For any non-empty user name string, the greeting display function should include that user name in the returned greeting text.

**Validates: Requirements 1.6**

### Property 5: User Name Persistence Round-Trip

For any valid user name string, setting the user name and then retrieving it from Local Storage should return the same value.

**Validates: Requirements 1.8**

### Property 6: Timer Display Format

For any non-negative integer representing seconds, the timer formatting function should return a string in MM:SS format where MM is zero-padded minutes and SS is zero-padded seconds.

**Validates: Requirements 2.1**

### Property 7: Timer Start Behavior

For any timer in stopped state with a configured duration, starting the timer should set the state to running and begin countdown from the configured duration.

**Validates: Requirements 2.3**

### Property 8: Timer Stop Behavior

For any running timer with remaining time, stopping the timer should preserve the remaining time and set the state to stopped.

**Validates: Requirements 2.4**

### Property 9: Timer Reset Behavior

For any timer in any state, resetting the timer should restore the remaining time to the configured duration and set the state to stopped.

**Validates: Requirements 2.5**

### Property 10: Timer Auto-Stop at Zero

For any running timer, when the remaining time reaches zero, the timer should automatically transition to stopped state.

**Validates: Requirements 2.6**

### Property 11: Custom Duration Support

For any positive integer duration in minutes (within valid range 1-120), setting a custom timer duration should configure the timer to that duration in seconds.

**Validates: Requirements 2.8**

### Property 12: Timer Duration Persistence Round-Trip

For any valid timer duration in minutes, setting the duration preference and then reloading the application should restore the same duration value.

**Validates: Requirements 2.9, 2.10**

### Property 13: Task Persistence Round-Trip

For any array of valid task objects, saving tasks to Local Storage and then loading them should return an equivalent array with all tasks preserved.

**Validates: Requirements 3.2, 3.10**

### Property 14: Task Display All

For any array of task objects in storage, the render function should produce output that includes all task text descriptions.

**Validates: Requirements 3.3**

### Property 15: Task Completion Persistence

For any task in the task list, toggling its completion status should update the corresponding task object in Local Storage with the new completion value.

**Validates: Requirements 3.5**

### Property 16: Task Edit Persistence

For any task in the task list and any valid new text string, editing the task text should update the corresponding task object in Local Storage with the new text.

**Validates: Requirements 3.7**

### Property 17: Task Deletion Persistence

For any task in the task list, deleting the task should remove the corresponding task object from the Local Storage array.

**Validates: Requirements 3.9**

### Property 18: Task Visual Distinction

For any task object, the rendered HTML should apply different CSS classes or attributes based on the completion status, allowing visual distinction between completed and incomplete tasks.

**Validates: Requirements 3.11**

### Property 19: Link Persistence Round-Trip

For any array of valid link objects, saving links to Local Storage and then loading them should return an equivalent array with all links preserved.

**Validates: Requirements 4.2, 4.7**

### Property 20: Link Display All

For any array of link objects in storage, the render function should produce output that includes all link titles and URLs.

**Validates: Requirements 4.3**

### Property 21: Link Deletion Persistence

For any link in the quick links list, deleting the link should remove the corresponding link object from the Local Storage array.

**Validates: Requirements 4.6**

### Property 22: Theme Toggle Behavior

For any current theme value (light or dark), toggling the theme should switch to the opposite theme value.

**Validates: Requirements 5.3**

### Property 23: Theme Application

For any theme value (light or dark), applying the theme should update the document's data-theme attribute or CSS custom properties to match the selected theme.

**Validates: Requirements 5.4**

### Property 24: Theme Persistence Round-Trip

For any valid theme value (light or dark), setting the theme preference and then reloading the application should restore the same theme value.

**Validates: Requirements 5.5, 5.6**

### Property 25: Corrupted Data Handling

For any corrupted or invalid JSON data in Local Storage, the loading function should catch the error, log it to the console, and return the appropriate default value without crashing.

**Validates: Requirements 6.8**

## Error Handling

### Local Storage Errors

**Quota Exceeded:**
- Catch `QuotaExceededError` when writing to Local Storage
- Display user-friendly message suggesting data cleanup
- Gracefully degrade by keeping data in memory only
- Log error to console for debugging

**Storage Unavailable:**
- Check `localStorage` availability on initialization
- If unavailable (private browsing, disabled), show warning message
- Fall back to in-memory storage for session
- Disable persistence features gracefully

**Parse Errors:**
- Wrap all `JSON.parse()` calls in try-catch blocks
- Log specific error details to console
- Return default values for corrupted data
- Continue application execution

### User Input Validation

**Task Text:**
- Trim whitespace before validation
- Reject empty strings with inline error message
- Enforce maximum length (500 characters)
- Sanitize HTML to prevent XSS

**Link URL:**
- Validate URL format with regex or URL constructor
- Auto-prepend `https://` if protocol missing
- Show inline error for invalid URLs
- Prevent submission until valid

**Link Title:**
- Trim whitespace before validation
- Reject empty strings with inline error message
- Enforce maximum length (100 characters)

**User Name:**
- Trim whitespace before saving
- Enforce maximum length (50 characters)
- Allow empty value (clears name)

**Timer Duration:**
- Validate positive integer
- Enforce range: 1-120 minutes
- Show inline error for invalid values
- Prevent submission until valid

### Timer Edge Cases

**Page Visibility:**
- Timer continues running when tab is inactive
- No compensation for time drift (acceptable for focus timer)
- Consider using `requestAnimationFrame` for better accuracy (optional enhancement)

**Multiple Instances:**
- Each browser tab maintains independent timer state
- No synchronization between tabs (acceptable for single-user app)
- Local Storage updates from one tab don't affect running timers in other tabs

### Network Errors

Not applicable - this is a fully client-side application with no network requests.

## Testing Strategy

### Dual Testing Approach

The application will use both unit testing and property-based testing to ensure comprehensive coverage:

**Unit Tests** focus on:
- Specific examples demonstrating correct behavior
- Edge cases (empty data, boundary values, corrupted data)
- Error conditions and error handling paths
- Integration between components

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Validating the 25 correctness properties defined above

Both testing approaches are complementary and necessary. Unit tests catch concrete bugs and verify specific scenarios, while property-based tests verify general correctness across a wide range of inputs.

### Property-Based Testing Configuration

**Library Selection:**
- JavaScript: Use `fast-check` library for property-based testing
- Install via npm: `npm install --save-dev fast-check`

**Test Configuration:**
- Each property test must run minimum 100 iterations
- Use appropriate generators for each data type (strings, numbers, dates, arrays)
- Each test must reference its design document property with a comment tag

**Tag Format:**
```javascript
// Feature: productivity-dashboard, Property 1: Time Format Display
test('time formatting returns valid 12-hour or 24-hour format', () => {
  fc.assert(
    fc.property(fc.date(), (date) => {
      const formatted = formatTime(date);
      // Assertions here
    }),
    { numRuns: 100 }
  );
});
```

### Test Organization

```
productivity-dashboard/
├── tests/
│   ├── unit/
│   │   ├── storage-manager.test.js
│   │   ├── greeting.test.js
│   │   ├── timer.test.js
│   │   ├── tasks.test.js
│   │   ├── links.test.js
│   │   └── theme.test.js
│   └── properties/
│       ├── greeting-properties.test.js
│       ├── timer-properties.test.js
│       ├── tasks-properties.test.js
│       ├── links-properties.test.js
│       └── theme-properties.test.js
```

### Unit Test Coverage

**Storage Manager:**
- Test get/set/remove operations
- Test JSON serialization/deserialization
- Test error handling for corrupted data
- Test default value returns
- Test Local Storage availability check

**Greeting Display:**
- Test specific greeting messages for sample hours
- Test date formatting with known dates
- Test user name inclusion/exclusion
- Test empty user name handling

**Focus Timer:**
- Test preset durations (15, 25, 45 minutes)
- Test timer state transitions
- Test format function with boundary values (0, 59, 3599 seconds)
- Test auto-stop at zero
- Test custom duration validation

**Task List:**
- Test adding task with valid text
- Test rejecting empty/whitespace-only tasks
- Test toggling completion status
- Test editing task text
- Test deleting tasks
- Test rendering with empty list
- Test rendering with multiple tasks

**Quick Links:**
- Test adding link with valid URL
- Test URL validation and auto-prepending protocol
- Test deleting links
- Test rendering with empty list
- Test rendering with multiple links

**Theme Manager:**
- Test toggling between light and dark
- Test applying theme updates CSS properties
- Test default theme when no preference exists

### Property-Based Test Coverage

Each of the 25 correctness properties defined in this document must have a corresponding property-based test:

1. **Property 1-6:** Greeting and time formatting properties
2. **Property 7-12:** Timer behavior and persistence properties
3. **Property 13-18:** Task management and persistence properties
4. **Property 19-21:** Link management and persistence properties
5. **Property 22-24:** Theme management and persistence properties
6. **Property 25:** Error handling property

### Test Execution

**Test Runner:** Use Jest or Vitest as the test runner

**Running Tests:**
```bash
npm test                    # Run all tests
npm test -- --coverage      # Run with coverage report
npm test unit              # Run only unit tests
npm test properties        # Run only property tests
```

**Coverage Goals:**
- Minimum 80% code coverage
- 100% coverage of Storage Manager module
- All 25 correctness properties implemented as tests

### Manual Testing Checklist

Some requirements require manual verification:

**Browser Compatibility (Requirement 7):**
- [ ] Test in Chrome (latest)
- [ ] Test in Firefox (latest)
- [ ] Test in Edge (latest)
- [ ] Test in Safari (latest)

**Performance (Requirement 8):**
- [ ] Verify initial load time < 500ms
- [ ] Verify UI feedback < 50ms
- [ ] Verify timer updates every second
- [ ] Verify greeting updates every minute

**Deployment (Requirement 10):**
- [ ] Test opening index.html directly in browser
- [ ] Test serving from local web server
- [ ] Test packaging as browser extension

**Visual Design (Requirement 8):**
- [ ] Verify clean visual hierarchy
- [ ] Verify appropriate spacing and typography
- [ ] Verify theme colors are accessible (WCAG contrast ratios)

