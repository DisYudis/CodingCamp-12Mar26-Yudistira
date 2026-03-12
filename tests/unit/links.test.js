// ============================================
// Unit Tests for Quick Links Component
// ============================================

// Feature: productivity-dashboard
// Tests Quick Links add, delete, and rendering operations
// **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6**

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

// Quick Links functions implementation (from app.js)
let state = { links: [] };

function generateLinkId() {
    return Date.now().toString();
}

function validateLinkTitle(title) {
    const trimmed = title.trim();
    if (trimmed.length === 0) return null;
    if (trimmed.length > 100) return null;
    return trimmed;
}

function validateUrl(url) {
    const trimmed = url.trim();
    if (trimmed.length === 0) return null;
    
    // Auto-prepend https:// if no protocol is present
    let normalizedUrl = trimmed;
    if (!trimmed.match(/^https?:\/\//i)) {
        normalizedUrl = 'https://' + trimmed;
    }
    
    // Basic URL format validation
    try {
        new URL(normalizedUrl);
        return normalizedUrl;
    } catch (error) {
        return null;
    }
}

function addLink(title, url) {
    const validatedTitle = validateLinkTitle(title);
    const validatedUrl = validateUrl(url);
    
    if (!validatedTitle) {
        console.error('Invalid link title: must be 1-100 characters after trimming');
        return false;
    }
    
    if (!validatedUrl) {
        console.error('Invalid link URL: must be a valid URL format');
        return false;
    }
    
    const link = {
        id: generateLinkId(),
        title: validatedTitle,
        url: validatedUrl,
        createdAt: Date.now()
    };
    
    state.links.push(link);
    StorageManager.set('dashboard_links', state.links);
    return true;
}

function deleteLink(id) {
    const index = state.links.findIndex(l => l.id === id);
    if (index === -1) {
        console.error(`Link with id ${id} not found`);
        return;
    }
    state.links.splice(index, 1);
    StorageManager.set('dashboard_links', state.links);
}

// ============================================
// Test Suite
// ============================================

describe('Quick Links - Add Link', () => {
    beforeEach(() => {
        state.links = [];
        localStorage.clear();
    });

    test('should add link with valid URL', () => {
        const result = addLink('GitHub', 'https://github.com');
        expect(result).toBe(true);
        expect(state.links.length).toBe(1);
        expect(state.links[0].title).toBe('GitHub');
        expect(state.links[0].url).toBe('https://github.com');
    });

    test('should add link with trimmed whitespace', () => {
        const result = addLink('  Google  ', '  https://google.com  ');
        expect(result).toBe(true);
        expect(state.links[0].title).toBe('Google');
        expect(state.links[0].url).toBe('https://google.com');
    });

    test('should reject empty title', () => {
        const result = addLink('', 'https://example.com');
        expect(result).toBe(false);
        expect(state.links.length).toBe(0);
    });

    test('should reject whitespace-only title', () => {
        const result = addLink('   ', 'https://example.com');
        expect(result).toBe(false);
        expect(state.links.length).toBe(0);
    });

    test('should reject empty URL', () => {
        const result = addLink('Example', '');
        expect(result).toBe(false);
        expect(state.links.length).toBe(0);
    });

    test('should reject whitespace-only URL', () => {
        const result = addLink('Example', '   ');
        expect(result).toBe(false);
        expect(state.links.length).toBe(0);
    });

    test('should accept title at max length (100 characters)', () => {
        const maxTitle = 'a'.repeat(100);
        const result = addLink(maxTitle, 'https://example.com');
        expect(result).toBe(true);
        expect(state.links[0].title.length).toBe(100);
    });

    test('should reject title over max length (101 characters)', () => {
        const tooLong = 'a'.repeat(101);
        const result = addLink(tooLong, 'https://example.com');
        expect(result).toBe(false);
        expect(state.links.length).toBe(0);
    });

    test('should auto-prepend https:// if missing', () => {
        const result = addLink('Example', 'example.com');
        expect(result).toBe(true);
        expect(state.links[0].url).toBe('https://example.com');
    });

    test('should not prepend https:// if http:// is present', () => {
        const result = addLink('Example', 'http://example.com');
        expect(result).toBe(true);
        expect(state.links[0].url).toBe('http://example.com');
    });

    test('should not prepend https:// if https:// is present', () => {
        const result = addLink('Example', 'https://example.com');
        expect(result).toBe(true);
        expect(state.links[0].url).toBe('https://example.com');
    });

    test('should reject invalid URL format', () => {
        const result = addLink('Invalid', 'not a url');
        expect(result).toBe(false);
        expect(state.links.length).toBe(0);
    });

    test('should accept URL with path', () => {
        const result = addLink('Docs', 'https://example.com/docs/guide');
        expect(result).toBe(true);
        expect(state.links[0].url).toBe('https://example.com/docs/guide');
    });

    test('should accept URL with query parameters', () => {
        const result = addLink('Search', 'https://example.com/search?q=test');
        expect(result).toBe(true);
        expect(state.links[0].url).toBe('https://example.com/search?q=test');
    });

    test('should accept URL with port', () => {
        const result = addLink('Local', 'http://localhost:3000');
        expect(result).toBe(true);
        expect(state.links[0].url).toBe('http://localhost:3000');
    });

    test('should generate unique link IDs', () => {
        addLink('Link 1', 'https://example1.com');
        addLink('Link 2', 'https://example2.com');
        expect(state.links[0].id).not.toBe(state.links[1].id);
    });

    test('should set createdAt timestamp', () => {
        const before = Date.now();
        addLink('Example', 'https://example.com');
        const after = Date.now();
        expect(state.links[0].createdAt).toBeGreaterThanOrEqual(before);
        expect(state.links[0].createdAt).toBeLessThanOrEqual(after);
    });

    test('should persist link to Local Storage', () => {
        addLink('Persistent', 'https://example.com');
        const stored = StorageManager.get('dashboard_links', []);
        expect(stored.length).toBe(1);
        expect(stored[0].title).toBe('Persistent');
        expect(stored[0].url).toBe('https://example.com');
    });
});

describe('Quick Links - URL Validation', () => {
    beforeEach(() => {
        state.links = [];
        localStorage.clear();
    });

    test('validateUrl should return null for empty string', () => {
        expect(validateUrl('')).toBeNull();
    });

    test('validateUrl should return null for whitespace', () => {
        expect(validateUrl('   ')).toBeNull();
    });

    test('validateUrl should auto-prepend https://', () => {
        expect(validateUrl('example.com')).toBe('https://example.com');
    });

    test('validateUrl should preserve http://', () => {
        expect(validateUrl('http://example.com')).toBe('http://example.com');
    });

    test('validateUrl should preserve https://', () => {
        expect(validateUrl('https://example.com')).toBe('https://example.com');
    });

    test('validateUrl should handle case-insensitive protocol', () => {
        expect(validateUrl('HTTP://example.com')).toBe('HTTP://example.com');
        expect(validateUrl('HTTPS://example.com')).toBe('HTTPS://example.com');
    });

    test('validateUrl should return null for invalid URL', () => {
        expect(validateUrl('not a url')).toBeNull();
    });

    test('validateUrl should accept subdomain', () => {
        expect(validateUrl('sub.example.com')).toBe('https://sub.example.com');
    });

    test('validateUrl should accept URL with path', () => {
        expect(validateUrl('example.com/path')).toBe('https://example.com/path');
    });
});

describe('Quick Links - Delete Link', () => {
    beforeEach(() => {
        state.links = [];
        localStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    test('should delete link', () => {
        addLink('To Delete', 'https://example.com');
        const linkId = state.links[0].id;
        expect(state.links.length).toBe(1);
        
        deleteLink(linkId);
        expect(state.links.length).toBe(0);
    });

    test('should delete correct link from multiple links', () => {
        addLink('Link 1', 'https://example1.com');
        addLink('Link 2', 'https://example2.com');
        addLink('Link 3', 'https://example3.com');
        const link2Id = state.links[1].id;
        
        deleteLink(link2Id);
        expect(state.links.length).toBe(2);
        expect(state.links[0].title).toBe('Link 1');
        expect(state.links[1].title).toBe('Link 3');
    });

    test('should persist deletion to Local Storage', () => {
        addLink('Link 1', 'https://example1.com');
        addLink('Link 2', 'https://example2.com');
        const link1Id = state.links[0].id;
        
        deleteLink(link1Id);
        const stored = StorageManager.get('dashboard_links', []);
        expect(stored.length).toBe(1);
        expect(stored[0].title).toBe('Link 2');
    });

    test('should handle non-existent link ID', () => {
        addLink('Existing', 'https://example.com');
        const initialLength = state.links.length;
        
        deleteLink('non-existent-id');
        expect(state.links.length).toBe(initialLength);
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('Link with id non-existent-id not found')
        );
    });

    test('should handle deleting from empty list', () => {
        deleteLink('any-id');
        expect(state.links.length).toBe(0);
        expect(console.error).toHaveBeenCalled();
    });
});

// Mock DOM elements for rendering tests
function createMockDOM() {
    const quickLinksList = document.createElement('ul');
    quickLinksList.id = 'quick-links-list';
    return { quickLinksList };
}

// Render function implementation (from app.js)
function renderLinks(quickLinksListElement) {
    // Clear existing links
    quickLinksListElement.innerHTML = '';
    
    // Render each link
    state.links.forEach(link => {
        const linkItem = document.createElement('li');
        linkItem.className = 'link-item';
        linkItem.dataset.linkId = link.id;
        
        // Create anchor element
        const anchor = document.createElement('a');
        anchor.className = 'link-anchor';
        anchor.href = link.url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.textContent = link.title;
        
        // Create delete button
        const deleteButton = document.createElement('button');
        deleteButton.className = 'link-delete-button';
        deleteButton.textContent = 'Delete';
        
        // Append elements to link item
        linkItem.appendChild(anchor);
        linkItem.appendChild(deleteButton);
        
        // Append link item to list
        quickLinksListElement.appendChild(linkItem);
    });
}

describe('Quick Links - Rendering', () => {
    let mockDOM;
    
    beforeEach(() => {
        state.links = [];
        localStorage.clear();
        mockDOM = createMockDOM();
    });

    test('should render empty list with no items', () => {
        renderLinks(mockDOM.quickLinksList);
        
        expect(mockDOM.quickLinksList.children.length).toBe(0);
        expect(mockDOM.quickLinksList.innerHTML).toBe('');
    });

    test('should render single link', () => {
        addLink('GitHub', 'https://github.com');
        renderLinks(mockDOM.quickLinksList);
        
        expect(mockDOM.quickLinksList.children.length).toBe(1);
        
        const linkItem = mockDOM.quickLinksList.children[0];
        expect(linkItem.className).toBe('link-item');
        
        const anchor = linkItem.querySelector('.link-anchor');
        expect(anchor.textContent).toBe('GitHub');
        expect(anchor.href).toBe('https://github.com/');
        expect(anchor.target).toBe('_blank');
    });

    test('should render multiple links', () => {
        addLink('GitHub', 'https://github.com');
        addLink('Google', 'https://google.com');
        addLink('MDN', 'https://developer.mozilla.org');
        renderLinks(mockDOM.quickLinksList);
        
        expect(mockDOM.quickLinksList.children.length).toBe(3);
        expect(mockDOM.quickLinksList.children[0].querySelector('.link-anchor').textContent).toBe('GitHub');
        expect(mockDOM.quickLinksList.children[1].querySelector('.link-anchor').textContent).toBe('Google');
        expect(mockDOM.quickLinksList.children[2].querySelector('.link-anchor').textContent).toBe('MDN');
    });

    test('should render links in correct order', () => {
        addLink('First', 'https://first.com');
        addLink('Second', 'https://second.com');
        addLink('Third', 'https://third.com');
        renderLinks(mockDOM.quickLinksList);
        
        const renderedTitles = Array.from(mockDOM.quickLinksList.children).map(
            item => item.querySelector('.link-anchor').textContent
        );
        expect(renderedTitles).toEqual(['First', 'Second', 'Third']);
    });

    test('should render link with target="_blank"', () => {
        addLink('Example', 'https://example.com');
        renderLinks(mockDOM.quickLinksList);
        
        const anchor = mockDOM.quickLinksList.children[0].querySelector('.link-anchor');
        expect(anchor.target).toBe('_blank');
    });

    test('should render link with rel="noopener noreferrer"', () => {
        addLink('Example', 'https://example.com');
        renderLinks(mockDOM.quickLinksList);
        
        const anchor = mockDOM.quickLinksList.children[0].querySelector('.link-anchor');
        expect(anchor.rel).toBe('noopener noreferrer');
    });

    test('should render all link elements (anchor and delete button)', () => {
        addLink('Test', 'https://test.com');
        renderLinks(mockDOM.quickLinksList);
        
        const linkItem = mockDOM.quickLinksList.children[0];
        
        expect(linkItem.querySelector('.link-anchor')).toBeTruthy();
        expect(linkItem.querySelector('.link-delete-button')).toBeTruthy();
    });

    test('should include link ID in dataset', () => {
        addLink('Example', 'https://example.com');
        const linkId = state.links[0].id;
        renderLinks(mockDOM.quickLinksList);
        
        const linkItem = mockDOM.quickLinksList.children[0];
        expect(linkItem.dataset.linkId).toBe(linkId);
    });

    test('should clear previous render when re-rendering', () => {
        addLink('Link 1', 'https://example1.com');
        addLink('Link 2', 'https://example2.com');
        renderLinks(mockDOM.quickLinksList);
        expect(mockDOM.quickLinksList.children.length).toBe(2);
        
        // Delete one link and re-render
        deleteLink(state.links[0].id);
        renderLinks(mockDOM.quickLinksList);
        
        expect(mockDOM.quickLinksList.children.length).toBe(1);
        expect(mockDOM.quickLinksList.children[0].querySelector('.link-anchor').textContent).toBe('Link 2');
    });

    test('should handle rendering after all links are deleted', () => {
        addLink('Link 1', 'https://example1.com');
        addLink('Link 2', 'https://example2.com');
        renderLinks(mockDOM.quickLinksList);
        expect(mockDOM.quickLinksList.children.length).toBe(2);
        
        deleteLink(state.links[0].id);
        deleteLink(state.links[0].id); // After first delete, second link becomes index 0
        renderLinks(mockDOM.quickLinksList);
        
        expect(mockDOM.quickLinksList.children.length).toBe(0);
        expect(mockDOM.quickLinksList.innerHTML).toBe('');
    });

    test('should render delete button text correctly', () => {
        addLink('Test', 'https://test.com');
        renderLinks(mockDOM.quickLinksList);
        
        const deleteButton = mockDOM.quickLinksList.children[0].querySelector('.link-delete-button');
        expect(deleteButton.textContent).toBe('Delete');
    });

    test('should render anchor href correctly', () => {
        addLink('Example', 'https://example.com/path');
        renderLinks(mockDOM.quickLinksList);
        
        const anchor = mockDOM.quickLinksList.children[0].querySelector('.link-anchor');
        expect(anchor.href).toBe('https://example.com/path');
    });

    test('should render link with auto-prepended https://', () => {
        addLink('Example', 'example.com');
        renderLinks(mockDOM.quickLinksList);
        
        const anchor = mockDOM.quickLinksList.children[0].querySelector('.link-anchor');
        expect(anchor.href).toBe('https://example.com/');
    });
});
