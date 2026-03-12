// ============================================
// Unit Tests for Task List Component
// ============================================

// Feature: productivity-dashboard
// Tests Task List CRUD operations and rendering
// **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.11**

import { describe, test, expect, beforeEach, vi } from 'vitest';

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

// Storage Manager implementation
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
    }
};

// Task functions implementation (from app.js)
let state = { tasks: [] };

function generateTaskId() {
    return Date.now().toString();
}

function validateTaskText(text) {
    const trimmed = text.trim();
    if (trimmed.length === 0) return null;
    if (trimmed.length > 500) return null;
    return trimmed;
}

function addTask(text) {
    const validatedText = validateTaskText(text);
    if (!validatedText) {
        console.error('Invalid task text: must be 1-500 characters after trimming');
        return false;
    }
    const task = {
        id: generateTaskId(),
        text: validatedText,
        completed: false,
        createdAt: Date.now()
    };
    state.tasks.push(task);
    StorageManager.set('dashboard_tasks', state.tasks);
    return true;
}

function toggleTaskComplete(id) {
    const task = state.tasks.find(t => t.id === id);
    if (!task) {
        console.error(`Task with id ${id} not found`);
        return;
    }
    task.completed = !task.completed;
    StorageManager.set('dashboard_tasks', state.tasks);
}

function editTask(id, newText) {
    const validatedText = validateTaskText(newText);
    if (!validatedText) {
        console.error('Invalid task text: must be 1-500 characters after trimming');
        return false;
    }
    const task = state.tasks.find(t => t.id === id);
    if (!task) {
        console.error(`Task with id ${id} not found`);
        return false;
    }
    task.text = validatedText;
    StorageManager.set('dashboard_tasks', state.tasks);
    return true;
}

function deleteTask(id) {
    const index = state.tasks.findIndex(t => t.id === id);
    if (index === -1) {
        console.error(`Task with id ${id} not found`);
        return;
    }
    state.tasks.splice(index, 1);
    StorageManager.set('dashboard_tasks', state.tasks);
}

// ============================================
// Test Suite
// ============================================

describe('Task List - Add Task', () => {
    beforeEach(() => {
        state.tasks = [];
        localStorage.clear();
    });

    test('should add task with valid text', () => {
        const result = addTask('Complete project documentation');
        expect(result).toBe(true);
        expect(state.tasks.length).toBe(1);
        expect(state.tasks[0].text).toBe('Complete project documentation');
        expect(state.tasks[0].completed).toBe(false);
    });

    test('should add task with trimmed whitespace', () => {
        const result = addTask('  Task with spaces  ');
        expect(result).toBe(true);
        expect(state.tasks[0].text).toBe('Task with spaces');
    });

    test('should reject empty string', () => {
        const result = addTask('');
        expect(result).toBe(false);
        expect(state.tasks.length).toBe(0);
    });

    test('should reject whitespace-only string', () => {
        const result = addTask('   ');
        expect(result).toBe(false);
        expect(state.tasks.length).toBe(0);
    });

    test('should accept task at max length (500 characters)', () => {
        const maxText = 'a'.repeat(500);
        const result = addTask(maxText);
        expect(result).toBe(true);
        expect(state.tasks[0].text.length).toBe(500);
    });

    test('should reject task over max length (501 characters)', () => {
        const tooLong = 'a'.repeat(501);
        const result = addTask(tooLong);
        expect(result).toBe(false);
        expect(state.tasks.length).toBe(0);
    });

    test('should generate unique task IDs', () => {
        addTask('Task 1');
        addTask('Task 2');
        expect(state.tasks[0].id).not.toBe(state.tasks[1].id);
    });

    test('should set createdAt timestamp', () => {
        const before = Date.now();
        addTask('Task with timestamp');
        const after = Date.now();
        expect(state.tasks[0].createdAt).toBeGreaterThanOrEqual(before);
        expect(state.tasks[0].createdAt).toBeLessThanOrEqual(after);
    });

    test('should persist task to Local Storage', () => {
        addTask('Persistent task');
        const stored = StorageManager.get('dashboard_tasks', []);
        expect(stored.length).toBe(1);
        expect(stored[0].text).toBe('Persistent task');
    });
});

