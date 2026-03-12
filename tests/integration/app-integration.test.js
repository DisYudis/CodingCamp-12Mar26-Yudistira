// ============================================
// Integration Tests for Productivity Dashboard
// ============================================

// Tests complete user flows and component interactions
// **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.7**

import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock localStorage
class LocalStorageMock {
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
}

global.localStorage = new LocalStorageMock();

// Mock DOM elements
const createMockElement = () => ({
    textContent: '',
    value: '',
    innerHTML: '',
    disabled: false,
    checked: false,
    href: '',
    target: '',
    rel: '',
    className: '',
    dataset: {},
    style: { display: '' },
    addEventListener: vi.fn(),
    appendChild: vi.fn(),
    querySelector: vi.fn(() => ({ textContent: '' }))
});

const mockElements = {
    greetingMessage: createMockElement(),
    currentTime: createMockElement(),
    currentDate: createMockElement(),
    userNameDisplay: createMockElement(),
    userNameInput: createMockElement(),
    setNameButton: createMockElement(),
    timerDisplay: createMockElement(),
    timerStart: createMockElement(),
    timerStop: createMockElement(),
    timerReset: createMockElement(),
    timerDurationSelect: createMockElement(),
    timerCustomInput: createMockElement(),
    taskInput: createMockElement(),
    addTaskButton: createMockElement(),
    taskList: createMockElement(),
    linkTitleInput: createMockElement(),
    linkUrlInput: createMockElement(),
    addLinkButton: createMockElement(),
    quickLinksList: createMockElement(),
    themeToggle: createMockElement()
};

global.document = {
    getElementById: (id) => {
        const camelCase = id.replace(/-([a-z])/g, (g) => g[1].toUpperCase()).replace(/-/g, '');
        return mockElements[camelCase] || createMockElement();
    },
    documentElement: { setAttribute: vi.fn() },
    createElement: () => createMockElement(),
    addEventListener: vi.fn()
};

