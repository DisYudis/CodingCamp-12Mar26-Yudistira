// ============================================
// Unit Tests for Storage Manager
// ============================================

// Feature: productivity-dashboard
// Tests Storage Manager operations with various data types and edge cases
// **Validates: Requirements 6.8**

import { describe, test, expect, beforeEach, vi } from 'vitest';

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
// Test Suite
// ============================================

describe('Storage Manager - Get/Set/Remove Operations', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    // Test various data types
    test('should store and retrieve string values', () => {
        StorageManager.set('testKey', 'Hello World');
        expect(StorageManager.get('testKey', null)).toBe('Hello World');
    });

    test('should store and retrieve number values', () => {
        StorageManager.set('testNumber', 42);
        expect(StorageManager.get('testNumber', 0)).toBe(42);
    });

    test('should store and retrieve negative numbers', () => {
        StorageManager.set('testNegative', -100);
        expect(StorageManager.get('testNegative', 0)).toBe(-100);
    });

    test('should store and retrieve floating point numbers', () => {
        StorageManager.set('testFloat', 3.14159);
        expect(StorageManager.get('testFloat', 0)).toBe(3.14159);
    });

    test('should store and retrieve boolean true', () => {
        StorageManager.set('testBool', true);
        expect(StorageManager.get('testBool', false)).toBe(true);
    });

    test('should store and retrieve boolean false', () => {
        StorageManager.set('testBool', false);
        expect(StorageManager.get('testBool', true)).toBe(false);
    });

    test('should store and retrieve null values', () => {
        StorageManager.set('testNull', null);
        expect(StorageManager.get('testNull', 'default')).toBe(null);
    });

    test('should store and retrieve object values', () => {
        const obj = { name: 'John', age: 30, active: true };
        StorageManager.set('testObject', obj);
        expect(StorageManager.get('testObject', {})).toEqual(obj);
    });

    test('should store and retrieve nested objects', () => {
        const nested = {
            user: {
                profile: {
                    name: 'Jane',
                    settings: { theme: 'dark' }
                }
            }
        };
        StorageManager.set('testNested', nested);
        expect(StorageManager.get('testNested', {})).toEqual(nested);
    });

    test('should store and retrieve array values', () => {
        const arr = [1, 2, 3, 4, 5];
        StorageManager.set('testArray', arr);
        expect(StorageManager.get('testArray', [])).toEqual(arr);
    });

    test('should store and retrieve array of objects', () => {
        const tasks = [
            { id: '1', text: 'Task 1', completed: false },
            { id: '2', text: 'Task 2', completed: true }
        ];
        StorageManager.set('testTasks', tasks);
        expect(StorageManager.get('testTasks', [])).toEqual(tasks);
    });

    test('should store and retrieve empty array', () => {
        StorageManager.set('testEmpty', []);
        expect(StorageManager.get('testEmpty', null)).toEqual([]);
    });

    test('should store and retrieve empty object', () => {
        StorageManager.set('testEmpty', {});
        expect(StorageManager.get('testEmpty', null)).toEqual({});
    });

    test('should store and retrieve empty string', () => {
        StorageManager.set('testEmpty', '');
        expect(StorageManager.get('testEmpty', 'default')).toBe('');
    });

    test('should store and retrieve zero', () => {
        StorageManager.set('testZero', 0);
        expect(StorageManager.get('testZero', 100)).toBe(0);
    });

    // Test remove operation
    test('should remove stored values', () => {
        StorageManager.set('testKey', 'value');
        StorageManager.remove('testKey');
        expect(StorageManager.get('testKey', 'default')).toBe('default');
    });

    test('should handle removing non-existent keys', () => {
        StorageManager.remove('nonExistent');
        expect(StorageManager.get('nonExistent', 'default')).toBe('default');
    });

    // Test default values
    test('should return default value for non-existent key', () => {
        expect(StorageManager.get('nonExistent', 'myDefault')).toBe('myDefault');
    });

    test('should return default value for removed key', () => {
        StorageManager.set('testKey', 'value');
        StorageManager.remove('testKey');
        expect(StorageManager.get('testKey', 'defaultValue')).toBe('defaultValue');
    });
});

