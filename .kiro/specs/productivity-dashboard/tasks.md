# Implementation Plan: Productivity Dashboard

## Overview

This plan breaks down the implementation of the Productivity Dashboard into discrete, actionable coding tasks. The dashboard is a single-page web application built with vanilla JavaScript, HTML, and CSS. All data persists to browser Local Storage. The implementation follows a modular approach with clear separation of concerns.

The tasks are organized to build incrementally: first establishing the project structure and storage foundation, then implementing each of the five core components (Greeting Display, Focus Timer, Task List, Quick Links, Theme Manager), and finally integrating everything with comprehensive testing.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create directory structure: `css/`, `js/`, `tests/unit/`, `tests/properties/`
  - Create `index.html` with semantic HTML structure for all five components
  - Include meta tags for viewport and charset
  - Link to `css/styles.css` and `js/app.js`
  - Add DOM elements with IDs for: greeting display, timer controls, task list, quick links, theme toggle
  - _Requirements: 9.3, 9.4, 10.1, 10.5_

- [x] 2. Implement Storage Manager module
  - [x] 2.1 Create Storage Manager with core methods
    - Implement `get(key, defaultValue)` with JSON parsing and error handling
    - Implement `set(key, value)` with JSON stringification
    - Implement `remove(key)` and `clear()` methods
    - Implement `isAvailable()` to check Local Storage support
    - Handle QuotaExceededError and parse errors gracefully
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 9.1_

  - [x] 2.2 Write property test for Storage Manager
    - **Property 5: User Name Persistence Round-Trip**
    - **Property 12: Timer Duration Persistence Round-Trip**
    - **Property 24: Theme Persistence Round-Trip**
    - **Validates: Requirements 1.8, 2.9, 2.10, 5.5, 5.6**

  - [x] 2.3 Write unit tests for Storage Manager
    - Test get/set/remove operations with various data types
    - Test JSON serialization edge cases
    - Test corrupted data handling
    - Test Local Storage unavailability
    - _Requirements: 6.8_

- [x] 3. Implement CSS styling with theme support
  - Create CSS custom properties for light theme (colors, spacing, typography)
  - Create `[data-theme="dark"]` selector with dark theme variables
  - Style all five component sections with responsive layout
  - Add visual feedback styles for interactive elements (hover, focus, active states)
  - Ensure clean visual hierarchy and minimal design aesthetic
  - _Requirements: 5.1, 5.4, 8.5, 8.6, 9.3_

- [x] 4. Implement Greeting Display component
  - [x] 4.1 Create greeting logic and time formatting
    - Implement `getGreetingMessage(hour)` returning appropriate greeting based on hour (5-11: Morning, 12-16: Afternoon, 17-4: Evening)
    - Implement `formatTime(date)` returning time in 12-hour format with AM/PM
    - Implement `formatDate(date)` returning day of week, month, and day
    - Implement `updateGreeting()` to update greeting message with user name if available
    - Implement `updateTime()` to update time and date displays
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x] 4.2 Write property tests for greeting display
    - **Property 1: Time Format Display**
    - **Property 2: Date Format Display**
    - **Property 3: Greeting Message Based on Hour**
    - **Property 4: User Name in Greeting**
    - **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6**

  - [x] 4.3 Implement user name setting functionality
    - Add event listener for set name button
    - Validate and trim user name input (max 50 characters)
    - Save user name to Local Storage using Storage Manager
    - Update greeting display immediately after setting name
    - Show/hide name input based on whether name is set
    - _Requirements: 1.7, 1.8_

  - [x] 4.4 Initialize greeting on page load
    - Load user name from Local Storage on initialization
    - Start setInterval to update time every 60 seconds
    - Update greeting and time immediately on load
    - _Requirements: 1.6, 1.7, 8.3_

  - [x] 4.5 Write unit tests for greeting component
    - Test specific greeting messages for sample hours (6am, 1pm, 8pm, 3am)
    - Test date formatting with known dates
    - Test user name inclusion and exclusion
    - Test empty user name handling
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

