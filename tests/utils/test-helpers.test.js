// ============================================
// Unit Tests for Test Helpers
// ============================================

// Feature: productivity-dashboard
// Tests for test utility functions to ensure they work correctly
// **Validates: Requirements 9.1**

import { describe, test, expect, beforeEach } from 'vitest';
import {
    LocalStorageMock,
    setupLocalStorageMock,
    createMockElement,
    createMockDashboardDOM,
    generateTask,
    generateTasks,
    generateLink,
    generateLinks,
    generateAppState,
    assertValidTask,
    assertValidLink,
    formatTime,
    parseTimeString,
    createDateAtHour,
    createDatesForAllHours
} from './test-helpers.js';

// ============================================
// Local Storage Mock Tests
// ============================================

describe('LocalStorageMock', () => {
    let storage;

    beforeEach(() => {
        storage = new LocalStorageMock();
    });

    test('should store and retrieve items', () => {
        storage.setItem('key', 'value');
        expect(storage.getItem('key')).toBe('value');
    });

    test('should return null for non-existent keys', () => {
        expect(storage.getItem('nonexistent')).toBeNull();
    });

    test('should remove items', () => {
        storage.setItem('key', 'value');
        storage.removeItem('key');
        expect(storage.getItem('key')).toBeNull();
    });

    test('should clear all items', () => {
        storage.setItem('key1', 'value1');
        storage.setItem('key2', 'value2');
        storage.clear();
        expect(storage.getItem('key1')).toBeNull();
        expect(storage.getItem('key2')).toBeNull();
    });

    test('should report correct length', () => {
        expect(storage.length).toBe(0);
        storage.setItem('key1', 'value1');
        expect(storage.length).toBe(1);
        storage.setItem('key2', 'value2');
        expect(storage.length).toBe(2);
    });

    test('should get key by index', () => {
        storage.setItem('key1', 'value1');
        storage.setItem('key2', 'value2');
        expect(storage.key(0)).toBe('key1');
        expect(storage.key(1)).toBe('key2');
        expect(storage.key(2)).toBeNull();
    });
});

describe('setupLocalStorageMock', () => {
    test('should set up global localStorage', () => {
        setupLocalStorageMock();
        expect(global.localStorage).toBeDefined();
        expect(global.localStorage.setItem).toBeDefined();
        expect(global.localStorage.getItem).toBeDefined();
    });
});

// ============================================
// DOM Mock Tests
// ============================================

describe('createMockElement', () => {
    test('should create element with default properties', () => {
        const element = createMockElement('div');
        expect(element.tagName).toBe('DIV');
        expect(element.id).toBe('');
        expect(element.className).toBe('');
    });

    test('should create element with custom attributes', () => {
        const element = createMockElement('button', {
            id: 'my-button',
            className: 'btn primary'
        });
        expect(element.tagName).toBe('BUTTON');
        expect(element.id).toBe('my-button');
        expect(element.className).toBe('btn primary');
    });

    test('should support appendChild', () => {
        const parent = createMockElement('div');
        const child = createMockElement('span');
        parent.appendChild(child);
        expect(parent.children).toHaveLength(1);
        expect(parent.children[0]).toBe(child);
    });

    test('should support removeChild', () => {
        const parent = createMockElement('div');
        const child = createMockElement('span');
        parent.appendChild(child);
        parent.removeChild(child);
        expect(parent.children).toHaveLength(0);
    });

    test('should support querySelector by class', () => {
        const parent = createMockElement('div');
        const child = createMockElement('span', { className: 'test-class' });
        parent.appendChild(child);
        const found = parent.querySelector('.test-class');
        expect(found).toBe(child);
    });

    test('should support querySelector by id', () => {
        const parent = createMockElement('div');
        const child = createMockElement('span', { id: 'test-id' });
        parent.appendChild(child);
        const found = parent.querySelector('#test-id');
        expect(found).toBe(child);
    });

    test('should support addEventListener and click', () => {
        const element = createMockElement('button');
        let clicked = false;
        element.addEventListener('click', () => { clicked = true; });
        element.click();
        expect(clicked).toBe(true);
    });
});

