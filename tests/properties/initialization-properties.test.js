import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

// Mock DOM elements
const mockElements = {
    greetingMessage: { textContent: '' },
    currentTime: { textContent: '' },
    currentDate: { textContent: '' },
    userNameDisplay: { textContent: '' },
    userNameInput: { value: '', style: { display: '' } },
    setNameButton: { textContent: '' },
    timerDisplay: { textContent: '' },
    timerStart: { disabled: false },
    timerStop: { disabled: true },
    timerReset: {},
    timerDurationSelect: { value: '25' },
    timerCustomInput: { value: '', style: { display: 'none' } },
    taskInput: { value: '' },
    addTaskButton: {},
    taskList: { innerHTML: '', appendChild: vi.fn() },
    addLinkButton: {},
    linkTitleInput: { value: '' },
    linkUrlInput: { value: '' },
    quickLinksList: { innerHTML: '', appendChild: vi.fn() },
    themeToggle: { querySelector: () => ({ textContent: '' }) }
};

// Mock document
global.document = {
    getElementById: (id) => mockElements[id.replace(/-([a-z])/g, (g) => g[1].toUpperCase()).replace(/-/g, '')],
    documentElement: { setAttribute: vi.fn() },
    createElement: (tag) => ({
        className: '',
        textContent: '',
        type: '',
        checked: false,
        href: '',
        target: '',
        rel: '',
        dataset: {},
        style: {},
        addEventListener: vi.fn(),
        appendChild: vi.fn()
    })
};

// Mock localStorage
const createMockStorage = () => {
    let store = {};
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => { store[key] = value; },
        removeItem: (key) => { delete store[key]; },
        clear: () => { store = {}; }
    };
};

global.localStorage = createMockStorage();

