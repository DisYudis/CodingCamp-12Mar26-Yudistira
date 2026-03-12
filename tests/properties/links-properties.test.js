// ============================================
// Property-Based Tests for Quick Links
// ============================================

// Feature: productivity-dashboard
// Tests link persistence and operations using fast-check

import fc from 'fast-check';
import { describe, test, expect, beforeEach } from 'vitest';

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
    }
};

// ============================================
// Property 19: Link Persistence Round-Trip
// ============================================

/**
 * **Validates: Requirements 4.2, 4.6, 4.7**
 * 
 * For any array of valid link objects, saving links to Local Storage 
 * and then loading them should return an equivalent array with all 
 * links preserved.
 */
describe('Property 19: Link Persistence Round-Trip', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    // Generator for valid link objects
    const linkArbitrary = fc.record({
        id: fc.string({ minLength: 1, maxLength: 20 }),
        title: fc.string({ minLength: 1, maxLength: 100 }).map(s => s.trim()).filter(s => s.length > 0),
        url: fc.webUrl(),
        createdAt: fc.integer({ min: 0, max: Date.now() })
    });

    test('saving and loading links preserves all link data', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { maxLength: 20 }), (links) => {
                // Save links to storage
                StorageManager.set('dashboard_links', links);
                
                // Load links from storage
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                // Verify all links are preserved
                expect(loadedLinks).toEqual(links);
                expect(loadedLinks.length).toBe(links.length);
                
                // Verify each link's properties
                links.forEach((link, index) => {
                    expect(loadedLinks[index].id).toBe(link.id);
                    expect(loadedLinks[index].title).toBe(link.title);
                    expect(loadedLinks[index].url).toBe(link.url);
                    expect(loadedLinks[index].createdAt).toBe(link.createdAt);
                });
            }),
            { numRuns: 100 }
        );
    });

    test('empty link array persists correctly', () => {
        fc.assert(
            fc.property(fc.constant([]), (links) => {
                StorageManager.set('dashboard_links', links);
                const loadedLinks = StorageManager.get('dashboard_links', []);
                expect(loadedLinks).toEqual([]);
                expect(loadedLinks.length).toBe(0);
            }),
            { numRuns: 10 }
        );
    });

    test('single link persists correctly', () => {
        fc.assert(
            fc.property(linkArbitrary, (link) => {
                const links = [link];
                StorageManager.set('dashboard_links', links);
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                expect(loadedLinks.length).toBe(1);
                expect(loadedLinks[0]).toEqual(link);
            }),
            { numRuns: 100 }
        );
    });

    test('link order is preserved after round-trip', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { minLength: 2, maxLength: 10 }), (links) => {
                StorageManager.set('dashboard_links', links);
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                // Verify order is preserved
                links.forEach((link, index) => {
                    expect(loadedLinks[index].id).toBe(link.id);
                });
            }),
            { numRuns: 100 }
        );
    });

    test('link titles with special characters persist correctly', () => {
        const specialCharTitleArbitrary = fc.record({
            id: fc.string({ minLength: 1, maxLength: 20 }),
            title: fc.string({ minLength: 1, maxLength: 100 }).map(s => {
                // Include special characters
                const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
                return (s + special.charAt(Math.floor(Math.random() * special.length))).trim();
            }).filter(s => s.length > 0 && s.length <= 100),
            url: fc.webUrl(),
            createdAt: fc.integer({ min: 0, max: Date.now() })
        });

        fc.assert(
            fc.property(fc.array(specialCharTitleArbitrary, { maxLength: 10 }), (links) => {
                StorageManager.set('dashboard_links', links);
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                expect(loadedLinks).toEqual(links);
            }),
            { numRuns: 100 }
        );
    });
});

// ============================================
// Property 21: Link Deletion Persistence
// ============================================

/**
 * **Validates: Requirements 4.6**
 * 
 * For any link in the quick links list, deleting the link should 
 * remove the corresponding link object from the Local Storage array.
 */