describe('createMockDashboardDOM', () => {
    test('should create all dashboard elements', () => {
        const mockDOM = createMockDashboardDOM();
        
        // Greeting Display
        expect(mockDOM.greetingMessage).toBeDefined();
        expect(mockDOM.currentTime).toBeDefined();
        expect(mockDOM.currentDate).toBeDefined();
        
        // Focus Timer
        expect(mockDOM.timerDisplay).toBeDefined();
        expect(mockDOM.timerStart).toBeDefined();
        expect(mockDOM.timerStop).toBeDefined();
        
        // Task List
        expect(mockDOM.taskInput).toBeDefined();
        expect(mockDOM.addTaskButton).toBeDefined();
        expect(mockDOM.taskList).toBeDefined();
        
        // Quick Links
        expect(mockDOM.linkTitleInput).toBeDefined();
        expect(mockDOM.linkUrlInput).toBeDefined();
        expect(mockDOM.quickLinksList).toBeDefined();
        
        // Theme Toggle
        expect(mockDOM.themeToggle).toBeDefined();
    });

    test('should create elements with correct IDs', () => {
        const mockDOM = createMockDashboardDOM();
        expect(mockDOM.taskInput.id).toBe('task-input');
        expect(mockDOM.taskList.id).toBe('task-list');
        expect(mockDOM.timerDisplay.id).toBe('timer-display');
    });
});

// ============================================
// Test Data Generator Tests
// ============================================

describe('generateTask', () => {
    test('should generate task with default properties', () => {
        const task = generateTask();
        expect(task).toHaveProperty('id');
        expect(task).toHaveProperty('text');
        expect(task).toHaveProperty('completed');
        expect(task).toHaveProperty('createdAt');
        expect(task.text).toBe('Sample task');
        expect(task.completed).toBe(false);
    });

    test('should generate task with custom properties', () => {
        const task = generateTask({
            text: 'Custom task',
            completed: true
        });
        expect(task.text).toBe('Custom task');
        expect(task.completed).toBe(true);
    });

    test('should generate unique IDs', () => {
        const task1 = generateTask();
        const task2 = generateTask();
        expect(task1.id).not.toBe(task2.id);
    });
});

describe('generateTasks', () => {
    test('should generate specified number of tasks', () => {
        const tasks = generateTasks(5);
        expect(tasks).toHaveLength(5);
    });

    test('should generate tasks with sequential names', () => {
        const tasks = generateTasks(3);
        expect(tasks[0].text).toBe('Task 1');
        expect(tasks[1].text).toBe('Task 2');
        expect(tasks[2].text).toBe('Task 3');
    });

    test('should apply base overrides to all tasks', () => {
        const tasks = generateTasks(3, { completed: true });
        tasks.forEach(task => {
            expect(task.completed).toBe(true);
        });
    });
});

describe('generateLink', () => {
    test('should generate link with default properties', () => {
        const link = generateLink();
        expect(link).toHaveProperty('id');
        expect(link).toHaveProperty('title');
        expect(link).toHaveProperty('url');
        expect(link).toHaveProperty('createdAt');
        expect(link.title).toBe('Sample Link');
        expect(link.url).toBe('https://example.com');
    });

    test('should generate link with custom properties', () => {
        const link = generateLink({
            title: 'GitHub',
            url: 'https://github.com'
        });
        expect(link.title).toBe('GitHub');
        expect(link.url).toBe('https://github.com');
    });

    test('should generate unique IDs', () => {
        const link1 = generateLink();
        const link2 = generateLink();
        expect(link1.id).not.toBe(link2.id);
    });
});

