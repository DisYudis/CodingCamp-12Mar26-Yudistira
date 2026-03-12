// ============================================
// Example: Using Test Utilities
// ============================================

// This file demonstrates how to use the test utilities
// to simplify test code and reduce duplication

import { describe, test, expect, beforeEach } from 'vitest';
import {
    setupLocalStorageMock,
    createMockDashboardDOM,
    generateTask,
    generateTasks,
    generateLink,
    generateLinks,
    assertValidTask,
    assertTaskArraysEqual,
    assertTaskListRendered,
    mockConsoleError,
    formatTime
} from './test-helpers.js';

// ============================================
// Example 1: Simple Task Test
// ============================================

describe('Example 1: Simple Task Test', () => {
    beforeEach(() => {
        setupLocalStorageMock();
    });

    test('should create and store a task', () => {
        // Generate a task with custom properties
        const task = generateTask({
            text: 'Write documentation',
            completed: false
        });

        // Validate the task structure
        assertValidTask(task);

        // Store in localStorage
        localStorage.setItem('dashboard_tasks', JSON.stringify([task]));

        // Retrieve and verify
        const stored = JSON.parse(localStorage.getItem('dashboard_tasks'));
        expect(stored[0].text).toBe('Write documentation');
    });
});

// ============================================
// Example 2: Multiple Tasks Test
// ============================================

describe('Example 2: Multiple Tasks Test', () => {
    beforeEach(() => {
        setupLocalStorageMock();
    });

    test('should handle multiple tasks', () => {
        // Generate 5 tasks at once
        const tasks = generateTasks(5);

        // Verify we got 5 tasks
        expect(tasks).toHaveLength(5);

        // Verify each task is valid
        tasks.forEach(task => assertValidTask(task));

        // Store all tasks
        localStorage.setItem('dashboard_tasks', JSON.stringify(tasks));

        // Retrieve and compare
        const stored = JSON.parse(localStorage.getItem('dashboard_tasks'));
        assertTaskArraysEqual(stored, tasks);
    });
});

// ============================================
// Example 3: DOM Rendering Test
// ============================================

describe('Example 3: DOM Rendering Test', () => {
    let mockDOM;

    beforeEach(() => {
        setupLocalStorageMock();
        mockDOM = createMockDashboardDOM();
    });

    test('should render tasks in DOM', () => {
        // Generate test tasks
        const tasks = generateTasks(3, { completed: false });

        // Simulate rendering (simplified)
        tasks.forEach(task => {
            const taskItem = {
                className: task.completed ? 'task-item completed' : 'task-item',
                dataset: { taskId: task.id }
            };
            mockDOM.taskList.children.push(taskItem);
        });

        // Verify rendering
        assertTaskListRendered(mockDOM.taskList, tasks);
    });
});

// ============================================
// Example 4: Error Handling Test
// ============================================

describe('Example 4: Error Handling Test', () => {
    beforeEach(() => {
        setupLocalStorageMock();
        mockConsoleError(); // Suppress error output
    });

    test('should handle invalid task gracefully', () => {
        // Try to create invalid task
        const invalidTask = {
            id: '123',
            text: '', // Empty text is invalid
            completed: false,
            createdAt: Date.now()
        };

        // This should fail validation
        expect(() => assertValidTask(invalidTask)).toThrow();
    });
});

// ============================================
// Example 5: Timer Format Test
// ============================================

describe('Example 5: Timer Format Test', () => {
    test('should format time correctly', () => {
        expect(formatTime(0)).toBe('00:00');
        expect(formatTime(30)).toBe('00:30');
        expect(formatTime(90)).toBe('01:30');
        expect(formatTime(3600)).toBe('60:00');
    });
});

// ============================================
// Example 6: Complete Integration Test
// ============================================

describe('Example 6: Complete Integration Test', () => {
    let mockDOM;

    beforeEach(() => {
        setupLocalStorageMock();
        mockConsoleError();
        mockDOM = createMockDashboardDOM();
    });

    test('should handle complete task workflow', () => {
        // 1. Generate initial tasks
        const tasks = generateTasks(3);

        // 2. Store tasks
        localStorage.setItem('dashboard_tasks', JSON.stringify(tasks));

        // 3. Retrieve tasks
        const stored = JSON.parse(localStorage.getItem('dashboard_tasks'));
        assertTaskArraysEqual(stored, tasks);

        // 4. Modify a task
        stored[0].completed = true;
        localStorage.setItem('dashboard_tasks', JSON.stringify(stored));

        // 5. Verify modification
        const updated = JSON.parse(localStorage.getItem('dashboard_tasks'));
        expect(updated[0].completed).toBe(true);

        // 6. Simulate rendering
        updated.forEach(task => {
            const taskItem = {
                className: task.completed ? 'task-item completed' : 'task-item',
                dataset: { taskId: task.id }
            };
            mockDOM.taskList.children.push(taskItem);
        });

        // 7. Verify rendering
        assertTaskListRendered(mockDOM.taskList, updated);
    });
});

// ============================================
// Example 7: Links Test
// ============================================

describe('Example 7: Links Test', () => {
    beforeEach(() => {
        setupLocalStorageMock();
    });

    test('should generate and validate links', () => {
        // Generate links with custom URLs
        const links = [
            generateLink({ title: 'GitHub', url: 'https://github.com' }),
            generateLink({ title: 'MDN', url: 'https://developer.mozilla.org' }),
            generateLink({ title: 'Stack Overflow', url: 'https://stackoverflow.com' })
        ];

        // Validate each link
        links.forEach(link => {
            expect(link.title).toBeTruthy();
            expect(link.url).toMatch(/^https?:\/\//);
        });

        // Store and retrieve
        localStorage.setItem('dashboard_links', JSON.stringify(links));
        const stored = JSON.parse(localStorage.getItem('dashboard_links'));
        expect(stored).toEqual(links);
    });
});