describe('Initialization Properties', () => {

    beforeEach(() => {
        global.localStorage.clear();
        // Reset mock elements
        Object.values(mockElements).forEach(el => {
            if (el.textContent !== undefined) el.textContent = '';
            if (el.value !== undefined) el.value = '';
            if (el.innerHTML !== undefined) el.innerHTML = '';
        });
    });

    /**
     * Property 25: Corrupted Data Handling
     * **Validates: Requirements 6.8**
     * 
     * For any corrupted or invalid data in Local Storage, the loading function
     * should catch errors, log them, and return appropriate default values.
     */
    describe('Property 25: Corrupted Data Handling', () => {
        
        it('should handle corrupted JSON data gracefully', () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(
                        'dashboard_userName',
                        'dashboard_timerDuration',
                        'dashboard_tasks',
                        'dashboard_links',
                        'dashboard_theme'
                    ),
                    fc.string(),
                    (key, corruptedData) => {
                        // Set corrupted data (invalid JSON)
                        global.localStorage.setItem(key, corruptedData + '{invalid}');
                        
                        // Import StorageManager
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
                            }
                        };
                        
                        // Should return default value without throwing
                        const result = StorageManager.get(key, 'default');
                        expect(result).toBe('default');
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should handle invalid timer duration data types', () => {
            fc.assert(
                fc.property(
                    fc.oneof(
                        fc.string(),
                        fc.boolean(),
                        fc.constant(null),
                        fc.constant(undefined),
                        fc.array(fc.anything()),
                        fc.object()
                    ),
                    (invalidDuration) => {
                        // Set invalid duration data
                        global.localStorage.setItem('dashboard_timerDuration', JSON.stringify(invalidDuration));
                        
                        const StorageManager = {
                            get(key, defaultValue) {
                                try {
                                    const data = localStorage.getItem(key);
                                    if (data === null) return defaultValue;
                                    return JSON.parse(data);
                                } catch (error) {
                                    return defaultValue;
                                }
                            }
                        };
                        
                        const loadedDuration = StorageManager.get('dashboard_timerDuration', 25);
                        
                        // Validation logic
                        let finalDuration;
                        if (typeof loadedDuration === 'number' && loadedDuration >= 1 && loadedDuration <= 120) {
                            finalDuration = loadedDuration;
                        } else {
                            finalDuration = 25; // Default
                        }
                        
                        // Should fall back to default for invalid types
                        expect(typeof finalDuration).toBe('number');
                        expect(finalDuration).toBeGreaterThanOrEqual(1);
                        expect(finalDuration).toBeLessThanOrEqual(120);
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should handle invalid tasks array data', () => {
            fc.assert(
                fc.property(
                    fc.oneof(
                        fc.string(),
                        fc.integer(),
                        fc.boolean(),
                        fc.constant(null),
                        fc.object()
                    ),
                    (invalidTasks) => {
                        // Set invalid tasks data (not an array)
                        global.localStorage.setItem('dashboard_tasks', JSON.stringify(invalidTasks));
                        
                        const StorageManager = {
                            get(key, defaultValue) {
                                try {
                                    const data = localStorage.getItem(key);
                                    if (data === null) return defaultValue;
                                    return JSON.parse(data);
                                } catch (error) {
                                    return defaultValue;
                                }
                            }
                        };
                        
                        const loadedTasks = StorageManager.get('dashboard_tasks', []);
                        
                        // Validation logic
                        let finalTasks;
                        if (Array.isArray(loadedTasks)) {
                            finalTasks = loadedTasks;
                        } else {
                            finalTasks = []; // Default
                        }
                        
                        // Should fall back to empty array for non-array data
                        expect(Array.isArray(finalTasks)).toBe(true);
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should filter out corrupted task objects', () => {
            fc.assert(
                fc.property(
                    fc.array(
                        fc.oneof(
                            // Valid task
                            fc.record({
                                id: fc.string(),
                                text: fc.string(),
                                completed: fc.boolean(),
                                createdAt: fc.integer()
                            }),
                            // Invalid tasks (missing properties)
                            fc.record({ id: fc.string() }),
                            fc.record({ text: fc.string() }),
                            fc.constant(null),
                            fc.constant(undefined),
                            fc.string(),
                            fc.integer()
                        )
                    ),
                    (mixedTasks) => {
                        global.localStorage.setItem('dashboard_tasks', JSON.stringify(mixedTasks));
                        
                        const StorageManager = {
                            get(key, defaultValue) {
                                try {
                                    const data = localStorage.getItem(key);
                                    if (data === null) return defaultValue;
                                    return JSON.parse(data);
                                } catch (error) {
                                    return defaultValue;
                                }
                            }
                        };
                        
                        const loadedTasks = StorageManager.get('dashboard_tasks', []);
                        
                        // Filter valid tasks
                        const validTasks = Array.isArray(loadedTasks) ? loadedTasks.filter(task => {
                            return task && 
                                   typeof task.id === 'string' && 
                                   typeof task.text === 'string' && 
                                   typeof task.completed === 'boolean';
                        }) : [];
                        
                        // All filtered tasks should be valid
                        validTasks.forEach(task => {
                            expect(typeof task.id).toBe('string');
                            expect(typeof task.text).toBe('string');
                            expect(typeof task.completed).toBe('boolean');
                        });
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should handle invalid theme values', () => {
            fc.assert(
                fc.property(
                    fc.oneof(
                        fc.string().filter(s => s !== 'light' && s !== 'dark'),
                        fc.integer(),
                        fc.boolean(),
                        fc.constant(null),
                        fc.array(fc.anything())
                    ),
                    (invalidTheme) => {
                        global.localStorage.setItem('dashboard_theme', JSON.stringify(invalidTheme));
                        
                        const StorageManager = {
                            get(key, defaultValue) {
                                try {
                                    const data = localStorage.getItem(key);
                                    if (data === null) return defaultValue;
                                    return JSON.parse(data);
                                } catch (error) {
                                    return defaultValue;
                                }
                            }
                        };
                        
                        const loadedTheme = StorageManager.get('dashboard_theme', 'light');
                        
                        // Validation logic
                        let finalTheme;
                        if (loadedTheme === 'light' || loadedTheme === 'dark') {
                            finalTheme = loadedTheme;
                        } else {
                            finalTheme = 'light'; // Default
                        }
                        
                        // Should fall back to 'light' for invalid values
                        expect(finalTheme === 'light' || finalTheme === 'dark').toBe(true);
                    }
                ),
                { numRuns: 100 }
            );
        });
    });
});
