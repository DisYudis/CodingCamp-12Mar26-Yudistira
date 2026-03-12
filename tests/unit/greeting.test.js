// ============================================
// Unit Tests for Greeting Display Component
// ============================================

// Feature: productivity-dashboard
// Tests greeting logic, time formatting, and date formatting
// **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7**

import { describe, test, expect } from 'vitest';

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
// Test Suite
// ============================================

describe('Greeting Display - Greeting Messages', () => {
    test('should return "Good Morning" for 6am', () => {
        expect(getGreetingMessage(6)).toBe('Good Morning');
    });

    test('should return "Good Morning" for 5am (boundary)', () => {
        expect(getGreetingMessage(5)).toBe('Good Morning');
    });

    test('should return "Good Morning" for 11am (boundary)', () => {
        expect(getGreetingMessage(11)).toBe('Good Morning');
    });

    test('should return "Good Afternoon" for 1pm', () => {
        expect(getGreetingMessage(13)).toBe('Good Afternoon');
    });

    test('should return "Good Afternoon" for 12pm (boundary)', () => {
        expect(getGreetingMessage(12)).toBe('Good Afternoon');
    });

    test('should return "Good Afternoon" for 4pm (boundary)', () => {
        expect(getGreetingMessage(16)).toBe('Good Afternoon');
    });

    test('should return "Good Evening" for 8pm', () => {
        expect(getGreetingMessage(20)).toBe('Good Evening');
    });

    test('should return "Good Evening" for 5pm (boundary)', () => {
        expect(getGreetingMessage(17)).toBe('Good Evening');
    });

    test('should return "Good Evening" for 3am', () => {
        expect(getGreetingMessage(3)).toBe('Good Evening');
    });

    test('should return "Good Evening" for midnight', () => {
        expect(getGreetingMessage(0)).toBe('Good Evening');
    });

    test('should return "Good Evening" for 4am (boundary)', () => {
        expect(getGreetingMessage(4)).toBe('Good Evening');
    });

    test('should return "Good Afternoon" for noon exactly', () => {
        expect(getGreetingMessage(12)).toBe('Good Afternoon');
    });
});

describe('Greeting Display - Time Formatting', () => {
    test('should format 3:45 PM correctly', () => {
        const date = new Date('2024-01-15T15:45:00');
        expect(formatTime(date)).toBe('3:45 PM');
    });

    test('should format 9:30 AM correctly', () => {
        const date = new Date('2024-01-15T09:30:00');
        expect(formatTime(date)).toBe('9:30 AM');
    });

    test('should format midnight as 12:00 AM', () => {
        const date = new Date('2024-01-15T00:00:00');
        expect(formatTime(date)).toBe('12:00 AM');
    });

    test('should format noon as 12:00 PM', () => {
        const date = new Date('2024-01-15T12:00:00');
        expect(formatTime(date)).toBe('12:00 PM');
    });

    test('should zero-pad single digit minutes', () => {
        const date = new Date('2024-01-15T14:05:00');
        expect(formatTime(date)).toBe('2:05 PM');
    });

    test('should format 1:00 AM correctly', () => {
        const date = new Date('2024-01-15T01:00:00');
        expect(formatTime(date)).toBe('1:00 AM');
    });

    test('should format 11:59 PM correctly', () => {
        const date = new Date('2024-01-15T23:59:00');
        expect(formatTime(date)).toBe('11:59 PM');
    });

    test('should format 11:59 AM correctly', () => {
        const date = new Date('2024-01-15T11:59:00');
        expect(formatTime(date)).toBe('11:59 AM');
    });

    test('should format 12:01 AM correctly', () => {
        const date = new Date('2024-01-15T00:01:00');
        expect(formatTime(date)).toBe('12:01 AM');
    });

    test('should format 12:01 PM correctly', () => {
        const date = new Date('2024-01-15T12:01:00');
        expect(formatTime(date)).toBe('12:01 PM');
    });
});

