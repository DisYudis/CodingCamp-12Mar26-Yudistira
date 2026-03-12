// ============================================
// Test Utilities and Helpers
// ============================================

// Feature: productivity-dashboard
// Reusable test utilities, mocks, and helper functions
// **Validates: Requirements 9.1**

import { vi } from 'vitest';

// ============================================
// Local Storage Mock
// ============================================

/**
 * Mock implementation of browser localStorage for testing
 * Provides in-memory storage that mimics localStorage API
 */
export class LocalStorageMock {
    constructor() {
        this.store = {};
    }

    getItem(key) {
        return this.store[key] || null;
    }

    setItem(key, value) {
        this.store[key] = String(value);
    }

    removeItem(key) {
        delete this.store[key];
    }

    clear() {
        this.store = {};
    }

    get length() {
        return Object.keys(this.store).length;
    }

    key(index) {
        const keys = Object.keys(this.store);
        return keys[index] || null;
    }
}

/**
 * Sets up localStorage mock in global scope
 * Call this in beforeEach to ensure clean state
 */
export function setupLocalStorageMock() {
    global.localStorage = new LocalStorageMock();
}

/**
 * Creates a localStorage mock that throws errors for testing error handling
 * @param {string} operation - Which operation should throw ('getItem', 'setItem', 'removeItem', 'clear')
 * @param {string} errorMessage - Custom error message
 */
export function createFailingLocalStorageMock(operation, errorMessage = 'Storage error') {
    const mock = new LocalStorageMock();
    const originalMethod = mock[operation];
    
    mock[operation] = vi.fn(() => {
        throw new Error(errorMessage);
    });
    
    return mock;
}

// ============================================
// DOM Mock Utilities
// ============================================

/**
 * Creates a mock DOM element with common properties and methods
 * @param {string} tagName - HTML tag name
 * @param {Object} attributes - Element attributes
 * @returns {Object} Mock DOM element
 */
export function createMockElement(tagName = 'div', attributes = {}) {
    const element = {
        tagName: tagName.toUpperCase(),
        id: attributes.id || '',
        className: attributes.className || '',
        textContent: '',
        innerHTML: '',
        value: attributes.value || '',
        checked: attributes.checked || false,
        type: attributes.type || '',
        dataset: {},
        children: [],
        style: {},
        
        appendChild(child) {
            this.children.push(child);
            return child;
        },
        
        removeChild(child) {
            const index = this.children.indexOf(child);
            if (index > -1) {
                this.children.splice(index, 1);
            }
            return child;
        },
        
        querySelector(selector) {
            // Simple mock implementation
            if (selector.startsWith('.')) {
                const className = selector.slice(1);
                return this.children.find(child => 
                    child.className && child.className.includes(className)
                );
            }
            if (selector.startsWith('#')) {
                const id = selector.slice(1);
                return this.children.find(child => child.id === id);
            }
            return this.children.find(child => 
                child.tagName === selector.toUpperCase()
            );
        },
        
        querySelectorAll(selector) {
            if (selector.startsWith('.')) {
                const className = selector.slice(1);
                return this.children.filter(child => 
                    child.className && child.className.includes(className)
                );
            }
            return this.children.filter(child => 
                child.tagName === selector.toUpperCase()
            );
        },
        
        addEventListener(event, handler) {
            if (!this._eventListeners) {
                this._eventListeners = {};
            }
            if (!this._eventListeners[event]) {
                this._eventListeners[event] = [];
            }
            this._eventListeners[event].push(handler);
        },
        
        removeEventListener(event, handler) {
            if (this._eventListeners && this._eventListeners[event]) {
                const index = this._eventListeners[event].indexOf(handler);
                if (index > -1) {
                    this._eventListeners[event].splice(index, 1);
                }
            }
        },
        
        click() {
            if (this._eventListeners && this._eventListeners.click) {
                this._eventListeners.click.forEach(handler => handler());
            }
        }
    };
    
    // Apply additional attributes
    Object.keys(attributes).forEach(key => {
        if (key !== 'id' && key !== 'className' && key !== 'value' && key !== 'checked' && key !== 'type') {
            element[key] = attributes[key];
        }
    });
    
    return element;
}