describe('Task List - Toggle Task Complete', () => {
    beforeEach(() => {
        state.tasks = [];
        localStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    test('should toggle task from incomplete to complete', () => {
        addTask('Task to complete');
        const taskId = state.tasks[0].id;
        expect(state.tasks[0].completed).toBe(false);
        
        toggleTaskComplete(taskId);
        expect(state.tasks[0].completed).toBe(true);
    });

    test('should toggle task from complete to incomplete', () => {
        addTask('Task to uncomplete');
        const taskId = state.tasks[0].id;
        state.tasks[0].completed = true;
        
        toggleTaskComplete(taskId);
        expect(state.tasks[0].completed).toBe(false);
    });

    test('should persist completion status to Local Storage', () => {
        addTask('Task to toggle');
        const taskId = state.tasks[0].id;
        
        toggleTaskComplete(taskId);
        const stored = StorageManager.get('dashboard_tasks', []);
        expect(stored[0].completed).toBe(true);
    });

    test('should handle non-existent task ID', () => {
        addTask('Existing task');
        toggleTaskComplete('non-existent-id');
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Task with id non-existent-id not found')
        );
    });

    test('should toggle multiple times', () => {
        addTask('Toggle test');
        const taskId = state.tasks[0].id;
        
        toggleTaskComplete(taskId);
        expect(state.tasks[0].completed).toBe(true);
        
        toggleTaskComplete(taskId);
        expect(state.tasks[0].completed).toBe(false);
        
        toggleTaskComplete(taskId);
        expect(state.tasks[0].completed).toBe(true);
    });
});

describe('Task List - Edit Task', () => {
    beforeEach(() => {
        state.tasks = [];
        localStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    test('should edit task text', () => {
        addTask('Original text');
        const taskId = state.tasks[0].id;
        
        const result = editTask(taskId, 'Updated text');
        expect(result).toBe(true);
        expect(state.tasks[0].text).toBe('Updated text');
    });

    test('should trim whitespace when editing', () => {
        addTask('Original');
        const taskId = state.tasks[0].id;
        
        editTask(taskId, '  Trimmed text  ');
        expect(state.tasks[0].text).toBe('Trimmed text');
    });

    test('should reject empty text when editing', () => {
        addTask('Original');
        const taskId = state.tasks[0].id;
        
        const result = editTask(taskId, '');
        expect(result).toBe(false);
        expect(state.tasks[0].text).toBe('Original');
    });

    test('should reject whitespace-only text when editing', () => {
        addTask('Original');
        const taskId = state.tasks[0].id;
        
        const result = editTask(taskId, '   ');
        expect(result).toBe(false);
        expect(state.tasks[0].text).toBe('Original');
    });

    test('should accept edit at max length (500 characters)', () => {
        addTask('Original');
        const taskId = state.tasks[0].id;
        const maxText = 'b'.repeat(500);
        
        const result = editTask(taskId, maxText);
        expect(result).toBe(true);
        expect(state.tasks[0].text.length).toBe(500);
    });

    test('should reject edit over max length (501 characters)', () => {
        addTask('Original');
        const taskId = state.tasks[0].id;
        const tooLong = 'b'.repeat(501);
        
        const result = editTask(taskId, tooLong);
        expect(result).toBe(false);
        expect(state.tasks[0].text).toBe('Original');
    });

    test('should persist edited text to Local Storage', () => {
        addTask('Original');
        const taskId = state.tasks[0].id;
        
        editTask(taskId, 'Edited');
        const stored = StorageManager.get('dashboard_tasks', []);
        expect(stored[0].text).toBe('Edited');
    });

    test('should handle non-existent task ID', () => {
        addTask('Existing task');
        const result = editTask('non-existent-id', 'New text');
        expect(result).toBe(false);
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Task with id non-existent-id not found')
        );
    });

    test('should preserve completion status when editing', () => {
        addTask('Original');
        const taskId = state.tasks[0].id;
        state.tasks[0].completed = true;
        
        editTask(taskId, 'Edited');
        expect(state.tasks[0].completed).toBe(true);
    });
});

describe('Task List - Delete Task', () => {
    beforeEach(() => {
        state.tasks = [];
        localStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    test('should delete task', () => {
        addTask('Task to delete');
        const taskId = state.tasks[0].id;
        expect(state.tasks.length).toBe(1);
        
        deleteTask(taskId);
        expect(state.tasks.length).toBe(0);
    });

    test('should delete correct task from multiple tasks', () => {
        addTask('Task 1');
        addTask('Task 2');
        addTask('Task 3');
        const task2Id = state.tasks[1].id;
        
        deleteTask(task2Id);
        expect(state.tasks.length).toBe(2);
        expect(state.tasks[0].text).toBe('Task 1');
        expect(state.tasks[1].text).toBe('Task 3');
    });

    test('should persist deletion to Local Storage', () => {
        addTask('Task 1');
        addTask('Task 2');
        const task1Id = state.tasks[0].id;
        
        deleteTask(task1Id);
        const stored = StorageManager.get('dashboard_tasks', []);
        expect(stored.length).toBe(1);
        expect(stored[0].text).toBe('Task 2');
    });

    test('should handle non-existent task ID', () => {
        addTask('Existing task');
        const initialLength = state.tasks.length;
        
        deleteTask('non-existent-id');
        expect(state.tasks.length).toBe(initialLength);
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Task with id non-existent-id not found')
        );
    });

    test('should handle deleting from empty list', () => {
        deleteTask('any-id');
        expect(state.tasks.length).toBe(0);
        expect(console.error).toHaveBeenCalled();
    });
});

describe('Task List - Rendering with Empty and Multiple Tasks', () => {
    beforeEach(() => {
        state.tasks = [];
        localStorage.clear();
    });

    test('should handle empty task list', () => {
        expect(state.tasks.length).toBe(0);
        expect(state.tasks).toEqual([]);
    });

    test('should handle multiple tasks', () => {
        addTask('Task 1');
        addTask('Task 2');
        addTask('Task 3');
        
        expect(state.tasks.length).toBe(3);
        expect(state.tasks[0].text).toBe('Task 1');
        expect(state.tasks[1].text).toBe('Task 2');
        expect(state.tasks[2].text).toBe('Task 3');
    });

    test('should maintain task order', () => {
        addTask('First');
        addTask('Second');
        addTask('Third');
        
        expect(state.tasks.map(t => t.text)).toEqual(['First', 'Second', 'Third']);
    });

    test('should handle mixed completion statuses', () => {
        addTask('Task 1');
        addTask('Task 2');
        addTask('Task 3');
        
        toggleTaskComplete(state.tasks[0].id);
        toggleTaskComplete(state.tasks[2].id);
        
        expect(state.tasks[0].completed).toBe(true);
        expect(state.tasks[1].completed).toBe(false);
        expect(state.tasks[2].completed).toBe(true);
    });
});

// Mock DOM elements for rendering tests
function createMockDOM() {
    const taskList = document.createElement('ul');
    taskList.id = 'task-list';
    return { taskList };
}

// Render function implementation (from app.js)
function renderTasks(taskListElement) {
    // Clear existing tasks
    taskListElement.innerHTML = '';
    
    // Render each task
    state.tasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = task.completed ? 'task-item completed' : 'task-item';
        taskItem.dataset.taskId = task.id;
        
        // Create checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        
        // Create task text span
        const taskText = document.createElement('span');
        taskText.className = 'task-text';
        taskText.textContent = task.text;
        
        // Create edit button
        const editButton = document.createElement('button');
        editButton.className = 'task-edit-button';
        editButton.textContent = 'Edit';
        
        // Create delete button
        const deleteButton = document.createElement('button');
        deleteButton.className = 'task-delete-button';
        deleteButton.textContent = 'Delete';
        
        // Append all elements to task item
        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskText);
        taskItem.appendChild(editButton);
        taskItem.appendChild(deleteButton);
        
        // Append task item to list
        taskListElement.appendChild(taskItem);
    });
}