- [x] 5. Checkpoint - Verify greeting component
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Focus Timer component
  - [x] 6.1 Create timer state and formatting logic
    - Initialize timer state object with duration, remaining, isRunning, intervalId
    - Implement `formatTime(seconds)` returning MM:SS format with zero-padding
    - Implement `updateTimerDisplay()` to render current remaining time
    - Load timer duration preference from Local Storage (default 25 minutes)
    - _Requirements: 2.1, 2.10, 2.11_

  - [x] 6.2 Write property tests for timer formatting and state
    - **Property 6: Timer Display Format**
    - **Property 11: Custom Duration Support**
    - **Validates: Requirements 2.1, 2.8**

  - [x] 6.3 Implement timer control functions
    - Implement `startTimer()` to begin countdown with setInterval (1 second)
    - Implement `stopTimer()` to pause countdown and clear interval
    - Implement `resetTimer()` to restore duration and stop timer
    - Handle auto-stop when remaining time reaches zero
    - Provide visual feedback within 50ms for all button clicks
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.6, 8.2, 8.4_

  - [x] 6.4 Write property tests for timer behavior
    - **Property 7: Timer Start Behavior**
    - **Property 8: Timer Stop Behavior**
    - **Property 9: Timer Reset Behavior**
    - **Property 10: Timer Auto-Stop at Zero**
    - **Validates: Requirements 2.3, 2.4, 2.5, 2.6**

  - [x] 6.5 Implement timer duration configuration
    - Add event listener for preset duration select (15, 25, 45 minutes)
    - Add event listener for custom duration input (validate 1-120 minutes range)
    - Save duration preference to Local Storage when changed
    - Update timer display when duration changes
    - _Requirements: 2.7, 2.8, 2.9_

  - [x] 6.6 Write unit tests for timer component
    - Test preset durations (15, 25, 45 minutes)
    - Test timer state transitions (stopped → running → stopped)
    - Test format function with boundary values (0, 59, 3599 seconds)
    - Test auto-stop at zero
    - Test custom duration validation (reject 0, 121, negative values)
    - _Requirements: 2.1, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

- [x] 7. Checkpoint - Verify timer component
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement Task List component
  - [x] 8.1 Create task data model and ID generation
    - Implement `generateTaskId()` using timestamp
    - Define task object structure: {id, text, completed, createdAt}
    - Implement task validation: trim whitespace, reject empty, max 500 characters
    - Load tasks array from Local Storage on initialization (default empty array)
    - _Requirements: 3.10, 9.1_

  - [x] 8.2 Implement task CRUD operations
    - Implement `addTask(text)` to create new task object and persist to storage
    - Implement `toggleTaskComplete(id)` to update completion status and persist
    - Implement `editTask(id, newText)` to update task text and persist
    - Implement `deleteTask(id)` to remove task and persist
    - Ensure all operations update Local Storage within 100ms
    - _Requirements: 3.1, 3.2, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 6.6_

  - [x] 8.3 Write property tests for task operations
    - **Property 13: Task Persistence Round-Trip**
    - **Property 15: Task Completion Persistence**
    - **Property 16: Task Edit Persistence**
    - **Property 17: Task Deletion Persistence**
    - **Validates: Requirements 3.2, 3.5, 3.7, 3.9, 3.10**

  - [x] 8.4 Implement task list rendering
    - Implement `renderTasks()` to generate HTML for all tasks
    - Create task item elements with checkbox, text, edit button, delete button
    - Apply different CSS classes for completed vs incomplete tasks
    - Add event listeners for checkbox, edit, and delete actions
    - Display all tasks from storage on page load
    - _Requirements: 3.3, 3.11_

  - [x] 8.5 Write property tests for task display
    - **Property 14: Task Display All**
    - **Property 18: Task Visual Distinction**
    - **Validates: Requirements 3.3, 3.11**

  - [x] 8.6 Write unit tests for task component
    - Test adding task with valid text
    - Test rejecting empty/whitespace-only tasks
    - Test toggling completion status
    - Test editing task text
    - Test deleting tasks
    - Test rendering with empty list and multiple tasks
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.11_