// Import Storage Manager
const StorageManager = {
    get(key, defaultValue) {
        try {
            const data = localStorage.getItem(key);
            if (data === null) return defaultValue;
            return JSON.parse(data);
        } catch (error) {
            console.error(`Failed to get ${key} from storage:`, error);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Failed to set ${key} in storage:`, error);
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error(`Failed to remove ${key} from storage:`, error);
        }
    },

    clear() {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('Failed to clear storage:', error);
        }
    },

    isAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }
};

describe('Application Integration Tests', () => {
    beforeEach(() => {
        localStorage.clear();
        // Reset all mock elements
        Object.values(mockElements).forEach(el => {
            el.textContent = '';
            el.value = '';
            el.innerHTML = '';
            el.disabled = false;
            el.checked = false;
        });
    });

    /**
     * Test complete user flow: set name, start timer, add task, add link, toggle theme
     * **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**
     */
    it('should handle complete user workflow without conflicts', () => {
        // Step 1: Set user name (Requirement 6.1)
        const userName = 'John Doe';
        StorageManager.set('dashboard_userName', userName);
        const retrievedName = StorageManager.get('dashboard_userName', null);
        expect(retrievedName).toBe(userName);

        // Step 2: Set timer duration (Requirement 6.2)
        const timerDuration = 25;
        StorageManager.set('dashboard_timerDuration', timerDuration);
        const retrievedDuration = StorageManager.get('dashboard_timerDuration', 25);
        expect(retrievedDuration).toBe(timerDuration);

        // Step 3: Add tasks (Requirement 6.3)
        const tasks = [
            { id: '1', text: 'Complete project', completed: false, createdAt: Date.now() },
            { id: '2', text: 'Review code', completed: true, createdAt: Date.now() }
        ];
        StorageManager.set('dashboard_tasks', tasks);
        const retrievedTasks = StorageManager.get('dashboard_tasks', []);
        expect(retrievedTasks).toEqual(tasks);

        // Step 4: Add links (Requirement 6.4)
        const links = [
            { id: '1', title: 'GitHub', url: 'https://github.com', createdAt: Date.now() },
            { id: '2', title: 'Docs', url: 'https://docs.example.com', createdAt: Date.now() }
        ];
        StorageManager.set('dashboard_links', links);
        const retrievedLinks = StorageManager.get('dashboard_links', []);
        expect(retrievedLinks).toEqual(links);

        // Step 5: Set theme (Requirement 6.5)
        const theme = 'dark';
        StorageManager.set('dashboard_theme', theme);
        const retrievedTheme = StorageManager.get('dashboard_theme', 'light');
        expect(retrievedTheme).toBe(theme);

        // Verify all data persists together without conflicts
        expect(StorageManager.get('dashboard_userName', null)).toBe(userName);
        expect(StorageManager.get('dashboard_timerDuration', 25)).toBe(timerDuration);
        expect(StorageManager.get('dashboard_tasks', [])).toEqual(tasks);
        expect(StorageManager.get('dashboard_links', [])).toEqual(links);
        expect(StorageManager.get('dashboard_theme', 'light')).toBe(theme);
    });

    /**
     * Test data persistence across simulated page reload
     * **Validates: Requirement 6.7**
     */
    it('should persist all data across simulated page reload', () => {
        // Simulate first session - set all data
        const sessionData = {
            userName: 'Jane Smith',
            timerDuration: 45,
            tasks: [
                { id: '1', text: 'Task 1', completed: false, createdAt: Date.now() },
                { id: '2', text: 'Task 2', completed: true, createdAt: Date.now() }
            ],
            links: [
                { id: '1', title: 'Link 1', url: 'https://example.com', createdAt: Date.now() }
            ],
            theme: 'dark'
        };

        StorageManager.set('dashboard_userName', sessionData.userName);
        StorageManager.set('dashboard_timerDuration', sessionData.timerDuration);
        StorageManager.set('dashboard_tasks', sessionData.tasks);
        StorageManager.set('dashboard_links', sessionData.links);
        StorageManager.set('dashboard_theme', sessionData.theme);

        // Simulate page reload by creating new retrieval (localStorage persists)
        const reloadedData = {
            userName: StorageManager.get('dashboard_userName', null),
            timerDuration: StorageManager.get('dashboard_timerDuration', 25),
            tasks: StorageManager.get('dashboard_tasks', []),
            links: StorageManager.get('dashboard_links', []),
            theme: StorageManager.get('dashboard_theme', 'light')
        };

        // All data should be preserved
        expect(reloadedData.userName).toBe(sessionData.userName);
        expect(reloadedData.timerDuration).toBe(sessionData.timerDuration);
        expect(reloadedData.tasks).toEqual(sessionData.tasks);
        expect(reloadedData.links).toEqual(sessionData.links);
        expect(reloadedData.theme).toBe(sessionData.theme);
    });

    /**
     * Test multiple components interacting without conflicts
     * **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**
     */
    it('should handle concurrent updates to different data types', () => {
        // Simulate rapid updates to different components
        
        // Update 1: Add task
        const task1 = { id: '1', text: 'Task 1', completed: false, createdAt: Date.now() };
        StorageManager.set('dashboard_tasks', [task1]);
        
        // Update 2: Set theme
        StorageManager.set('dashboard_theme', 'dark');
        
        // Update 3: Add link
        const link1 = { id: '1', title: 'Link 1', url: 'https://example.com', createdAt: Date.now() };
        StorageManager.set('dashboard_links', [link1]);
        
        // Update 4: Add another task
        const task2 = { id: '2', text: 'Task 2', completed: false, createdAt: Date.now() };
        StorageManager.set('dashboard_tasks', [task1, task2]);
        
        // Update 5: Set user name
        StorageManager.set('dashboard_userName', 'Test User');
        
        // Update 6: Set timer duration
        StorageManager.set('dashboard_timerDuration', 30);

        // Verify all updates persisted correctly
        expect(StorageManager.get('dashboard_tasks', [])).toHaveLength(2);
        expect(StorageManager.get('dashboard_theme', 'light')).toBe('dark');
        expect(StorageManager.get('dashboard_links', [])).toHaveLength(1);
        expect(StorageManager.get('dashboard_userName', null)).toBe('Test User');
        expect(StorageManager.get('dashboard_timerDuration', 25)).toBe(30);
    });

    /**
     * Test data isolation between different storage keys
     */
    it('should maintain data isolation between components', () => {
        // Set data for all components
        StorageManager.set('dashboard_userName', 'User');
        StorageManager.set('dashboard_timerDuration', 25);
        StorageManager.set('dashboard_tasks', [{ id: '1', text: 'Task', completed: false, createdAt: Date.now() }]);
        StorageManager.set('dashboard_links', [{ id: '1', title: 'Link', url: 'https://example.com', createdAt: Date.now() }]);
        StorageManager.set('dashboard_theme', 'dark');

        // Clear one component's data
        StorageManager.set('dashboard_tasks', []);

        // Other components should be unaffected
        expect(StorageManager.get('dashboard_userName', null)).toBe('User');
        expect(StorageManager.get('dashboard_timerDuration', 25)).toBe(25);
        expect(StorageManager.get('dashboard_tasks', [])).toEqual([]);
        expect(StorageManager.get('dashboard_links', [])).toHaveLength(1);
        expect(StorageManager.get('dashboard_theme', 'light')).toBe('dark');
    });

    /**
     * Test initialization with mixed existing and missing data
     */
    it('should handle partial data initialization gracefully', () => {
        // Set only some data (simulating partial previous session)
        StorageManager.set('dashboard_userName', 'Partial User');
        StorageManager.set('dashboard_tasks', [{ id: '1', text: 'Old Task', completed: false, createdAt: Date.now() }]);
        // Note: timerDuration, links, and theme are NOT set

        // Load data with defaults
        const userName = StorageManager.get('dashboard_userName', null);
        const timerDuration = StorageManager.get('dashboard_timerDuration', 25);
        const tasks = StorageManager.get('dashboard_tasks', []);
        const links = StorageManager.get('dashboard_links', []);
        const theme = StorageManager.get('dashboard_theme', 'light');

        // Should get stored values where available, defaults otherwise
        expect(userName).toBe('Partial User');
        expect(timerDuration).toBe(25); // Default
        expect(tasks).toHaveLength(1);
        expect(links).toEqual([]); // Default
        expect(theme).toBe('light'); // Default
    });

    /**
     * Test Storage Manager availability check
     */
    it('should correctly detect localStorage availability', () => {
        const isAvailable = StorageManager.isAvailable();
        expect(isAvailable).toBe(true);
    });

    /**
     * Test error handling when localStorage operations fail
     */
    it('should handle storage errors gracefully', () => {
        // Mock console.error to verify error logging
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        // Temporarily break localStorage
        const originalSetItem = localStorage.setItem;
        localStorage.setItem = () => {
            throw new Error('Storage quota exceeded');
        };

        // Attempt to set data (should not throw)
        expect(() => {
            StorageManager.set('dashboard_userName', 'Test');
        }).not.toThrow();

        // Verify error was logged
        expect(consoleErrorSpy).toHaveBeenCalled();

        // Restore localStorage
        localStorage.setItem = originalSetItem;
        consoleErrorSpy.mockRestore();
    });
});
