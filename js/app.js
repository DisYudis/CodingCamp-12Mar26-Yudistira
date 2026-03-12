// ============================================
// Productivity Dashboard - Main Application
// ============================================

// ============================================
// Storage Manager Module
// ============================================
// Centralized interface for all Local Storage operations
// Handles JSON serialization/deserialization and error handling

/**
 * Storage Manager - Provides a consistent interface for Local Storage operations
 * All data is automatically serialized to JSON when stored and parsed when retrieved
 */
const StorageManager = {
    /**
     * Retrieves and parses data from Local Storage
     * @param {string} key - Storage key to retrieve
     * @param {*} defaultValue - Value to return if key doesn't exist or parsing fails
     * @returns {*} Parsed data from storage or defaultValue
     */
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

    /**
     * Stringifies and stores data in Local Storage
     * @param {string} key - Storage key to set
     * @param {*} value - Value to store (will be JSON stringified)
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Failed to set ${key} in storage:`, error);
        }
    },

    /**
     * Removes a specific key from Local Storage
     * @param {string} key - Storage key to remove
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error(`Failed to remove ${key} from storage:`, error);
        }
    },

    /**
     * Clears all data from Local Storage
     */
    clear() {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('Failed to clear storage:', error);
        }
    },

    /**
     * Checks if Local Storage is available and functional
     * @returns {boolean} True if Local Storage is available, false otherwise
     */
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
// State Variables
// ============================================
// Central application state object
// All component state is stored here and synchronized with Local Storage

let state = {
    userName: null,              // User's display name (string or null)
    timerDuration: 25,           // Timer duration in minutes (1-120)
    timerRemaining: 25 * 60,     // Remaining time in seconds
    timerRunning: false,         // Timer running state (boolean)
    timerIntervalId: null,       // setInterval reference for timer countdown
    tasks: [],                   // Array of task objects
    links: [],                   // Array of link objects
    theme: 'light'               // Current theme ('light' or 'dark')
};

// ============================================
// DOM Elements
// ============================================
// Cached references to all DOM elements used by the application
// Organized by component for easy reference

const elements = {
    // Greeting Display Component
    greetingMessage: document.getElementById('greeting-message'),
    currentTime: document.getElementById('current-time'),
    currentDate: document.getElementById('current-date'),
    userNameDisplay: document.getElementById('user-name-display'),
    userNameInput: document.getElementById('user-name-input'),
    setNameButton: document.getElementById('set-name-button'),

    // Focus Timer Component
    timerDisplay: document.getElementById('timer-display'),
    timerStart: document.getElementById('timer-start'),
    timerStop: document.getElementById('timer-stop'),
    timerReset: document.getElementById('timer-reset'),
    timerDurationSelect: document.getElementById('timer-duration-select'),
    timerCustomInput: document.getElementById('timer-custom-input'),

    // Task List Component
    taskInput: document.getElementById('task-input'),
    addTaskButton: document.getElementById('add-task-button'),
    taskList: document.getElementById('task-list'),

    // Quick Links Component
    linkTitleInput: document.getElementById('link-title-input'),
    linkUrlInput: document.getElementById('link-url-input'),
    addLinkButton: document.getElementById('add-link-button'),
    quickLinksList: document.getElementById('quick-links-list'),

    // Theme Manager Component
    themeToggle: document.getElementById('theme-toggle')
};

// ============================================
// Greeting Display Functions
// ============================================

/**
 * Returns appropriate greeting message based on hour of day
 * @param {number} hour - Hour in 24-hour format (0-23)
 * @returns {string} Greeting message
 */
function getGreetingMessage(hour) {
    if (hour >= 5 && hour <= 11) {
        return 'Good Morning';
    } else if (hour >= 12 && hour <= 16) {
        return 'Good Afternoon';
    } else {
        return 'Good Evening';
    }
}