describe('Storage Manager - JSON Serialization Edge Cases', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test('should handle strings with special characters', () => {
        const special = 'Hello\nWorld\t"Quotes"\r\nBackslash\\';
        StorageManager.set('testSpecial', special);
        expect(StorageManager.get('testSpecial', '')).toBe(special);
    });

    test('should handle strings with unicode characters', () => {
        const unicode = '你好世界 🌍 émojis 🎉';
        StorageManager.set('testUnicode', unicode);
        expect(StorageManager.get('testUnicode', '')).toBe(unicode);
    });

    test('should handle objects with special characters in values', () => {
        const obj = {
            message: 'Line1\nLine2\tTab',
            quote: 'He said "Hello"',
            path: 'C:\\Users\\Test'
        };
        StorageManager.set('testSpecialObj', obj);
        expect(StorageManager.get('testSpecialObj', {})).toEqual(obj);
    });

    test('should handle very long strings', () => {
        const longString = 'a'.repeat(10000);
        StorageManager.set('testLong', longString);
        expect(StorageManager.get('testLong', '').length).toBe(10000);
    });

    test('should handle arrays with mixed types', () => {
        const mixed = [1, 'two', true, null, { key: 'value' }, [1, 2, 3]];
        StorageManager.set('testMixed', mixed);
        expect(StorageManager.get('testMixed', [])).toEqual(mixed);
    });

    test('should handle objects with numeric keys', () => {
        const obj = { 0: 'zero', 1: 'one', 2: 'two' };
        StorageManager.set('testNumericKeys', obj);
        expect(StorageManager.get('testNumericKeys', {})).toEqual(obj);
    });

    test('should handle Date objects as strings after serialization', () => {
        const date = new Date('2024-01-01T00:00:00Z');
        StorageManager.set('testDate', date);
        const retrieved = StorageManager.get('testDate', null);
        // Date objects are serialized to ISO strings
        expect(retrieved).toBe(date.toISOString());
    });

    test('should not store undefined values (converts to null)', () => {
        const obj = { a: 1, b: undefined, c: 3 };
        StorageManager.set('testUndefined', obj);
        const retrieved = StorageManager.get('testUndefined', {});
        // JSON.stringify removes undefined properties
        expect(retrieved).toEqual({ a: 1, c: 3 });
    });

    test('should handle objects with null prototype', () => {
        const obj = Object.create(null);
        obj.key = 'value';
        StorageManager.set('testNullProto', obj);
        expect(StorageManager.get('testNullProto', {}).key).toBe('value');
    });
});

describe('Storage Manager - Corrupted Data Handling', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    test('should return default value for invalid JSON', () => {
        localStorage.setItem('corruptedKey', 'not valid json {]');
        expect(StorageManager.get('corruptedKey', 'default')).toBe('default');
        expect(console.error).toHaveBeenCalled();
    });

    test('should return default value for malformed JSON', () => {
        localStorage.setItem('malformedKey', '{"incomplete": ');
        expect(StorageManager.get('malformedKey', 'default')).toBe('default');
        expect(console.error).toHaveBeenCalled();
    });

    test('should return default value for truncated JSON', () => {
        localStorage.setItem('truncatedKey', '{"key": "val');
        expect(StorageManager.get('truncatedKey', {})).toEqual({});
        expect(console.error).toHaveBeenCalled();
    });

    test('should return default value for JSON with trailing garbage', () => {
        localStorage.setItem('garbageKey', '{"key": "value"}garbage');
        expect(StorageManager.get('garbageKey', null)).toBe(null);
        expect(console.error).toHaveBeenCalled();
    });

    test('should handle empty string as corrupted data', () => {
        localStorage.setItem('emptyKey', '');
        expect(StorageManager.get('emptyKey', 'default')).toBe('default');
        expect(console.error).toHaveBeenCalled();
    });

    test('should handle single quote JSON (invalid)', () => {
        localStorage.setItem('singleQuoteKey', "{'key': 'value'}");
        expect(StorageManager.get('singleQuoteKey', {})).toEqual({});
        expect(console.error).toHaveBeenCalled();
    });

    test('should handle unquoted keys (invalid JSON)', () => {
        localStorage.setItem('unquotedKey', '{key: "value"}');
        expect(StorageManager.get('unquotedKey', {})).toEqual({});
        expect(console.error).toHaveBeenCalled();
    });

    test('should log error message when parsing fails', () => {
        localStorage.setItem('errorKey', 'invalid');
        StorageManager.get('errorKey', 'default');
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Failed to get errorKey from storage:'),
            expect.any(Error)
        );
    });
});

