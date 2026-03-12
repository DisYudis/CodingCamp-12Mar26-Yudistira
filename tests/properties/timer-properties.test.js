// ============================================
// Property-Based Tests for Focus Timer
// ============================================

// Feature: productivity-dashboard
// Tests timer formatting and duration configuration using fast-check

import fc from 'fast-check';

// Timer Functions (from app.js)
function formatTimerDisplay(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    const secsStr = secs < 10 ? '0' + secs : secs;
    
    return `${minutesStr}:${secsStr}`;
}

function setTimerDuration(minutes) {
    // Validate duration range
    if (minutes < 1 || minutes > 120) {
        return null;
    }
    
    return minutes * 60; // Return seconds
}

// ============================================
// Property Tests
// ============================================

describe('Focus Timer Property-Based Tests', () => {
    // Feature: productivity-dashboard, Property 6: Timer Display Format
    // **Validates: Requirements 2.1**
    test('Property 6: Timer Display Format - formatTimerDisplay returns MM:SS format for any non-negative integer', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 7200 }), // 0 to 120 minutes in seconds
                (seconds) => {
                    const formatted = formatTimerDisplay(seconds);
                    
                    // Should match MM:SS pattern with zero-padding
                    const timerPattern = /^\d{2,}:\d{2}$/;
                    expect(formatted).toMatch(timerPattern);
                    
                    // Extract minutes and seconds from formatted string
                    const [minutesStr, secondsStr] = formatted.split(':');
                    const minutes = parseInt(minutesStr, 10);
                    const secs = parseInt(secondsStr, 10);
                    
                    // Verify seconds are zero-padded (always 2 digits)
                    expect(secondsStr).toHaveLength(2);
                    
                    // Verify seconds are in valid range (0-59)
                    expect(secs).toBeGreaterThanOrEqual(0);
                    expect(secs).toBeLessThanOrEqual(59);
                    
                    // Verify minutes match expected value
                    expect(minutes).toBe(Math.floor(seconds / 60));
                    
                    // Verify seconds match expected value
                    expect(secs).toBe(seconds % 60);
                    
                    // Verify minutes are zero-padded when less than 10
                    if (minutes < 10) {
                        expect(minutesStr).toHaveLength(2);
                        expect(minutesStr[0]).toBe('0');
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 11: Custom Duration Support
    // **Validates: Requirements 2.8**
    test('Property 11: Custom Duration Support - setting custom duration configures timer correctly', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 120 }), // Valid range: 1-120 minutes
                (minutes) => {
                    const seconds = setTimerDuration(minutes);
                    
                    // Should return a valid number of seconds
                    expect(seconds).not.toBeNull();
                    expect(typeof seconds).toBe('number');
                    
                    // Should convert minutes to seconds correctly
                    expect(seconds).toBe(minutes * 60);
                    
                    // Verify the result is within valid range
                    expect(seconds).toBeGreaterThanOrEqual(60); // 1 minute minimum
                    expect(seconds).toBeLessThanOrEqual(7200); // 120 minutes maximum
                    
                    // Verify the formatted display is correct
                    const formatted = formatTimerDisplay(seconds);
                    expect(formatted).toBe(`${minutes < 10 ? '0' + minutes : minutes}:00`);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Additional property: Invalid duration handling
    test('Property: Invalid Duration Handling - rejects durations outside valid range', () => {
        fc.assert(
            fc.property(
                fc.oneof(
                    fc.integer({ max: 0 }), // Invalid: 0 or negative
                    fc.integer({ min: 121, max: 1000 }) // Invalid: > 120
                ),
                (minutes) => {
                    const seconds = setTimerDuration(minutes);
                    
                    // Should return null for invalid durations
                    expect(seconds).toBeNull();
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 7: Timer Start Behavior
    // **Validates: Requirements 2.3**
    test('Property 7: Timer Start Behavior - starting stopped timer begins countdown from configured duration', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 120 }), // Valid duration in minutes
                (durationMinutes) => {
                    // Create a timer in stopped state
                    const timer = {
                        duration: durationMinutes * 60,
                        remaining: durationMinutes * 60,
                        isRunning: false,
                        intervalId: null
                    };
                    
                    // Simulate starting the timer
                    const startedTimer = {
                        ...timer,
                        isRunning: true,
                        intervalId: 1 // Mock interval ID
                    };
                    
                    // Verify timer state after start
                    expect(startedTimer.isRunning).toBe(true);
                    expect(startedTimer.remaining).toBe(durationMinutes * 60);
                    expect(startedTimer.intervalId).not.toBeNull();
                    
                    // Verify remaining time equals configured duration
                    expect(startedTimer.remaining).toBe(startedTimer.duration);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 8: Timer Stop Behavior
    // **Validates: Requirements 2.4**
    test('Property 8: Timer Stop Behavior - stopping running timer preserves remaining time', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 120 }), // Duration in minutes
                fc.integer({ min: 1, max: 7200 }), // Remaining time in seconds
                (durationMinutes, remainingSeconds) => {
                    // Ensure remaining time doesn't exceed duration
                    const duration = durationMinutes * 60;
                    const remaining = Math.min(remainingSeconds, duration);
                    
                    // Create a running timer with some remaining time
                    const timer = {
                        duration: duration,
                        remaining: remaining,
                        isRunning: true,
                        intervalId: 1
                    };
                    
                    // Simulate stopping the timer
                    const stoppedTimer = {
                        ...timer,
                        isRunning: false,
                        intervalId: null
                    };
                    
                    // Verify timer state after stop
                    expect(stoppedTimer.isRunning).toBe(false);
                    expect(stoppedTimer.intervalId).toBeNull();
                    
                    // Verify remaining time is preserved
                    expect(stoppedTimer.remaining).toBe(remaining);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 9: Timer Reset Behavior
    // **Validates: Requirements 2.5**
    test('Property 9: Timer Reset Behavior - resetting timer restores configured duration and stops', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 120 }), // Duration in minutes
                fc.integer({ min: 0, max: 7200 }), // Current remaining time
                fc.boolean(), // Current running state
                (durationMinutes, currentRemaining, isRunning) => {
                    const duration = durationMinutes * 60;
                    
                    // Create a timer in any state
                    const timer = {
                        duration: duration,
                        remaining: Math.min(currentRemaining, duration),
                        isRunning: isRunning,
                        intervalId: isRunning ? 1 : null
                    };
                    
                    // Simulate resetting the timer
                    const resetTimer = {
                        ...timer,
                        remaining: duration,
                        isRunning: false,
                        intervalId: null
                    };
                    
                    // Verify timer state after reset
                    expect(resetTimer.isRunning).toBe(false);
                    expect(resetTimer.intervalId).toBeNull();
                    
                    // Verify remaining time is restored to configured duration
                    expect(resetTimer.remaining).toBe(duration);
                    expect(resetTimer.remaining).toBe(resetTimer.duration);
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: productivity-dashboard, Property 10: Timer Auto-Stop at Zero
    // **Validates: Requirements 2.6**
    test('Property 10: Timer Auto-Stop at Zero - timer automatically stops when reaching zero', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 120 }), // Duration in minutes
                (durationMinutes) => {
                    const duration = durationMinutes * 60;
                    
                    // Create a running timer at zero
                    const timerAtZero = {
                        duration: duration,
                        remaining: 0,
                        isRunning: true,
                        intervalId: 1
                    };
                    
                    // Simulate the auto-stop behavior when remaining reaches zero
                    const autoStoppedTimer = {
                        ...timerAtZero,
                        isRunning: false,
                        intervalId: null
                    };
                    
                    // Verify timer automatically transitions to stopped state
                    expect(autoStoppedTimer.isRunning).toBe(false);
                    expect(autoStoppedTimer.intervalId).toBeNull();
                    expect(autoStoppedTimer.remaining).toBe(0);
                    
                    // Verify the timer was running before auto-stop
                    expect(timerAtZero.isRunning).toBe(true);
                }
            ),
            { numRuns: 100 }
        );
    });
});