/**
 * Formats time in 12-hour format with AM/PM
 * @param {Date} date - Date object to format
 * @returns {string} Formatted time string (e.g., "3:45 PM")
 */
function formatTime(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    // Convert 24-hour to 12-hour format
    hours = hours % 12;
    hours = hours ? hours : 12; // Convert 0 to 12 for midnight
    
    // Zero-pad minutes for consistent display
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    
    return `${hours}:${minutesStr} ${ampm}`;
}

/**
 * Formats date with day of week, month, and day
 * @param {Date} date - Date object to format
 * @returns {string} Formatted date string (e.g., "Monday, January 15")
 */
function formatDate(date) {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayOfWeek = daysOfWeek[date.getDay()];
    const month = months[date.getMonth()];
    const day = date.getDate();
    
    return `${dayOfWeek}, ${month} ${day}`;
}

/**
 * Updates the greeting message with user name if available
 */
function updateGreeting() {
    const now = new Date();
    const hour = now.getHours();
    const greeting = getGreetingMessage(hour);
    
    if (state.userName) {
        elements.greetingMessage.textContent = `${greeting}, ${state.userName}!`;
    } else {
        elements.greetingMessage.textContent = `${greeting}!`;
    }
}

/**
 * Updates the time and date displays
 */
function updateTime() {
    const now = new Date();
    elements.currentTime.textContent = formatTime(now);
    elements.currentDate.textContent = formatDate(now);
}

/**
 * Sets the user name and updates the display
 */
function setUserName() {
    const nameInput = elements.userNameInput.value.trim();
    
    if (nameInput.length > 0 && nameInput.length <= 50) {
        state.userName = nameInput;
        StorageManager.set('dashboard_userName', nameInput);
        updateGreeting();
        updateNameDisplay();
        elements.userNameInput.value = '';
    }
}

/**
 * Updates the user name display and input visibility
 */
function updateNameDisplay() {
    if (state.userName) {
        elements.userNameDisplay.textContent = `Welcome back, ${state.userName}!`;
        elements.userNameInput.style.display = 'none';
        elements.setNameButton.textContent = 'Change Name';
    } else {
        elements.userNameDisplay.textContent = '';
        elements.userNameInput.style.display = 'inline-block';
        elements.setNameButton.textContent = 'Set Name';
    }
}

// ============================================
// Focus Timer Functions
// ============================================

/**
 * Formats seconds into MM:SS format with zero-padding
 * @param {number} seconds - Total seconds to format
 * @returns {string} Formatted time string (e.g., "25:00", "03:45")
 */
function formatTimerDisplay(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    const secsStr = secs < 10 ? '0' + secs : secs;
    
    return `${minutesStr}:${secsStr}`;
}

/**
 * Updates the timer display with current remaining time
 */
function updateTimerDisplay() {
    elements.timerDisplay.textContent = formatTimerDisplay(state.timerRemaining);
}

/**
 * Starts the timer countdown
 * Sets up a 1-second interval that decrements remaining time
 * Automatically stops when reaching zero
 */
function startTimer() {
    if (state.timerRunning) return;
    
    state.timerRunning = true;
    
    // Create interval that updates every second
    state.timerIntervalId = setInterval(() => {
        if (state.timerRemaining > 0) {
            state.timerRemaining--;
            updateTimerDisplay();
        } else {
            // Auto-stop when reaching zero
            stopTimer();
        }
    }, 1000);
    
    // Update button states to reflect running timer
    updateTimerButtonStates();
}

/**
 * Stops/pauses the timer countdown
 */
function stopTimer() {
    if (!state.timerRunning) return;
    
    state.timerRunning = false;
    
    if (state.timerIntervalId !== null) {
        clearInterval(state.timerIntervalId);
        state.timerIntervalId = null;
    }
    
    // Update button states
    updateTimerButtonStates();
}

/**
 * Resets the timer to configured duration
 */
function resetTimer() {
    stopTimer();
    state.timerRemaining = state.timerDuration * 60;
    updateTimerDisplay();
}

