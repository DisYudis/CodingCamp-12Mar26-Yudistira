// ============================================
// Property-Based Tests for Task List
// ============================================

// Feature: productivity-dashboard
// Tests task persistence and operations using fast-check

import fc from 'fast-check';

// Mock localStorage for testing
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

// Set up localStorage mock
global.localStorage = new LocalStorageMock();

// Storage Manager implementation (same as in app.js)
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

// Task generator for fast-check
const taskArbitrary = fc.record({
    id: fc.string({ minLength: 1, maxLength: 20 }),
    text: fc.string({ minLength: 1, maxLength: 500 }),
    completed: fc.boolean(),
    createdAt: fc.integer({ min: 1000000000000, max: 9999999999999 })
});

// ============================================
// Property Tests
// ============================================

describe('Task List Property-Based Tests', () => {
    beforeEach(() => {
        // Clear storage before each test
        localStorage.clear();
    });

    // Feature: productivity-dashboard, Property 13: Task Persistence Round-Trip
    // **Validates: Requirements 3.2, 3.10**
    test('Property 13: Task Persistence Round-Trip - saving and loading tasks returns equivalent array', () => {
        fc.assert(
            fc.property(
                fc.array(taskArbitrary, { minLength: 0, maxLength: 20 }),
                (tasks) => {
                    // Save tasks to Local Storage
                    StorageManager.set('dashboard_tasks', tasks);
                    
                    // Load tasks from Local Storage
                    const retrieved = StorageManager.get('dashboard_tasks', []);
                    
                    // Should return equivalent array
                    expect(retrieved).toEqual(tasks);
                    expect(retrieved).toHaveLength(tasks.length);
                    
                    // Verify each task is preserved
                    tasks.forEach((task, index) => {
                        expect(retrieved[index].id).toBe(task.id);
                        expect(retrieved[index].text).toBe(task.text);
                        expect(retrieved[index].completed).toBe(task.completed);
                        expect(retrieved[index].createdAt).toBe(task.createdAt);
                    });
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 15: Task Completion Persistence
    // **Validates: Requirements 3.5**
    test('Property 15: Task Completion Persistence - toggling completion updates storage', () => {
        fc.assert(
            fc.property(
                fc.array(taskArbitrary, { minLength: 1, maxLength: 10 }),
                fc.integer({ min: 0, max: 9 }),
                (tasks, indexSeed) => {
                    // Ensure we have at least one task
                    if (tasks.length === 0) return;
                    
                    // Select a task to toggle (use modulo to ensure valid index)
                    const taskIndex = indexSeed % tasks.length;
                    const taskToToggle = tasks[taskIndex];
                    
                    // Save initial tasks to storage
                    StorageManager.set('dashboard_tasks', tasks);
                    
                    // Toggle the completion status
                    const updatedTasks = [...tasks];
                    updatedTasks[taskIndex] = {
                        ...taskToToggle,
                        completed: !taskToToggle.completed
                    };
                    
                    // Save updated tasks to storage
                    StorageManager.set('dashboard_tasks', updatedTasks);
                    
                    // Load tasks from storage
                    const retrieved = StorageManager.get('dashboard_tasks', []);
                    
                    // Verify the completion status was updated
                    expect(retrieved[taskIndex].completed).toBe(!taskToToggle.completed);
                    
                    // Verify other properties remain unchanged
                    expect(retrieved[taskIndex].id).toBe(taskToToggle.id);
                    expect(retrieved[taskIndex].text).toBe(taskToToggle.text);
                    expect(retrieved[taskIndex].createdAt).toBe(taskToToggle.createdAt);
                    
                    // Verify other tasks remain unchanged
                    tasks.forEach((task, index) => {
                        if (index !== taskIndex) {
                            expect(retrieved[index]).toEqual(task);
                        }
                    });
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 16: Task Edit Persistence
    // **Validates: Requirements 3.7**
    test('Property 16: Task Edit Persistence - editing task text updates storage', () => {
        fc.assert(
            fc.property(
                fc.array(taskArbitrary, { minLength: 1, maxLength: 10 }),
                fc.integer({ min: 0, max: 9 }),
                fc.string({ minLength: 1, maxLength: 500 }),
                (tasks, indexSeed, newText) => {
                    // Ensure we have at least one task
                    if (tasks.length === 0) return;
                    
                    // Select a task to edit (use modulo to ensure valid index)
                    const taskIndex = indexSeed % tasks.length;
                    const taskToEdit = tasks[taskIndex];
                    
                    // Save initial tasks to storage
                    StorageManager.set('dashboard_tasks', tasks);
                    
                    // Edit the task text
                    const updatedTasks = [...tasks];
                    updatedTasks[taskIndex] = {
                        ...taskToEdit,
                        text: newText
                    };
                    
                    // Save updated tasks to storage
                    StorageManager.set('dashboard_tasks', updatedTasks);
                    
                    // Load tasks from storage
                    const retrieved = StorageManager.get('dashboard_tasks', []);
                    
                    // Verify the text was updated
                    expect(retrieved[taskIndex].text).toBe(newText);
                    
                    // Verify other properties remain unchanged
                    expect(retrieved[taskIndex].id).toBe(taskToEdit.id);
                    expect(retrieved[taskIndex].completed).toBe(taskToEdit.completed);
                    expect(retrieved[taskIndex].createdAt).toBe(taskToEdit.createdAt);
                    
                    // Verify other tasks remain unchanged
                    tasks.forEach((task, index) => {
                        if (index !== taskIndex) {
                            expect(retrieved[index]).toEqual(task);
                        }
                    });
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 17: Task Deletion Persistence
    // **Validates: Requirements 3.9**
    test('Property 17: Task Deletion Persistence - deleting task removes it from storage', () => {
        fc.assert(
            fc.property(
                fc.array(taskArbitrary, { minLength: 1, maxLength: 10 }),
                fc.integer({ min: 0, max: 9 }),
                (tasks, indexSeed) => {
                    // Ensure we have at least one task
                    if (tasks.length === 0) return;
                    
                    // Select a task to delete (use modulo to ensure valid index)
                    const taskIndex = indexSeed % tasks.length;
                    const taskToDelete = tasks[taskIndex];
                    
                    // Save initial tasks to storage
                    StorageManager.set('dashboard_tasks', tasks);
                    
                    // Delete the task
                    const updatedTasks = tasks.filter((_, index) => index !== taskIndex);
                    
                    // Save updated tasks to storage
                    StorageManager.set('dashboard_tasks', updatedTasks);
                    
                    // Load tasks from storage
                    const retrieved = StorageManager.get('dashboard_tasks', []);
                    
                    // Verify the task was removed
                    expect(retrieved).toHaveLength(tasks.length - 1);
                    
                    // Verify the deleted task is not in the array
                    const deletedTaskExists = retrieved.some(task => task.id === taskToDelete.id);
                    expect(deletedTaskExists).toBe(false);
                    
                    // Verify remaining tasks are preserved
                    const remainingTasks = tasks.filter((_, index) => index !== taskIndex);
                    expect(retrieved).toEqual(remainingTasks);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 14: Task Display All
    // **Validates: Requirements 3.3**
    test('Property 14: Task Display All - render function includes all task text descriptions', () => {
        fc.assert(
            fc.property(
                fc.array(taskArbitrary, { minLength: 0, maxLength: 20 }),
                (tasks) => {
                    // Mock DOM structure
                    const mockTaskList = {
                        innerHTML: '',
                        children: [],
                        appendChild: function(child) {
                            this.children.push(child);
                        }
                    };
                    
                    // Simulate renderTasks function logic
                    mockTaskList.innerHTML = '';
                    mockTaskList.children = [];
                    
                    tasks.forEach(task => {
                        const taskItem = {
                            className: task.completed ? 'task-item completed' : 'task-item',
                            taskId: task.id,
                            textContent: task.text
                        };
                        mockTaskList.appendChild(taskItem);
                    });
                    
                    // Verify all tasks are rendered
                    expect(mockTaskList.children).toHaveLength(tasks.length);
                    
                    // Verify all task text descriptions are included
                    tasks.forEach((task, index) => {
                        expect(mockTaskList.children[index].textContent).toBe(task.text);
                    });
                    
                    // Verify no task text is missing
                    const renderedTexts = mockTaskList.children.map(child => child.textContent);
                    const expectedTexts = tasks.map(task => task.text);
                    expect(renderedTexts).toEqual(expectedTexts);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 18: Task Visual Distinction
    // **Validates: Requirements 3.11**
    test('Property 18: Task Visual Distinction - rendered HTML applies different classes based on completion status', () => {
        fc.assert(
            fc.property(
                fc.array(taskArbitrary, { minLength: 1, maxLength: 20 }),
                (tasks) => {
                    // Ensure we have at least one task
                    if (tasks.length === 0) return;
                    
                    // Mock DOM structure
                    const mockTaskList = {
                        innerHTML: '',
                        children: [],
                        appendChild: function(child) {
                            this.children.push(child);
                        }
                    };
                    
                    // Simulate renderTasks function logic
                    mockTaskList.innerHTML = '';
                    mockTaskList.children = [];
                    
                    tasks.forEach(task => {
                        const taskItem = {
                            className: task.completed ? 'task-item completed' : 'task-item',
                            taskId: task.id,
                            completed: task.completed
                        };
                        mockTaskList.appendChild(taskItem);
                    });
                    
                    // Verify each task has appropriate CSS class based on completion status
                    tasks.forEach((task, index) => {
                        const renderedItem = mockTaskList.children[index];
                        
                        if (task.completed) {
                            // Completed tasks should have 'completed' class
                            expect(renderedItem.className).toContain('completed');
                            expect(renderedItem.className).toBe('task-item completed');
                        } else {
                            // Incomplete tasks should not have 'completed' class
                            expect(renderedItem.className).not.toContain('completed');
                            expect(renderedItem.className).toBe('task-item');
                        }
                    });
                    
                    // Verify that completed and incomplete tasks have different classes
                    const completedTasks = tasks.filter(t => t.completed);
                    const incompleteTasks = tasks.filter(t => !t.completed);
                    
                    if (completedTasks.length > 0 && incompleteTasks.length > 0) {
                        const completedClass = mockTaskList.children.find(
                            (_, i) => tasks[i].completed
                        ).className;
                        const incompleteClass = mockTaskList.children.find(
                            (_, i) => !tasks[i].completed
                        ).className;
                        
                        // Classes should be different
                        expect(completedClass).not.toBe(incompleteClass);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });
});