describe('generateLinks', () => {
    test('should generate specified number of links', () => {
        const links = generateLinks(5);
        expect(links).toHaveLength(5);
    });

    test('should generate links with sequential names and URLs', () => {
        const links = generateLinks(3);
        expect(links[0].title).toBe('Link 1');
        expect(links[0].url).toBe('https://example1.com');
        expect(links[1].title).toBe('Link 2');
        expect(links[1].url).toBe('https://example2.com');
    });
});

describe('generateAppState', () => {
    test('should generate state with default properties', () => {
        const state = generateAppState();
        expect(state.userName).toBeNull();
        expect(state.timerDuration).toBe(25);
        expect(state.tasks).toEqual([]);
        expect(state.links).toEqual([]);
        expect(state.theme).toBe('light');
    });

    test('should generate state with custom properties', () => {
        const state = generateAppState({
            userName: 'John',
            theme: 'dark',
            tasks: generateTasks(2)
        });
        expect(state.userName).toBe('John');
        expect(state.theme).toBe('dark');
        expect(state.tasks).toHaveLength(2);
    });
});

// ============================================
// Assertion Helper Tests
// ============================================

describe('assertValidTask', () => {
    test('should pass for valid task', () => {
        const task = generateTask();
        expect(() => assertValidTask(task)).not.toThrow();
    });

    test('should validate task text length', () => {
        const task = generateTask({ text: 'a'.repeat(500) });
        expect(() => assertValidTask(task)).not.toThrow();
    });
});

describe('assertValidLink', () => {
    test('should pass for valid link', () => {
        const link = generateLink();
        expect(() => assertValidLink(link)).not.toThrow();
    });

    test('should validate URL format', () => {
        const link = generateLink({ url: 'https://example.com' });
        expect(() => assertValidLink(link)).not.toThrow();
    });
});

// ============================================
// Timer Helper Tests
// ============================================

describe('formatTime', () => {
    test('should format zero seconds', () => {
        expect(formatTime(0)).toBe('00:00');
    });

    test('should format seconds only', () => {
        expect(formatTime(45)).toBe('00:45');
    });

    test('should format minutes and seconds', () => {
        expect(formatTime(125)).toBe('02:05');
    });

    test('should format hours as minutes', () => {
        expect(formatTime(3600)).toBe('60:00');
    });

    test('should pad single digits', () => {
        expect(formatTime(65)).toBe('01:05');
    });
});

describe('parseTimeString', () => {
    test('should parse zero time', () => {
        expect(parseTimeString('00:00')).toBe(0);
    });

    test('should parse seconds only', () => {
        expect(parseTimeString('00:45')).toBe(45);
    });

    test('should parse minutes and seconds', () => {
        expect(parseTimeString('02:05')).toBe(125);
    });

    test('should parse large minutes', () => {
        expect(parseTimeString('60:00')).toBe(3600);
    });
});

describe('formatTime and parseTimeString round-trip', () => {
    test('should round-trip correctly', () => {
        const testValues = [0, 30, 60, 125, 3600, 7200];
        testValues.forEach(seconds => {
            const formatted = formatTime(seconds);
            const parsed = parseTimeString(formatted);
            expect(parsed).toBe(seconds);
        });
    });
});

// ============================================
// Time and Date Helper Tests
// ============================================

describe('createDateAtHour', () => {
    test('should create date at specified hour', () => {
        const date = createDateAtHour(14);
        expect(date.getHours()).toBe(14);
        expect(date.getMinutes()).toBe(0);
        expect(date.getSeconds()).toBe(0);
    });

    test('should handle midnight', () => {
        const date = createDateAtHour(0);
        expect(date.getHours()).toBe(0);
    });

    test('should handle 23:00', () => {
        const date = createDateAtHour(23);
        expect(date.getHours()).toBe(23);
    });
});

describe('createDatesForAllHours', () => {
    test('should create 24 dates', () => {
        const dates = createDatesForAllHours();
        expect(dates).toHaveLength(24);
    });

    test('should create dates for all hours 0-23', () => {
        const dates = createDatesForAllHours();
        dates.forEach((date, index) => {
            expect(date.getHours()).toBe(index);
        });
    });
});