/**
 * Sets the timer duration in minutes
 * @param {number} minutes - Duration in minutes (1-120)
 */
function setTimerDuration(minutes) {
    // Validate duration range
    if (minutes < 1 || minutes > 120) {
        console.error('Timer duration must be between 1 and 120 minutes');
        return;
    }
    
    state.timerDuration = minutes;
    state.timerRemaining = minutes * 60;
    
    // Save to Local Storage
    StorageManager.set('dashboard_timerDuration', minutes);
    
    // Update display
    updateTimerDisplay();
}

/**
 * Updates timer button states based on running status
 */
function updateTimerButtonStates() {
    if (state.timerRunning) {
        elements.timerStart.disabled = true;
        elements.timerStop.disabled = false;
    } else {
        elements.timerStart.disabled = false;
        elements.timerStop.disabled = true;
    }
}

// ============================================
// Task List Functions
// ============================================

/**
 * Generates a unique task ID using timestamp
 * @returns {string} Unique task ID
 */
function generateTaskId() {
    return Date.now().toString();
}

/**
 * Validates task text
 * @param {string} text - Task text to validate
 * @returns {string|null} Trimmed text if valid, null if invalid
 */
function validateTaskText(text) {
    const trimmed = text.trim();
    
    if (trimmed.length === 0) {
        return null;
    }
    
    if (trimmed.length > 500) {
        return null;
    }
    
    return trimmed;
}

/**
 * Adds a new task to the task list
 * @param {string} text - Task description
 * @returns {boolean} True if task was added successfully
 */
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
    
    // Persist to Local Storage
    StorageManager.set('dashboard_tasks', state.tasks);
    
    // Re-render task list
    renderTasks();
    
    return true;
}

/**
 * Toggles the completion status of a task
 * @param {string} id - Task ID
 */
function toggleTaskComplete(id) {
    const task = state.tasks.find(t => t.id === id);
    
    if (!task) {
        console.error(`Task with id ${id} not found`);
        return;
    }
    
    task.completed = !task.completed;
    
    // Persist to Local Storage
    StorageManager.set('dashboard_tasks', state.tasks);
    
    // Re-render task list
    renderTasks();
}

/**
 * Edits the text of an existing task
 * @param {string} id - Task ID
 * @param {string} newText - New task text
 * @returns {boolean} True if task was edited successfully
 */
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
    
    // Persist to Local Storage
    StorageManager.set('dashboard_tasks', state.tasks);
    
    // Re-render task list
    renderTasks();
    
    return true;
}

/**
 * Deletes a task from the task list
 * @param {string} id - Task ID
 */
function deleteTask(id) {
    const index = state.tasks.findIndex(t => t.id === id);
    
    if (index === -1) {
        console.error(`Task with id ${id} not found`);
        return;
    }
    
    state.tasks.splice(index, 1);
    
    // Persist to Local Storage
    StorageManager.set('dashboard_tasks', state.tasks);
    
    // Re-render task list
    renderTasks();
}

/**
 * Renders the task list to the DOM
 */
function renderTasks() {
    // Clear existing tasks
    elements.taskList.innerHTML = '';
    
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
        checkbox.addEventListener('change', () => {
            toggleTaskComplete(task.id);
        });
        
        // Create task text span
        const taskText = document.createElement('span');
        taskText.className = 'task-text';
        taskText.textContent = task.text;
        
        // Create edit button
        const editButton = document.createElement('button');
        editButton.className = 'task-edit-button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => {
            const newText = prompt('Edit task:', task.text);
            if (newText !== null) {
                editTask(task.id, newText);
            }
        });
        
        // Create delete button
        const deleteButton = document.createElement('button');
        deleteButton.className = 'task-delete-button';
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this task?')) {
                deleteTask(task.id);
            }
        });
        
        // Append all elements to task item
        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskText);
        taskItem.appendChild(editButton);
        taskItem.appendChild(deleteButton);
        
        // Append task item to list
        elements.taskList.appendChild(taskItem);
    });
}