/**
 * Creates a complete mock DOM structure for the productivity dashboard
 * @returns {Object} Object containing all dashboard DOM elements
 */
export function createMockDashboardDOM() {
    return {
        // Greeting Display
        greetingMessage: createMockElement('div', { id: 'greeting-message' }),
        currentTime: createMockElement('div', { id: 'current-time' }),
        currentDate: createMockElement('div', { id: 'current-date' }),
        userNameDisplay: createMockElement('span', { id: 'user-name-display' }),
        userNameInput: createMockElement('input', { id: 'user-name-input', type: 'text' }),
        setNameButton: createMockElement('button', { id: 'set-name-button' }),

        // Focus Timer
        timerDisplay: createMockElement('div', { id: 'timer-display' }),
        timerStart: createMockElement('button', { id: 'timer-start' }),
        timerStop: createMockElement('button', { id: 'timer-stop' }),
        timerReset: createMockElement('button', { id: 'timer-reset' }),
        timerDurationSelect: createMockElement('select', { id: 'timer-duration-select' }),
        timerCustomInput: createMockElement('input', { id: 'timer-custom-input', type: 'number' }),

        // Task List
        taskInput: createMockElement('input', { id: 'task-input', type: 'text' }),
        addTaskButton: createMockElement('button', { id: 'add-task-button' }),
        taskList: createMockElement('ul', { id: 'task-list' }),

        // Quick Links
        linkTitleInput: createMockElement('input', { id: 'link-title-input', type: 'text' }),
        linkUrlInput: createMockElement('input', { id: 'link-url-input', type: 'url' }),
        addLinkButton: createMockElement('button', { id: 'add-link-button' }),
        quickLinksList: createMockElement('ul', { id: 'quick-links-list' }),

        // Theme Toggle
        themeToggle: createMockElement('button', { id: 'theme-toggle' })
    };
}

/**
 * Creates a mock document object with getElementById support
 * @param {Object} elements - Map of element IDs to mock elements
 * @returns {Object} Mock document object
 */
export function createMockDocument(elements = {}) {
    return {
        getElementById(id) {
            return elements[id] || null;
        },
        
        createElement(tagName) {
            return createMockElement(tagName);
        },
        
        body: createMockElement('body'),
        
        querySelector(selector) {
            if (selector.startsWith('#')) {
                const id = selector.slice(1);
                return elements[id] || null;
            }
            return null;
        }
    };
}

// ============================================
// Test Data Generators
// ============================================

/**
 * Generates a valid task object for testing
 * @param {Object} overrides - Properties to override defaults
 * @returns {Object} Task object
 */
export function generateTask(overrides = {}) {
    const defaults = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        text: 'Sample task',
        completed: false,
        createdAt: Date.now()
    };
    
    return { ...defaults, ...overrides };
}

/**
 * Generates multiple task objects for testing
 * @param {number} count - Number of tasks to generate
 * @param {Object} baseOverrides - Base properties to apply to all tasks
 * @returns {Array} Array of task objects
 */
export function generateTasks(count, baseOverrides = {}) {
    const tasks = [];
    for (let i = 0; i < count; i++) {
        tasks.push(generateTask({
            text: `Task ${i + 1}`,
            createdAt: Date.now() + i,
            ...baseOverrides
        }));
    }
    return tasks;
}

/**
 * Generates a valid link object for testing
 * @param {Object} overrides - Properties to override defaults
 * @returns {Object} Link object
 */
export function generateLink(overrides = {}) {
    const defaults = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        title: 'Sample Link',
        url: 'https://example.com',
        createdAt: Date.now()
    };
    
    return { ...defaults, ...overrides };
}

/**
 * Generates multiple link objects for testing
 * @param {number} count - Number of links to generate
 * @param {Object} baseOverrides - Base properties to apply to all links
 * @returns {Array} Array of link objects
 */
export function generateLinks(count, baseOverrides = {}) {
    const links = [];
    for (let i = 0; i < count; i++) {
        links.push(generateLink({
            title: `Link ${i + 1}`,
            url: `https://example${i + 1}.com`,
            createdAt: Date.now() + i,
            ...baseOverrides
        }));
    }
    return links;
}