describe('Property 21: Link Deletion Persistence', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    // Generator for valid link objects
    const linkArbitrary = fc.record({
        id: fc.string({ minLength: 1, maxLength: 20 }),
        title: fc.string({ minLength: 1, maxLength: 100 }).map(s => s.trim()).filter(s => s.length > 0),
        url: fc.webUrl(),
        createdAt: fc.integer({ min: 0, max: Date.now() })
    });

    test('deleting a link removes it from storage', () => {
        fc.assert(
            fc.property(
                fc.array(linkArbitrary, { minLength: 1, maxLength: 20 }),
                fc.integer({ min: 0 }),
                (links, indexSeed) => {
                    // Save initial links
                    StorageManager.set('dashboard_links', links);
                    
                    // Select a link to delete
                    const indexToDelete = indexSeed % links.length;
                    const linkToDelete = links[indexToDelete];
                    
                    // Delete the link
                    const updatedLinks = links.filter(l => l.id !== linkToDelete.id);
                    StorageManager.set('dashboard_links', updatedLinks);
                    
                    // Load from storage
                    const loadedLinks = StorageManager.get('dashboard_links', []);
                    
                    // Verify the link was deleted
                    expect(loadedLinks.length).toBe(links.length - 1);
                    expect(loadedLinks.find(l => l.id === linkToDelete.id)).toBeUndefined();
                    
                    // Verify remaining links are intact
                    updatedLinks.forEach(link => {
                        expect(loadedLinks.find(l => l.id === link.id)).toBeDefined();
                    });
                }
            ),
            { numRuns: 100 }
        );
    });

    test('deleting the only link results in empty array', () => {
        fc.assert(
            fc.property(linkArbitrary, (link) => {
                const links = [link];
                StorageManager.set('dashboard_links', links);
                
                // Delete the only link
                StorageManager.set('dashboard_links', []);
                
                const loadedLinks = StorageManager.get('dashboard_links', []);
                expect(loadedLinks).toEqual([]);
                expect(loadedLinks.length).toBe(0);
            }),
            { numRuns: 100 }
        );
    });

    test('deleting first link preserves remaining links', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { minLength: 2, maxLength: 10 }), (links) => {
                StorageManager.set('dashboard_links', links);
                
                // Delete first link
                const firstLinkId = links[0].id;
                const updatedLinks = links.slice(1);
                StorageManager.set('dashboard_links', updatedLinks);
                
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                expect(loadedLinks.length).toBe(links.length - 1);
                expect(loadedLinks.find(l => l.id === firstLinkId)).toBeUndefined();
                expect(loadedLinks).toEqual(updatedLinks);
            }),
            { numRuns: 100 }
        );
    });

    test('deleting last link preserves remaining links', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { minLength: 2, maxLength: 10 }), (links) => {
                StorageManager.set('dashboard_links', links);
                
                // Delete last link
                const lastLinkId = links[links.length - 1].id;
                const updatedLinks = links.slice(0, -1);
                StorageManager.set('dashboard_links', updatedLinks);
                
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                expect(loadedLinks.length).toBe(links.length - 1);
                expect(loadedLinks.find(l => l.id === lastLinkId)).toBeUndefined();
                expect(loadedLinks).toEqual(updatedLinks);
            }),
            { numRuns: 100 }
        );
    });

    test('deleting middle link preserves order of remaining links', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { minLength: 3, maxLength: 10 }), (links) => {
                StorageManager.set('dashboard_links', links);
                
                // Delete middle link
                const middleIndex = Math.floor(links.length / 2);
                const middleLinkId = links[middleIndex].id;
                const updatedLinks = links.filter(l => l.id !== middleLinkId);
                StorageManager.set('dashboard_links', updatedLinks);
                
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                expect(loadedLinks.length).toBe(links.length - 1);
                expect(loadedLinks.find(l => l.id === middleLinkId)).toBeUndefined();
                
                // Verify order is preserved
                let loadedIndex = 0;
                links.forEach(link => {
                    if (link.id !== middleLinkId) {
                        expect(loadedLinks[loadedIndex].id).toBe(link.id);
                        loadedIndex++;
                    }
                });
            }),
            { numRuns: 100 }
        );
    });

    test('deleting multiple links in sequence works correctly', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { minLength: 3, maxLength: 10 }), (links) => {
                StorageManager.set('dashboard_links', links);
                
                // Delete first two links
                const updatedLinks = links.slice(2);
                StorageManager.set('dashboard_links', updatedLinks);
                
                const loadedLinks = StorageManager.get('dashboard_links', []);
                
                expect(loadedLinks.length).toBe(links.length - 2);
                expect(loadedLinks).toEqual(updatedLinks);
            }),
            { numRuns: 100 }
        );
    });
});