// ============================================
// Quick Links Functions
// ============================================

/**
 * Generates a unique link ID using timestamp
 * @returns {string} Unique link ID
 */
function generateLinkId() {
    return Date.now().toString();
}

/**
 * Validates link title
 * @param {string} title - Link title to validate
 * @returns {string|null} Trimmed title if valid, null if invalid
 */
function validateLinkTitle(title) {
    const trimmed = title.trim();
    
    if (trimmed.length === 0) {
        return null;
    }
    
    if (trimmed.length > 100) {
        return null;
    }
    
    return trimmed;
}

/**
 * Validates and normalizes URL
 * Auto-prepends https:// if no protocol is present
 * @param {string} url - URL to validate
 * @returns {string|null} Normalized URL with protocol if valid, null if invalid
 */
function validateUrl(url) {
    const trimmed = url.trim();
    
    if (trimmed.length === 0) {
        return null;
    }
    
    // Auto-prepend https:// if no protocol is present
    let normalizedUrl = trimmed;
    if (!trimmed.match(/^https?:\/\//i)) {
        normalizedUrl = 'https://' + trimmed;
    }
    
    // Use URL constructor for validation - throws if invalid
    try {
        new URL(normalizedUrl);
        return normalizedUrl;
    } catch (error) {
        return null;
    }
}

/**
 * Adds a new link to the quick links list
 * @param {string} title - Link title
 * @param {string} url - Link URL
 * @returns {boolean} True if link was added successfully
 */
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
    
    // Persist to Local Storage
    StorageManager.set('dashboard_links', state.links);
    
    // Re-render links list
    renderLinks();
    
    return true;
}

/**
 * Deletes a link from the quick links list
 * @param {string} id - Link ID
 */
function deleteLink(id) {
    const index = state.links.findIndex(l => l.id === id);
    
    if (index === -1) {
        console.error(`Link with id ${id} not found`);
        return;
    }
    
    state.links.splice(index, 1);
    
    // Persist to Local Storage
    StorageManager.set('dashboard_links', state.links);
    
    // Re-render links list
    renderLinks();
}

/**
 * Renders the quick links list to the DOM
 */
function renderLinks() {
    // Clear existing links
    elements.quickLinksList.innerHTML = '';
    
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
        deleteButton.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this link?')) {
                deleteLink(link.id);
            }
        });
        
        // Append elements to link item
        linkItem.appendChild(anchor);
        linkItem.appendChild(deleteButton);
        
        // Append link item to list
        elements.quickLinksList.appendChild(linkItem);
    });
}

// ============================================
// Theme Manager Functions
// ============================================

/**
 * Toggles between light and dark themes
 */
function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(state.theme);
    StorageManager.set('dashboard_theme', state.theme);
}

/**
 * Applies the specified theme to the document
 * @param {string} theme - Theme to apply ('light' or 'dark')
 */
function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        elements.themeToggle.querySelector('.theme-icon').textContent = '☀️';
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        elements.themeToggle.querySelector('.theme-icon').textContent = '🌙';
    }
}

// ============================================
// Event Listeners
// ============================================
// All event handlers are attached here during initialization
// Organized by component for maintainability

/**
 * Attach all event listeners
 * Called once during initialization to set up all user interactions
 */
