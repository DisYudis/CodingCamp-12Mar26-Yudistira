// ============================================
// Unit Tests for Theme Manager
// ============================================

// Feature: productivity-dashboard
// Tests theme management functionality
// **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7**

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

// Set up DOM environment
const dom = new JSDOM('<!DOCTYPE html><html><body><button id="theme-toggle"><span class="theme-icon">🌙</span></button></body></html>');
global.document = dom.window.document;
global.window = dom.window;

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

global.localStorage = new LocalStorageMock();

// Storage Manager implementation
const StorageManager = {
    get(key, defaultValue) {
        try {
            const data = localStorage.getItem(key);
            if (data === null) return defaultValue;
            return JSON.parse(data);
        } catch (error) {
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

// Theme state
let state = {
    theme: 'light'
};

// Theme Manager functions
function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(state.theme);
    StorageManager.set('dashboard_theme', state.theme);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = '☀️';
        }
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = '🌙';
        }
    }
}

// ============================================
// Test Suite
// ============================================

describe('Theme Manager - Toggle Functionality', () => {
    beforeEach(() => {
        localStorage.clear();
        state.theme = 'light';
        document.documentElement.removeAttribute('data-theme');
    });

    test('should toggle from light to dark', () => {
        state.theme = 'light';
        toggleTheme();
        expect(state.theme).toBe('dark');
    });

    test('should toggle from dark to light', () => {
        state.theme = 'dark';
        toggleTheme();
        expect(state.theme).toBe('light');
    });

    test('should toggle back and forth multiple times', () => {
        state.theme = 'light';
        
        toggleTheme();
        expect(state.theme).toBe('dark');
        
        toggleTheme();
        expect(state.theme).toBe('light');
        
        toggleTheme();
        expect(state.theme).toBe('dark');
        
        toggleTheme();
        expect(state.theme).toBe('light');
    });

    test('should persist theme to localStorage when toggling', () => {
        state.theme = 'light';
        toggleTheme();
        
        const stored = StorageManager.get('dashboard_theme', null);
        expect(stored).toBe('dark');
    });

    test('should update localStorage on each toggle', () => {
        state.theme = 'light';
        
        toggleTheme();
        expect(StorageManager.get('dashboard_theme', null)).toBe('dark');
        
        toggleTheme();
        expect(StorageManager.get('dashboard_theme', null)).toBe('light');
    });
});