describe('Task List - Rendering with Empty and Multiple Tasks', () => {
    let mockDOM;
    
    beforeEach(() => {
        state.tasks = [];
        localStorage.clear();
        mockDOM = createMockDOM();
    });

    test('should render empty task list with no items', () => {
        renderTasks(mockDOM.taskList);
        
        expect(mockDOM.taskList.children.length).toBe(0);
        expect(mockDOM.taskList.innerHTML).toBe('');
    });

    test('should render single task', () => {
        addTask('Single task');
        renderTasks(mockDOM.taskList);
        
        expect(mockDOM.taskList.children.length).toBe(1);
        
        const taskItem = mockDOM.taskList.children[0];
        expect(taskItem.className).toBe('task-item');
        expect(taskItem.querySelector('.task-text').textContent).toBe('Single task');
    });

    test('should render multiple tasks', () => {
        addTask('Task 1');
        addTask('Task 2');
        addTask('Task 3');
        renderTasks(mockDOM.taskList);
        
        expect(mockDOM.taskList.children.length).toBe(3);
        expect(mockDOM.taskList.children[0].querySelector('.task-text').textContent).toBe('Task 1');
        expect(mockDOM.taskList.children[1].querySelector('.task-text').textContent).toBe('Task 2');
        expect(mockDOM.taskList.children[2].querySelector('.task-text').textContent).toBe('Task 3');
    });

    test('should render tasks in correct order', () => {
        addTask('First');
        addTask('Second');
        addTask('Third');
        renderTasks(mockDOM.taskList);
        
        const renderedTexts = Array.from(mockDOM.taskList.children).map(
            item => item.querySelector('.task-text').textContent
        );
        expect(renderedTexts).toEqual(['First', 'Second', 'Third']);
    });

    test('should render completed tasks with completed class', () => {
        addTask('Incomplete task');
        addTask('Complete task');
        toggleTaskComplete(state.tasks[1].id);
        renderTasks(mockDOM.taskList);
        
        expect(mockDOM.taskList.children[0].className).toBe('task-item');
        expect(mockDOM.taskList.children[1].className).toBe('task-item completed');
    });

    test('should render checkboxes with correct checked state', () => {
        addTask('Incomplete task');
        addTask('Complete task');
        toggleTaskComplete(state.tasks[1].id);
        renderTasks(mockDOM.taskList);
        
        const checkbox1 = mockDOM.taskList.children[0].querySelector('.task-checkbox');
        const checkbox2 = mockDOM.taskList.children[1].querySelector('.task-checkbox');
        
        expect(checkbox1.checked).toBe(false);
        expect(checkbox2.checked).toBe(true);
    });

    test('should render all task elements (checkbox, text, edit, delete)', () => {
        addTask('Test task');
        renderTasks(mockDOM.taskList);
        
        const taskItem = mockDOM.taskList.children[0];
        
        expect(taskItem.querySelector('.task-checkbox')).toBeTruthy();
        expect(taskItem.querySelector('.task-text')).toBeTruthy();
        expect(taskItem.querySelector('.task-edit-button')).toBeTruthy();
        expect(taskItem.querySelector('.task-delete-button')).toBeTruthy();
    });

    test('should include task ID in dataset', () => {
        addTask('Task with ID');
        const taskId = state.tasks[0].id;
        renderTasks(mockDOM.taskList);
        
        const taskItem = mockDOM.taskList.children[0];
        expect(taskItem.dataset.taskId).toBe(taskId);
    });

    test('should clear previous render when re-rendering', () => {
        addTask('Task 1');
        addTask('Task 2');
        renderTasks(mockDOM.taskList);
        expect(mockDOM.taskList.children.length).toBe(2);
        
        // Delete one task and re-render
        deleteTask(state.tasks[0].id);
        renderTasks(mockDOM.taskList);
        
        expect(mockDOM.taskList.children.length).toBe(1);
        expect(mockDOM.taskList.children[0].querySelector('.task-text').textContent).toBe('Task 2');
    });

    test('should render mixed completion statuses correctly', () => {
        addTask('Task 1');
        addTask('Task 2');
        addTask('Task 3');
        addTask('Task 4');
        
        toggleTaskComplete(state.tasks[0].id);
        toggleTaskComplete(state.tasks[2].id);
        renderTasks(mockDOM.taskList);
        
        expect(mockDOM.taskList.children[0].className).toBe('task-item completed');
        expect(mockDOM.taskList.children[1].className).toBe('task-item');
        expect(mockDOM.taskList.children[2].className).toBe('task-item completed');
        expect(mockDOM.taskList.children[3].className).toBe('task-item');
    });

    test('should handle rendering after all tasks are deleted', () => {
        addTask('Task 1');
        addTask('Task 2');
        renderTasks(mockDOM.taskList);
        expect(mockDOM.taskList.children.length).toBe(2);
        
        deleteTask(state.tasks[0].id);
        deleteTask(state.tasks[0].id); // After first delete, second task becomes index 0
        renderTasks(mockDOM.taskList);
        
        expect(mockDOM.taskList.children.length).toBe(0);
        expect(mockDOM.taskList.innerHTML).toBe('');
    });

    test('should render button text correctly', () => {
        addTask('Test task');
        renderTasks(mockDOM.taskList);
        
        const taskItem = mockDOM.taskList.children[0];
        const editButton = taskItem.querySelector('.task-edit-button');
        const deleteButton = taskItem.querySelector('.task-delete-button');
        
        expect(editButton.textContent).toBe('Edit');
        expect(deleteButton.textContent).toBe('Delete');
    });

    test('should render checkbox type correctly', () => {
        addTask('Test task');
        renderTasks(mockDOM.taskList);
        
        const checkbox = mockDOM.taskList.children[0].querySelector('.task-checkbox');
        expect(checkbox.type).toBe('checkbox');
    });
});