function attachEventListeners() {
    // ========== Greeting Display Component ==========
    
    // Set Name Button - Handles both setting and changing name
    elements.setNameButton.addEventListener('click', () => {
        if (state.userName) {
            // If name is already set, allow changing it
            state.userName = null;
            StorageManager.remove('dashboard_userName');
            updateNameDisplay();
            elements.userNameInput.focus();
        } else {
            setUserName();
        }
    });
    
    // Enter key on name input - Submit name on Enter
    elements.userNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            setUserName();
        }
    });
    
    // ========== Focus Timer Component ==========
    
    // Start Button
    elements.timerStart.addEventListener('click', () => {
        startTimer();
    });
    
    // Stop Button
    elements.timerStop.addEventListener('click', () => {
        stopTimer();
    });
    
    // Reset Button
    elements.timerReset.addEventListener('click', () => {
        resetTimer();
    });
    
    // Duration Select - Handle preset and custom duration selection
    elements.timerDurationSelect.addEventListener('change', (e) => {
        const value = e.target.value;
        
        if (value === 'custom') {
            // Show custom input for user-defined duration
            elements.timerCustomInput.style.display = 'inline-block';
            elements.timerCustomInput.focus();
        } else {
            // Hide custom input and set preset duration
            elements.timerCustomInput.style.display = 'none';
            const minutes = parseInt(value, 10);
            setTimerDuration(minutes);
        }
    });
    
    // Custom Duration Input - Validate and set custom duration
    elements.timerCustomInput.addEventListener('change', (e) => {
        const minutes = parseInt(e.target.value, 10);
        
        // Validate range (1-120 minutes)
        if (isNaN(minutes) || minutes < 1 || minutes > 120) {
            alert('Please enter a duration between 1 and 120 minutes');
            e.target.value = '';
            return;
        }
        
        setTimerDuration(minutes);
    });
    
    // Custom Duration Input - Enter key submits
    elements.timerCustomInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.target.blur(); // Trigger change event
        }
    });
    
    // ========== Task List Component ==========
    
    // Add Task Button
    elements.addTaskButton.addEventListener('click', () => {
        const text = elements.taskInput.value;
        
        if (addTask(text)) {
            // Clear input on success
            elements.taskInput.value = '';
        } else {
            alert('Please enter a task between 1 and 500 characters');
        }
    });
    
    // Enter key on task input - Submit task on Enter
    elements.taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            elements.addTaskButton.click();
        }
    });
    
    // ========== Quick Links Component ==========
    
    // Add Link Button
    elements.addLinkButton.addEventListener('click', () => {
        const title = elements.linkTitleInput.value;
        const url = elements.linkUrlInput.value;
        
        if (addLink(title, url)) {
            // Clear inputs on success
            elements.linkTitleInput.value = '';
            elements.linkUrlInput.value = '';
        } else {
            alert('Please enter a valid title (1-100 characters) and URL');
        }
    });
    
    // Enter key on URL input - Submit link on Enter
    elements.linkUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            elements.addLinkButton.click();
        }
    });
    
    // ========== Theme Manager Component ==========
    
    // Theme Toggle Button - Switch between light and dark themes
    elements.themeToggle.addEventListener('click', () => {
        toggleTheme();
    });
}



// ============================================
// Initialization
// ============================================
// Application startup sequence
// Loads data, initializes components, and starts periodic updates

/**
 * Loads all data from Local Storage with error handling
 * Validates all loaded data and falls back to defaults for corrupted values
 * @returns {Object} Loaded data with defaults for corrupted values
 */