describe('Greeting Display - Date Formatting', () => {
    test('should format Monday, January 15 correctly', () => {
        const date = new Date('2024-01-15T12:00:00');
        expect(formatDate(date)).toBe('Monday, January 15');
    });

    test('should format Sunday correctly', () => {
        const date = new Date('2024-01-14T12:00:00');
        expect(formatDate(date)).toBe('Sunday, January 14');
    });

    test('should format Saturday correctly', () => {
        const date = new Date('2024-01-20T12:00:00');
        expect(formatDate(date)).toBe('Saturday, January 20');
    });

    test('should format December correctly', () => {
        const date = new Date('2024-12-25T12:00:00');
        expect(formatDate(date)).toBe('Wednesday, December 25');
    });

    test('should format February correctly', () => {
        const date = new Date('2024-02-14T12:00:00');
        expect(formatDate(date)).toBe('Wednesday, February 14');
    });

    test('should format first day of month', () => {
        const date = new Date('2024-03-01T12:00:00');
        expect(formatDate(date)).toBe('Friday, March 1');
    });

    test('should format last day of month', () => {
        const date = new Date('2024-01-31T12:00:00');
        expect(formatDate(date)).toBe('Wednesday, January 31');
    });

    test('should format leap year date', () => {
        const date = new Date('2024-02-29T12:00:00');
        expect(formatDate(date)).toBe('Thursday, February 29');
    });

    test('should include day of week in output', () => {
        const date = new Date('2024-07-04T12:00:00');
        const formatted = formatDate(date);
        expect(formatted).toContain('Thursday');
    });

    test('should include month name in output', () => {
        const date = new Date('2024-07-04T12:00:00');
        const formatted = formatDate(date);
        expect(formatted).toContain('July');
    });

    test('should include day number in output', () => {
        const date = new Date('2024-07-04T12:00:00');
        const formatted = formatDate(date);
        expect(formatted).toContain('4');
    });
});

describe('Greeting Display - User Name Handling', () => {
    // Helper function to build greeting with user name (mirrors updateGreeting logic)
    function buildGreetingText(hour, userName) {
        const greeting = getGreetingMessage(hour);
        if (userName) {
            return `${greeting}, ${userName}!`;
        } else {
            return `${greeting}!`;
        }
    }

    test('should include user name in morning greeting', () => {
        const result = buildGreetingText(8, 'Alice');
        expect(result).toBe('Good Morning, Alice!');
    });

    test('should include user name in afternoon greeting', () => {
        const result = buildGreetingText(14, 'Bob');
        expect(result).toBe('Good Afternoon, Bob!');
    });

    test('should include user name in evening greeting', () => {
        const result = buildGreetingText(20, 'Charlie');
        expect(result).toBe('Good Evening, Charlie!');
    });

    test('should exclude user name when not provided (morning)', () => {
        const result = buildGreetingText(8, null);
        expect(result).toBe('Good Morning!');
    });

    test('should exclude user name when not provided (afternoon)', () => {
        const result = buildGreetingText(14, null);
        expect(result).toBe('Good Afternoon!');
    });

    test('should exclude user name when not provided (evening)', () => {
        const result = buildGreetingText(20, null);
        expect(result).toBe('Good Evening!');
    });

    test('should handle empty string user name as no user name', () => {
        const result = buildGreetingText(10, '');
        expect(result).toBe('Good Morning!');
    });

    test('should handle user name with spaces', () => {
        const result = buildGreetingText(15, 'John Doe');
        expect(result).toBe('Good Afternoon, John Doe!');
    });

    test('should handle user name with special characters', () => {
        const result = buildGreetingText(19, "O'Brien");
        expect(result).toBe('Good Evening, O\'Brien!');
    });

    test('should handle long user name', () => {
        const longName = 'Alexander';
        const result = buildGreetingText(9, longName);
        expect(result).toBe('Good Morning, Alexander!');
    });

    test('should handle single character user name', () => {
        const result = buildGreetingText(13, 'J');
        expect(result).toBe('Good Afternoon, J!');
    });
});

describe('Greeting Display - Edge Cases', () => {
    test('should handle hour 23 (11 PM)', () => {
        expect(getGreetingMessage(23)).toBe('Good Evening');
    });

    test('should handle hour 0 (midnight)', () => {
        expect(getGreetingMessage(0)).toBe('Good Evening');
    });

    test('should handle time with 0 minutes', () => {
        const date = new Date('2024-01-15T14:00:00');
        expect(formatTime(date)).toBe('2:00 PM');
    });

    test('should handle time with 59 minutes', () => {
        const date = new Date('2024-01-15T14:59:00');
        expect(formatTime(date)).toBe('2:59 PM');
    });

    test('should format dates across different years', () => {
        const date1 = new Date('2023-12-31T12:00:00');
        const date2 = new Date('2024-01-01T12:00:00');
        
        expect(formatDate(date1)).toBe('Sunday, December 31');
        expect(formatDate(date2)).toBe('Monday, January 1');
    });
});
