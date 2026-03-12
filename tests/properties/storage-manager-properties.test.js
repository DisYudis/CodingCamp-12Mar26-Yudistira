// ============================================
// Property-Based Tests for Storage Manager
// ============================================

// Feature: productivity-dashboard
// Tests persistence round-trip properties for Storage Manager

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

// ============================================
// Property Tests
// ============================================

describe('Storage Manager Property-Based Tests', () => {
    beforeEach(() => {
        // Clear storage before each test
        localStorage.clear();
    });

    // Feature: productivity-dashboard, Property 5: User Name Persistence Round-Trip
    // **Validates: Requirements 1.8**
    test('Property 5: User Name Persistence Round-Trip - setting and retrieving user name returns same value', () => {
        fc.assert(
            fc.property(
                fc.string({ minLength: 1, maxLength: 50 }),
                (userName) => {
                    // Set the user name
                    StorageManager.set('dashboard_userName', userName);
                    
                    // Retrieve the user name
                    const retrieved = StorageManager.get('dashboard_userName', null);
                    
                    // Should return the same value
                    expect(retrieved).toBe(userName);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 12: Timer Duration Persistence Round-Trip
    // **Validates: Requirements 2.9, 2.10**
    test('Property 12: Timer Duration Persistence Round-Trip - setting and retrieving timer duration returns same value', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 120 }),
                (duration) => {
                    // Set the timer duration
                    StorageManager.set('dashboard_timerDuration', duration);
                    
                    // Retrieve the timer duration
                    const retrieved = StorageManager.get('dashboard_timerDuration', 25);
                    
                    // Should return the same value
                    expect(retrieved).toBe(duration);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 24: Theme Persistence Round-Trip
    // **Validates: Requirements 5.5, 5.6**
    test('Property 24: Theme Persistence Round-Trip - setting and retrieving theme returns same value', () => {
        fc.assert(
            fc.property(
                fc.constantFrom('light', 'dark'),
                (theme) => {
                    // Set the theme
                    StorageManager.set('dashboard_theme', theme);
                    
                    // Retrieve the theme
                    const retrieved = StorageManager.get('dashboard_theme', 'light');
                    
                    // Should return the same value
                    expect(retrieved).toBe(theme);
                }
            ),
            { numRuns: 100 }
        );
    });
});