function loadDataFromStorage() {
    const data = {
        userName: null,
        timerDuration: 25,
        tasks: [],
        links: [],
        theme: 'light'
    };
    
    try {
        // Load user name
        data.userName = StorageManager.get('dashboard_userName', null);
        
        // Load timer duration with validation
        const loadedDuration = StorageManager.get('dashboard_timerDuration', 25);
        if (typeof loadedDuration === 'number' && loadedDuration >= 1 && loadedDuration <= 120) {
            data.timerDuration = loadedDuration;
        } else {
            console.error('Corrupted timer duration data, using default: 25 minutes');
            data.timerDuration = 25;
        }
        
        // Load tasks with validation
        const loadedTasks = StorageManager.get('dashboard_tasks', []);
        if (Array.isArray(loadedTasks)) {
            // Validate each task
            data.tasks = loadedTasks.filter(task => {
                const isValid = task && 
                               typeof task.id === 'string' && 
                               typeof task.text === 'string' && 
                               typeof task.completed === 'boolean';
                
                if (!isValid) {
                    console.error('Corrupted task data found and skipped:', task);
                }
                
                return isValid;
            });
        } else {
            console.error('Corrupted tasks data, using empty array');
            data.tasks = [];
        }
        
        // Load links with validation
        const loadedLinks = StorageManager.get('dashboard_links', []);
        if (Array.isArray(loadedLinks)) {
            // Validate each link
            data.links = loadedLinks.filter(link => {
                const isValid = link && 
                               typeof link.id === 'string' && 
                               typeof link.title === 'string' && 
                               typeof link.url === 'string';
                
                if (!isValid) {
                    console.error('Corrupted link data found and skipped:', link);
                }
                
                return isValid;
            });
        } else {
            console.error('Corrupted links data, using empty array');
            data.links = [];
        }
        
        // Load theme with validation
        const loadedTheme = StorageManager.get('dashboard_theme', 'light');
        if (loadedTheme === 'light' || loadedTheme === 'dark') {
            data.theme = loadedTheme;
        } else {
            console.error('Corrupted theme data, using default: light');
            data.theme = 'light';
        }
        
    } catch (error) {
        console.error('Error loading data from Local Storage:', error);
        console.warn('Using default values for all data');
    }
    
    return data;
}

/**
 * Initializes all components in the correct order
 */
function initializeComponents() {
    // Initialize greeting display
    updateGreeting();
    updateTime();
    updateNameDisplay();
    
    // Initialize timer display
    updateTimerDisplay();
    updateTimerButtonStates();
    
    // Set the duration select to match loaded preference
    const durationSelect = elements.timerDurationSelect;
    const loadedDuration = state.timerDuration;
    
    // Check if loaded duration matches a preset option
    const presetOptions = [15, 25, 45];
    if (presetOptions.includes(loadedDuration)) {
        durationSelect.value = loadedDuration.toString();
    } else {
        // Custom duration
        durationSelect.value = 'custom';
        elements.timerCustomInput.style.display = 'inline-block';
        elements.timerCustomInput.value = loadedDuration;
    }
    
    // Initialize task list display
    renderTasks();
    
    // Initialize quick links display
    renderLinks();
    
    // Initialize theme
    applyTheme(state.theme);
}

/**
 * Starts periodic updates for time-based components
 */
function startPeriodicUpdates() {
    // Start time update interval (every 60 seconds)
    setInterval(() => {
        updateGreeting();
        updateTime();
    }, 60000);
}

/**
 * Initialize the application
 * Main entry point that coordinates the startup sequence
 */
function initializeApp() {
    console.log('Productivity Dashboard - Starting initialization...');
    
    try {
        // Step 1: Check Local Storage availability
        if (!StorageManager.isAvailable()) {
            console.warn('⚠️ Local Storage is not available. Data will not persist across sessions.');
            alert('Warning: Local Storage is unavailable. Your data will not be saved when you close this page.');
        }
        
        // Step 2: Load all data from Local Storage
        const loadedData = loadDataFromStorage();
        
        // Step 3: Update application state
        state.userName = loadedData.userName;
        state.timerDuration = loadedData.timerDuration;
        state.timerRemaining = loadedData.timerDuration * 60;
        state.tasks = loadedData.tasks;
        state.links = loadedData.links;
        state.theme = loadedData.theme;
        
        // Step 4: Initialize all components
        initializeComponents();
        
        // Step 5: Attach all event listeners
        attachEventListeners();
        
        // Step 6: Start periodic updates
        startPeriodicUpdates();
        
        console.log('✓ Productivity Dashboard initialized successfully');
        
    } catch (error) {
        console.error('❌ Critical error during initialization:', error);
        alert('An error occurred while initializing the dashboard. Please refresh the page.');
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);