describe('Storage Manager - Local Storage Unavailability', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    test('should detect when Local Storage is available', () => {
        expect(StorageManager.isAvailable()).toBe(true);
    });

    test('should handle setItem errors gracefully', () => {
        const originalSetItem = localStorage.setItem;
        localStorage.setItem = vi.fn(() => {
            throw new Error('QuotaExceededError');
        });

        StorageManager.set('testKey', 'value');
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Failed to set testKey in storage:'),
            expect.any(Error)
        );

        localStorage.setItem = originalSetItem;
    });

    test('should handle getItem errors gracefully', () => {
        const originalGetItem = localStorage.getItem;
        localStorage.getItem = vi.fn(() => {
            throw new Error('Storage access denied');
        });

        const result = StorageManager.get('testKey', 'default');
        expect(result).toBe('default');
        expect(console.error).toHaveBeenCalled();

        localStorage.getItem = originalGetItem;
    });

    test('should handle removeItem errors gracefully', () => {
        const originalRemoveItem = localStorage.removeItem;
        localStorage.removeItem = vi.fn(() => {
            throw new Error('Storage access denied');
        });

        StorageManager.remove('testKey');
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Failed to remove testKey from storage:'),
            expect.any(Error)
        );

        localStorage.removeItem = originalRemoveItem;
    });

    test('should handle clear errors gracefully', () => {
        const originalClear = localStorage.clear;
        localStorage.clear = vi.fn(() => {
            throw new Error('Storage access denied');
        });

        StorageManager.clear();
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Failed to clear storage:'),
            expect.any(Error)
        );

        localStorage.clear = originalClear;
    });

    test('should return false when isAvailable check fails', () => {
        const originalSetItem = localStorage.setItem;
        localStorage.setItem = vi.fn(() => {
            throw new Error('QuotaExceededError');
        });

        expect(StorageManager.isAvailable()).toBe(false);

        localStorage.setItem = originalSetItem;
    });

    test('should handle null localStorage gracefully', () => {
        const originalLocalStorage = global.localStorage;
        global.localStorage = null;

        expect(() => {
            StorageManager.isAvailable();
        }).toThrow();

        global.localStorage = originalLocalStorage;
    });
});

describe('Storage Manager - Clear Operation', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test('should clear all stored data', () => {
        StorageManager.set('key1', 'value1');
        StorageManager.set('key2', 'value2');
        StorageManager.set('key3', 'value3');

        StorageManager.clear();

        expect(StorageManager.get('key1', null)).toBe(null);
        expect(StorageManager.get('key2', null)).toBe(null);
        expect(StorageManager.get('key3', null)).toBe(null);
    });

    test('should handle clearing empty storage', () => {
        StorageManager.clear();
        expect(StorageManager.get('anyKey', 'default')).toBe('default');
    });
});

describe('Storage Manager - Multiple Operations', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test('should handle multiple sequential operations', () => {
        StorageManager.set('key1', 'value1');
        StorageManager.set('key2', 'value2');
        expect(StorageManager.get('key1', null)).toBe('value1');
        expect(StorageManager.get('key2', null)).toBe('value2');
        
        StorageManager.remove('key1');
        expect(StorageManager.get('key1', null)).toBe(null);
        expect(StorageManager.get('key2', null)).toBe('value2');
    });

    test('should handle overwriting existing values', () => {
        StorageManager.set('key', 'original');
        expect(StorageManager.get('key', null)).toBe('original');
        
        StorageManager.set('key', 'updated');
        expect(StorageManager.get('key', null)).toBe('updated');
    });

    test('should handle changing data types for same key', () => {
        StorageManager.set('key', 'string');
        expect(StorageManager.get('key', null)).toBe('string');
        
        StorageManager.set('key', 123);
        expect(StorageManager.get('key', null)).toBe(123);
        
        StorageManager.set('key', { obj: true });
        expect(StorageManager.get('key', null)).toEqual({ obj: true });
    });
});
