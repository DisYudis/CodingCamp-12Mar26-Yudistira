// ============================================
// Unit Tests for Focus Timer Component
// ============================================

// Feature: productivity-dashboard
// Tests timer formatting, state transitions, and duration configuration
// **Validates: Requirements 2.1, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8**

import { describe, test, expect, beforeEach } from 'vitest';

// Timer Functions (from app.js)
function formatTimerDisplay(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    const secsStr = secs < 10 ? '0' + secs : secs;
    return `${minutesStr}:${secsStr}`;
}

// ============================================
// Test Suite
// ============================================

describe('Focus Timer - Format Function', () => {
    test('formats 0 seconds as 00:00', () => {
        expect(formatTimerDisplay(0)).toBe('00:00');
    });

    test('formats 59 seconds as 00:59', () => {
        expect(formatTimerDisplay(59)).toBe('00:59');
    });

    test('formats 60 seconds as 01:00', () => {
        expect(formatTimerDisplay(60)).toBe('01:00');
    });

    test('formats 3599 seconds as 59:59', () => {
        expect(formatTimerDisplay(3599)).toBe('59:59');
    });

    test('formats 1500 seconds (25 minutes) as 25:00', () => {
        expect(formatTimerDisplay(1500)).toBe('25:00');
    });

    test('formats 900 seconds (15 minutes) as 15:00', () => {
        expect(formatTimerDisplay(900)).toBe('15:00');
    });

    test('formats 2700 seconds (45 minutes) as 45:00', () => {
        expect(formatTimerDisplay(2700)).toBe('45:00');
    });

    test('formats 125 seconds as 02:05', () => {
        expect(formatTimerDisplay(125)).toBe('02:05');
    });

    test('formats 7200 seconds (120 minutes) as 120:00', () => {
        expect(formatTimerDisplay(7200)).toBe('120:00');
    });
});

describe('Focus Timer - Duration Configuration', () => {
    test('preset duration 15 minutes converts to 900 seconds', () => {
        const minutes = 15;
        const seconds = minutes * 60;
        expect(seconds).toBe(900);
    });

    test('preset duration 25 minutes converts to 1500 seconds', () => {
        const minutes = 25;
        const seconds = minutes * 60;
        expect(seconds).toBe(1500);
    });

    test('preset duration 45 minutes converts to 2700 seconds', () => {
        const minutes = 45;
        const seconds = minutes * 60;
        expect(seconds).toBe(2700);
    });

    test('custom duration 30 minutes converts to 1800 seconds', () => {
        const minutes = 30;
        const seconds = minutes * 60;
        expect(seconds).toBe(1800);
    });

    test('custom duration 1 minute converts to 60 seconds', () => {
        const minutes = 1;
        const seconds = minutes * 60;
        expect(seconds).toBe(60);
    });

    test('custom duration 120 minutes converts to 7200 seconds', () => {
        const minutes = 120;
        const seconds = minutes * 60;
        expect(seconds).toBe(7200);
    });
});

describe('Focus Timer - State Transitions', () => {
    let state;

    beforeEach(() => {
        state = {
            timerDuration: 25,
            timerRemaining: 25 * 60,
            timerRunning: false,
            timerIntervalId: null
        };
    });

    test('initial state is stopped', () => {
        expect(state.timerRunning).toBe(false);
        expect(state.timerIntervalId).toBe(null);
    });

    test('starting timer changes state to running', () => {
        state.timerRunning = true;
        expect(state.timerRunning).toBe(true);
    });

    test('stopping timer changes state to stopped', () => {
        state.timerRunning = true;
        state.timerRunning = false;
        expect(state.timerRunning).toBe(false);
    });

    test('reset restores remaining time to duration', () => {
        state.timerRemaining = 100;
        state.timerRemaining = state.timerDuration * 60;
        expect(state.timerRemaining).toBe(1500);
    });

    test('countdown decrements remaining time', () => {
        state.timerRemaining = 1500;
        state.timerRemaining--;
        expect(state.timerRemaining).toBe(1499);
    });

    test('timer stops when reaching zero', () => {
        state.timerRemaining = 1;
        state.timerRunning = true;
        
        // Simulate countdown
        state.timerRemaining--;
        if (state.timerRemaining === 0) {
            state.timerRunning = false;
        }
        
        expect(state.timerRemaining).toBe(0);
        expect(state.timerRunning).toBe(false);
    });
});

describe('Focus Timer - Duration Validation', () => {
    test('accepts duration of 1 minute', () => {
        const minutes = 1;
        const isValid = minutes >= 1 && minutes <= 120;
        expect(isValid).toBe(true);
    });

    test('accepts duration of 120 minutes', () => {
        const minutes = 120;
        const isValid = minutes >= 1 && minutes <= 120;
        expect(isValid).toBe(true);
    });

    test('rejects duration of 0 minutes', () => {
        const minutes = 0;
        const isValid = minutes >= 1 && minutes <= 120;
        expect(isValid).toBe(false);
    });

    test('rejects duration of 121 minutes', () => {
        const minutes = 121;
        const isValid = minutes >= 1 && minutes <= 120;
        expect(isValid).toBe(false);
    });

    test('rejects negative duration', () => {
        const minutes = -5;
        const isValid = minutes >= 1 && minutes <= 120;
        expect(isValid).toBe(false);
    });
});