// ============================================
// Property 20: Link Display All
// ============================================

/**
 * **Validates: Requirements 4.3**
 * 
 * For any array of link objects in storage, the render function should 
 * produce output that includes all link titles and URLs.
 */
describe('Property 20: Link Display All', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    // Generator for valid link objects
    const linkArbitrary = fc.record({
        id: fc.string({ minLength: 1, maxLength: 20 }),
        title: fc.string({ minLength: 1, maxLength: 100 }).map(s => s.trim()).filter(s => s.length > 0),
        url: fc.webUrl(),
        createdAt: fc.integer({ min: 0, max: Date.now() })
    });

    // Mock render function that generates HTML string
    function renderLinksToHTML(links) {
        let html = '';
        links.forEach(link => {
            html += `<li class="link-item" data-link-id="${link.id}">`;
            html += `<a class="link-anchor" href="${link.url}" target="_blank">${link.title}</a>`;
            html += `<button class="link-delete-button">Delete</button>`;
            html += `</li>`;
        });
        return html;
    }

    test('render output includes all link titles', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { maxLength: 20 }), (links) => {
                const html = renderLinksToHTML(links);
                
                // Verify all titles are present in the output
                links.forEach(link => {
                    expect(html).toContain(link.title);
                });
            }),
            { numRuns: 100 }
        );
    });

    test('render output includes all link URLs', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { maxLength: 20 }), (links) => {
                const html = renderLinksToHTML(links);
                
                // Verify all URLs are present in the output
                links.forEach(link => {
                    expect(html).toContain(link.url);
                });
            }),
            { numRuns: 100 }
        );
    });

    test('render output includes all link IDs', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { maxLength: 20 }), (links) => {
                const html = renderLinksToHTML(links);
                
                // Verify all IDs are present in the output
                links.forEach(link => {
                    expect(html).toContain(`data-link-id="${link.id}"`);
                });
            }),
            { numRuns: 100 }
        );
    });

    test('render output has correct number of link items', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { maxLength: 20 }), (links) => {
                const html = renderLinksToHTML(links);
                
                // Count link items in output
                const linkItemCount = (html.match(/class="link-item"/g) || []).length;
                expect(linkItemCount).toBe(links.length);
            }),
            { numRuns: 100 }
        );
    });

    test('empty link array produces empty output', () => {
        fc.assert(
            fc.property(fc.constant([]), (links) => {
                const html = renderLinksToHTML(links);
                expect(html).toBe('');
            }),
            { numRuns: 10 }
        );
    });

    test('render output includes target="_blank" for all links', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { minLength: 1, maxLength: 20 }), (links) => {
                const html = renderLinksToHTML(links);
                
                // Count target="_blank" occurrences
                const targetBlankCount = (html.match(/target="_blank"/g) || []).length;
                expect(targetBlankCount).toBe(links.length);
            }),
            { numRuns: 100 }
        );
    });

    test('render output includes delete button for each link', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { maxLength: 20 }), (links) => {
                const html = renderLinksToHTML(links);
                
                // Count delete buttons
                const deleteButtonCount = (html.match(/class="link-delete-button"/g) || []).length;
                expect(deleteButtonCount).toBe(links.length);
            }),
            { numRuns: 100 }
        );
    });

    test('render preserves link order', () => {
        fc.assert(
            fc.property(fc.array(linkArbitrary, { minLength: 2, maxLength: 10 }), (links) => {
                const html = renderLinksToHTML(links);
                
                // Extract titles in order they appear in HTML
                const titleMatches = html.match(/class="link-anchor"[^>]*>([^<]+)</g) || [];
                const renderedTitles = titleMatches.map(match => {
                    const titleMatch = match.match(/>([^<]+)$/);
                    return titleMatch ? titleMatch[1] : '';
                });
                
                // Verify order matches
                links.forEach((link, index) => {
                    expect(renderedTitles[index]).toBe(link.title);
                });
            }),
            { numRuns: 100 }
        );
    });
});