describe('Theme Manager - Apply Theme Functionality', () => {
    beforeEach(() => {
        document.documentElement.removeAttribute('data-theme');
    });

    test('should set data-theme attribute to light', () => {
        applyTheme('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    test('should set data-theme attribute to dark', () => {
        applyTheme('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    test('should update theme icon to sun when dark theme is applied', () => {
        applyTheme('dark');
        const icon = document.querySelector('.theme-icon');
        expect(icon.textContent).toBe('☀️');
    });

    test('should update theme icon to moon when light theme is applied', () => {
        applyTheme('light');
        const icon = document.querySelector('.theme-icon');
        expect(icon.textContent).toBe('🌙');
    });

    test('should switch data-theme attribute when changing themes', () => {
        applyTheme('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        
        applyTheme('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        
        applyTheme('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    test('should handle applying same theme multiple times', () => {
        applyTheme('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        
        applyTheme('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
});

describe('Theme Manager - Default Theme', () => {
    beforeEach(() => {
        localStorage.clear();
        state.theme = 'light';
    });

    test('should default to light theme when no preference exists', () => {
        const theme = StorageManager.get('dashboard_theme', 'light');
        expect(theme).toBe('light');
    });

    test('should use light theme as default value', () => {
        const theme = StorageManager.get('dashboard_theme', 'light');
        state.theme = theme;
        expect(state.theme).toBe('light');
    });

    test('should apply light theme when no preference is stored', () => {
        const theme = StorageManager.get('dashboard_theme', 'light');
        applyTheme(theme);
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });
});

describe('Theme Manager - Theme Persistence', () => {
    beforeEach(() => {
        localStorage.clear();
        state.theme = 'light';
    });

    test('should persist light theme to localStorage', () => {
        state.theme = 'light';
        StorageManager.set('dashboard_theme', state.theme);
        
        const retrieved = StorageManager.get('dashboard_theme', 'light');
        expect(retrieved).toBe('light');
    });

    test('should persist dark theme to localStorage', () => {
        state.theme = 'dark';
        StorageManager.set('dashboard_theme', state.theme);
        
        const retrieved = StorageManager.get('dashboard_theme', 'light');
        expect(retrieved).toBe('dark');
    });

    test('should restore theme after simulated reload', () => {
        // Set dark theme
        state.theme = 'dark';
        StorageManager.set('dashboard_theme', state.theme);
        
        // Simulate reload by resetting state
        state.theme = 'light';
        
        // Load from storage
        state.theme = StorageManager.get('dashboard_theme', 'light');
        expect(state.theme).toBe('dark');
    });

    test('should maintain theme preference across multiple operations', () => {
        // Set initial theme
        state.theme = 'dark';
        StorageManager.set('dashboard_theme', state.theme);
        
        // Perform other storage operations
        StorageManager.set('other_key', 'other_value');
        
        // Theme should still be retrievable
        const retrieved = StorageManager.get('dashboard_theme', 'light');
        expect(retrieved).toBe('dark');
    });

    test('should handle theme persistence with toggle', () => {
        state.theme = 'light';
        
        // Toggle to dark
        toggleTheme();
        let retrieved = StorageManager.get('dashboard_theme', 'light');
        expect(retrieved).toBe('dark');
        
        // Toggle back to light
        toggleTheme();
        retrieved = StorageManager.get('dashboard_theme', 'light');
        expect(retrieved).toBe('light');
    });
});

describe('Theme Manager - Integration Tests', () => {
    beforeEach(() => {
        localStorage.clear();
        state.theme = 'light';
        document.documentElement.removeAttribute('data-theme');
    });

    test('should complete full theme toggle workflow', () => {
        // Start with light theme
        state.theme = 'light';
        applyTheme(state.theme);
        
        // Verify initial state
        expect(state.theme).toBe('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        
        // Toggle to dark
        toggleTheme();
        
        // Verify dark theme is applied
        expect(state.theme).toBe('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        expect(StorageManager.get('dashboard_theme', 'light')).toBe('dark');
    });

    test('should initialize with stored theme preference', () => {
        // Store dark theme preference
        StorageManager.set('dashboard_theme', 'dark');
        
        // Simulate app initialization
        state.theme = StorageManager.get('dashboard_theme', 'light');
        applyTheme(state.theme);
        
        // Verify dark theme is loaded and applied
        expect(state.theme).toBe('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    test('should handle complete user session with theme changes', () => {
        // User starts with default light theme
        state.theme = StorageManager.get('dashboard_theme', 'light');
        applyTheme(state.theme);
        expect(state.theme).toBe('light');
        
        // User toggles to dark
        toggleTheme();
        expect(state.theme).toBe('dark');
        expect(StorageManager.get('dashboard_theme', 'light')).toBe('dark');
        
        // Simulate page reload
        state.theme = StorageManager.get('dashboard_theme', 'light');
        applyTheme(state.theme);
        
        // Theme should persist
        expect(state.theme).toBe('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    test('should apply theme and update UI elements together', () => {
        // Apply dark theme
        applyTheme('dark');
        
        // Check both data attribute and icon
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        expect(document.querySelector('.theme-icon').textContent).toBe('☀️');
        
        // Apply light theme
        applyTheme('light');
        
        // Check both data attribute and icon
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        expect(document.querySelector('.theme-icon').textContent).toBe('🌙');
    });
});

describe('Theme Manager - Edge Cases', () => {
    beforeEach(() => {
        localStorage.clear();
        state.theme = 'light';
    });

    test('should handle rapid theme toggles', () => {
        state.theme = 'light';
        
        for (let i = 0; i < 10; i++) {
            toggleTheme();
        }
        
        // After 10 toggles (even number), should be back to light
        expect(state.theme).toBe('light');
    });

    test('should handle applying invalid theme gracefully', () => {
        // Apply invalid theme (should default to light behavior)
        applyTheme('invalid');
        
        // Should apply light theme behavior (else branch)
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    test('should maintain theme state consistency', () => {
        state.theme = 'dark';
        applyTheme(state.theme);
        StorageManager.set('dashboard_theme', state.theme);
        
        // All three should be consistent
        expect(state.theme).toBe('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        expect(StorageManager.get('dashboard_theme', 'light')).toBe('dark');
    });
});
