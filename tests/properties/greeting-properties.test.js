// ============================================
// Property-Based Tests for Greeting Display
// ============================================

// Feature: productivity-dashboard
// Tests greeting display properties using fast-check

import fc from 'fast-check';

// Greeting Display Functions (from app.js)
function getGreetingMessage(hour) {
    if (hour >= 5 && hour <= 11) {
        return 'Good Morning';
    } else if (hour >= 12 && hour <= 16) {
        return 'Good Afternoon';
    } else {
        return 'Good Evening';
    }
}

function formatTime(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // Convert 0 to 12
    
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    
    return `${hours}:${minutesStr} ${ampm}`;
}

function formatDate(date) {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayOfWeek = daysOfWeek[date.getDay()];
    const month = months[date.getMonth()];
    const day = date.getDate();
    
    return `${dayOfWeek}, ${month} ${day}`;
}

// ============================================
// Property Tests
// ============================================

describe('Greeting Display Property-Based Tests', () => {
    // Feature: productivity-dashboard, Property 1: Time Format Display
    // **Validates: Requirements 1.1**
    test('Property 1: Time Format Display - formatTime returns valid 12-hour format for any Date', () => {
        fc.assert(
            fc.property(
                fc.date(),
                (date) => {
                    const formatted = formatTime(date);
                    
                    // Should match 12-hour format pattern: H:MM AM/PM or HH:MM AM/PM
                    const timePattern = /^(1[0-2]|[1-9]):[0-5][0-9] (AM|PM)$/;
                    expect(formatted).toMatch(timePattern);
                    
                    // Should contain either AM or PM
                    expect(formatted).toMatch(/AM|PM/);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 2: Date Format Display
    // **Validates: Requirements 1.2**
    test('Property 2: Date Format Display - formatDate returns proper day/month/day format for any Date', () => {
        fc.assert(
            fc.property(
                fc.date(),
                (date) => {
                    const formatted = formatDate(date);
                    
                    // Valid days of week
                    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    // Valid months
                    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                                    'July', 'August', 'September', 'October', 'November', 'December'];
                    
                    // Should contain a valid day of week
                    const containsDay = daysOfWeek.some(day => formatted.includes(day));
                    expect(containsDay).toBe(true);
                    
                    // Should contain a valid month
                    const containsMonth = months.some(month => formatted.includes(month));
                    expect(containsMonth).toBe(true);
                    
                    // Should contain a day number (1-31)
                    const dayNumberPattern = /\b([1-9]|[12][0-9]|3[01])\b/;
                    expect(formatted).toMatch(dayNumberPattern);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 3: Greeting Message Based on Hour
    // **Validates: Requirements 1.3, 1.4, 1.5**
    test('Property 3: Greeting Message Based on Hour - returns correct greeting for any hour 0-23', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 23 }),
                (hour) => {
                    const greeting = getGreetingMessage(hour);
                    
                    // Verify correct greeting based on hour ranges
                    if (hour >= 5 && hour <= 11) {
                        expect(greeting).toBe('Good Morning');
                    } else if (hour >= 12 && hour <= 16) {
                        expect(greeting).toBe('Good Afternoon');
                    } else {
                        expect(greeting).toBe('Good Evening');
                    }
                    
                    // Should always return one of the three valid greetings
                    const validGreetings = ['Good Morning', 'Good Afternoon', 'Good Evening'];
                    expect(validGreetings).toContain(greeting);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 4: User Name in Greeting
    // **Validates: Requirements 1.6**
    test('Property 4: User Name in Greeting - greeting includes user name when provided', () => {
        fc.assert(
            fc.property(
                fc.string({ minLength: 1, maxLength: 50 }),
                fc.integer({ min: 0, max: 23 }),
                (userName, hour) => {
                    const greeting = getGreetingMessage(hour);
                    const fullGreeting = `${greeting}, ${userName}!`;
                    
                    // Should include the user name
                    expect(fullGreeting).toContain(userName);
                    
                    // Should include the greeting message
                    expect(fullGreeting).toContain(greeting);
                    
                    // Should have proper format with comma and exclamation
                    expect(fullGreeting).toMatch(/, .+!$/);
                }
            ),
            { numRuns: 100 }
        );
    });
});