/**
 * Generates a complete application state for testing
 * @param {Object} overrides - Properties to override defaults
 * @returns {Object} Application state object
 */
export function generateAppState(overrides = {}) {
    const defaults = {
        userName: null,
        timerDuration: 25,
        timerRemaining: 25 * 60,
        timerRunning: false,
        timerIntervalId: null,
        tasks: [],
        links: [],
        theme: 'light'
    };
    
    return { ...defaults, ...overrides };
}

// ============================================
// Assertion Helpers
// ============================================

/**
 * Asserts that a task object has all required properties
 * @param {Object} task - Task object to validate
 */
export function assertValidTask(task) {
    expect(task).toHaveProperty('id');
    expect(task).toHaveProperty('text');
    expect(task).toHaveProperty('completed');
    expect(task).toHaveProperty('createdAt');
    
    expect(typeof task.id).toBe('string');
    expect(typeof task.text).toBe('string');
    expect(typeof task.completed).toBe('boolean');
    expect(typeof task.createdAt).toBe('number');
    
    expect(task.text.length).toBeGreaterThan(0);
    expect(task.text.length).toBeLessThanOrEqual(500);
}

/**
 * Asserts that a link object has all required properties
 * @param {Object} link - Link object to validate
 */
export function assertValidLink(link) {
    expect(link).toHaveProperty('id');
    expect(link).toHaveProperty('title');
    expect(link).toHaveProperty('url');
    expect(link).toHaveProperty('createdAt');
    
    expect(typeof link.id).toBe('string');
    expect(typeof link.title).toBe('string');
    expect(typeof link.url).toBe('string');
    expect(typeof link.createdAt).toBe('number');
    
    expect(link.title.length).toBeGreaterThan(0);
    expect(link.title.length).toBeLessThanOrEqual(100);
    expect(link.url).toMatch(/^https?:\/\//);
}

/**
 * Asserts that two task arrays are equivalent
 * @param {Array} actual - Actual task array
 * @param {Array} expected - Expected task array
 */
export function assertTaskArraysEqual(actual, expected) {
    expect(actual).toHaveLength(expected.length);
    
    expected.forEach((expectedTask, index) => {
        const actualTask = actual[index];
        expect(actualTask.id).toBe(expectedTask.id);
        expect(actualTask.text).toBe(expectedTask.text);
        expect(actualTask.completed).toBe(expectedTask.completed);
        expect(actualTask.createdAt).toBe(expectedTask.createdAt);
    });
}

/**
 * Asserts that two link arrays are equivalent
 * @param {Array} actual - Actual link array
 * @param {Array} expected - Expected link array
 */
export function assertLinkArraysEqual(actual, expected) {
    expect(actual).toHaveLength(expected.length);
    
    expected.forEach((expectedLink, index) => {
        const actualLink = actual[index];
        expect(actualLink.id).toBe(expectedLink.id);
        expect(actualLink.title).toBe(expectedLink.title);
        expect(actualLink.url).toBe(expectedLink.url);
        expect(actualLink.createdAt).toBe(expectedLink.createdAt);
    });
}

/**
 * Asserts that a rendered task list contains all expected tasks
 * @param {Object} taskListElement - Mock task list DOM element
 * @param {Array} expectedTasks - Array of expected task objects
 */
export function assertTaskListRendered(taskListElement, expectedTasks) {
    expect(taskListElement.children).toHaveLength(expectedTasks.length);
    
    expectedTasks.forEach((task, index) => {
        const taskItem = taskListElement.children[index];
        
        // Check task item exists
        expect(taskItem).toBeDefined();
        
        // Check CSS class based on completion status
        if (task.completed) {
            expect(taskItem.className).toContain('completed');
        } else {
            expect(taskItem.className).not.toContain('completed');
        }
        
        // Check task ID in dataset
        expect(taskItem.dataset.taskId).toBe(task.id);
    });
}

/**
 * Asserts that a rendered link list contains all expected links
 * @param {Object} linkListElement - Mock link list DOM element
 * @param {Array} expectedLinks - Array of expected link objects
 */
export function assertLinkListRendered(linkListElement, expectedLinks) {
    expect(linkListElement.children).toHaveLength(expectedLinks.length);
    
    expectedLinks.forEach((link, index) => {
        const linkItem = linkListElement.children[index];
        
        // Check link item exists
        expect(linkItem).toBeDefined();
        
        // Check link ID in dataset
        expect(linkItem.dataset.linkId).toBe(link.id);
    });
}

/**
 * Asserts that localStorage contains expected data
 * @param {string} key - Storage key
 * @param {*} expectedValue - Expected value
 */
export function assertStorageContains(key, expectedValue) {
    const stored = localStorage.getItem(key);
    expect(stored).not.toBeNull();
    
    const parsed = JSON.parse(stored);
    expect(parsed).toEqual(expectedValue);
}

/**
 * Asserts that a timer display shows the correct format (MM:SS)
 * @param {string} display - Timer display string
 */
export function assertValidTimerFormat(display) {
    expect(display).toMatch(/^\d{2}:\d{2}$/);
    
    const [minutes, seconds] = display.split(':').map(Number);
    expect(minutes).toBeGreaterThanOrEqual(0);
    expect(minutes).toBeLessThanOrEqual(120);
    expect(seconds).toBeGreaterThanOrEqual(0);
    expect(seconds).toBeLessThanOrEqual(59);
}

/**
 * Asserts that a greeting message contains expected components
 * @param {string} greeting - Greeting message
 * @param {string} expectedGreeting - Expected greeting type ('Good Morning', 'Good Afternoon', 'Good Evening')
 * @param {string} userName - Optional user name that should be included
 */
export function assertValidGreeting(greeting, expectedGreeting, userName = null) {
    expect(greeting).toContain(expectedGreeting);
    
    if (userName) {
        expect(greeting).toContain(userName);
    }
}

// ============================================
// Time and Date Helpers
// ============================================

/**
 * Creates a Date object for a specific hour (useful for greeting tests)
 * @param {number} hour - Hour (0-23)
 * @returns {Date} Date object
 */
export function createDateAtHour(hour) {
    const date = new Date();
    date.setHours(hour, 0, 0, 0);
    return date;
}

/**
 * Creates an array of Date objects for all hours in a day
 * @returns {Array} Array of 24 Date objects
 */
export function createDatesForAllHours() {
    const dates = [];
    for (let hour = 0; hour < 24; hour++) {
        dates.push(createDateAtHour(hour));
    }
    return dates;
}

// ============================================
// Console Mock Helpers
// ============================================

/**
 * Sets up console.error mock to suppress error output in tests
 * Call this in beforeEach when testing error conditions
 * @returns {Object} Vitest spy object
 */
export function mockConsoleError() {
    return vi.spyOn(console, 'error').mockImplementation(() => {});
}

/**
 * Sets up console.log mock to suppress log output in tests
 * @returns {Object} Vitest spy object
 */
export function mockConsoleLog() {
    return vi.spyOn(console, 'log').mockImplementation(() => {});
}

// ============================================
// Timer Helpers
// ============================================

/**
 * Converts seconds to MM:SS format (matches app.js implementation)
 * @param {number} seconds - Total seconds
 * @returns {string} Formatted time string
 */
export function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Converts MM:SS format to seconds
 * @param {string} timeString - Time in MM:SS format
 * @returns {number} Total seconds
 */
export function parseTimeString(timeString) {
    const [minutes, seconds] = timeString.split(':').map(Number);
    return minutes * 60 + seconds;
}

// ============================================
// Async Helpers
// ============================================

/**
 * Waits for a specified number of milliseconds
 * @param {number} ms - Milliseconds to wait
 * @returns {Promise} Promise that resolves after delay
 */
export function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Waits for a condition to become true
 * @param {Function} condition - Function that returns boolean
 * @param {number} timeout - Maximum time to wait in ms
 * @param {number} interval - Check interval in ms
 * @returns {Promise} Promise that resolves when condition is true
 */
export async function waitFor(condition, timeout = 1000, interval = 50) {
    const startTime = Date.now();
    
    while (!condition()) {
        if (Date.now() - startTime > timeout) {
            throw new Error('Timeout waiting for condition');
        }
        await wait(interval);
    }
}