- [x] 9. Checkpoint - Verify task list component
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Implement Quick Links component
  - [x] 10.1 Create link data model and validation
    - Implement `generateLinkId()` using timestamp
    - Define link object structure: {id, title, url, createdAt}
    - Implement `validateUrl(url)` to check format and auto-prepend https:// if missing
    - Validate title: trim whitespace, reject empty, max 100 characters
    - Load links array from Local Storage on initialization (default empty array)
    - _Requirements: 4.7, 9.1_

  - [x] 10.2 Implement link add and delete operations
    - Implement `addLink(title, url)` to create new link object and persist to storage
    - Implement `deleteLink(id)` to remove link and persist
    - Add event listeners for add link button with input validation
    - Ensure all operations update Local Storage within 100ms
    - _Requirements: 4.1, 4.2, 4.5, 4.6, 6.6_

  - [x] 10.3 Write property tests for link operations
    - **Property 19: Link Persistence Round-Trip**
    - **Property 21: Link Deletion Persistence**
    - **Validates: Requirements 4.2, 4.6, 4.7**

  - [x] 10.4 Implement link list rendering
    - Implement `renderLinks()` to generate HTML for all links
    - Create link item elements with clickable anchor (target="_blank") and delete button
    - Add event listeners for link clicks and delete actions
    - Display all links from storage on page load
    - _Requirements: 4.3, 4.4_

  - [x] 10.5 Write property test for link display
    - **Property 20: Link Display All**
    - **Validates: Requirements 4.3**

  - [x] 10.6 Write unit tests for quick links component
    - Test adding link with valid URL
    - Test URL validation and auto-prepending https://
    - Test deleting links
    - Test rendering with empty list and multiple links
    - Test link opens in new tab (target="_blank")
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 11. Checkpoint - Verify quick links component
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Implement Theme Manager component
  - [x] 12.1 Create theme toggle functionality
    - Implement `toggleTheme()` to switch between 'light' and 'dark'
    - Implement `applyTheme(theme)` to update document's data-theme attribute
    - Load theme preference from Local Storage on initialization (default 'light')
    - Save theme preference to Local Storage when changed
    - _Requirements: 5.1, 5.2, 5.3, 5.5, 5.6, 5.7_

  - [x] 12.2 Write property tests for theme management
    - **Property 22: Theme Toggle Behavior**
    - **Property 23: Theme Application**
    - **Validates: Requirements 5.3, 5.4**

  - [x] 12.3 Add theme toggle UI and event listener
    - Add event listener for theme toggle button/checkbox
    - Apply theme immediately on toggle with visual feedback
    - Update all component styles based on CSS custom properties
    - _Requirements: 5.2, 5.4, 8.2_

  - [x] 12.4 Write unit tests for theme component
    - Test toggling between light and dark
    - Test applying theme updates data-theme attribute
    - Test default theme when no preference exists
    - Test theme persistence after reload
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [x] 13. Implement application initialization and integration
  - [x] 13.1 Create main initialization function
    - Check Local Storage availability with Storage Manager
    - Initialize all components in correct order
    - Load all data from Local Storage
    - Render initial UI for all components
    - Attach all event listeners
    - Start time update interval for greeting
    - _Requirements: 6.7, 8.1, 9.2_

  - [x] 13.2 Add error handling for corrupted data
    - Wrap all data loading in try-catch blocks
    - Log errors to console with descriptive messages
    - Fall back to default values for corrupted data
    - Display user-friendly warning if Local Storage unavailable
    - _Requirements: 6.8_

  - [x] 13.3 Write property test for error handling
    - **Property 25: Corrupted Data Handling**
    - **Validates: Requirements 6.8**

  - [x] 13.4 Write integration tests
    - Test complete user flow: set name, start timer, add task, add link, toggle theme
    - Test data persistence across simulated page reload
    - Test multiple components interacting without conflicts
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.7_

- [x] 14. Set up testing infrastructure
  - [x] 14.1 Configure test environment
    - Install Jest or Vitest as test runner
    - Install fast-check for property-based testing
    - Create test configuration file
    - Set up test scripts in package.json (test, test:unit, test:properties, test:coverage)
    - Configure coverage reporting (minimum 80% target)
    - _Requirements: 9.1_

  - [x] 14.2 Create test utilities and mocks
    - Create Local Storage mock for testing
    - Create DOM mock utilities for component testing
    - Create test data generators for tasks and links
    - Add helper functions for common test assertions
    - _Requirements: 9.1_

- [x] 15. Final polish and code organization
  - [x] 15.1 Add code comments and documentation
    - Add JSDoc comments for all major functions
    - Add section comments in app.js explaining each module
    - Document Storage Manager API
    - Add inline comments for complex logic
    - _Requirements: 9.5, 9.6_

  - [x] 15.2 Verify code organization and naming
    - Ensure consistent naming conventions (camelCase for functions/variables)
    - Organize app.js into clear sections: Storage Manager, State, DOM Elements, Event Listeners, Component Logic, Initialization
    - Remove any unnecessary complexity or nested logic
    - Verify single HTML, CSS, and JS file structure
    - _Requirements: 9.2, 9.3, 9.4, 9.6, 9.7_

  - [x] 15.3 Verify browser compatibility
    - Test in Chrome (latest version)
    - Test in Firefox (latest version)
    - Test in Edge (latest version)
    - Test in Safari (latest version)
    - Verify no external dependencies or frameworks used
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [x] 15.4 Verify deployment options
    - Test opening index.html directly in browser
    - Test serving from local web server (e.g., python -m http.server)
    - Verify no build process required
    - Confirm all files are static and can be directly opened
    - _Requirements: 10.1, 10.2, 10.4, 10.5_

- [x] 16. Final checkpoint - Complete verification
  - Ensure all tests pass with minimum 80% coverage
  - Verify all 10 requirements are satisfied
  - Verify all 25 correctness properties are tested
  - Ask the user if questions arise or if ready for deployment

## Notes

- Tasks marked with `*` are optional testing tasks and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- The implementation uses vanilla JavaScript with no external dependencies (except testing libraries)
- All data persists to Local Storage with immediate updates (within 100ms)
- The application consists of exactly three files: index.html, css/styles.css, js/app.js
- Property-based tests use fast-check library with minimum 100 iterations per test
- Unit tests and property tests are complementary - both are valuable for comprehensive coverage
- Checkpoints ensure incremental validation and provide opportunities for user feedback
