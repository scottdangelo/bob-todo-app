/*
 * ============================================================================
 * TODO APPLICATION - FRONTEND JAVASCRIPT
 * ============================================================================
 * 
 * This file contains all the JavaScript logic for our todo application.
 * It handles:
 * - Communication with the Flask backend API
 * - User interface updates (adding, editing, deleting todos)
 * - State management (keeping track of todos in memory)
 * - Event handling (responding to user clicks and form submissions)
 * 
 * LEARNING OBJECTIVES:
 * - Understand how to make HTTP requests to a REST API
 * - Learn about async/await for handling asynchronous operations
 * - See how to manipulate the DOM (Document Object Model)
 * - Understand error handling in JavaScript
 * - Learn about state management in vanilla JavaScript
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * API_BASE_URL: The base URL for our Flask backend API
 * 
 * WHY: We store this in a constant so we can easily change it if our
 * backend moves to a different server or port. This is called "configuration"
 * and it's a best practice to keep these values at the top of your file.
 * 
 * EXAMPLE: If backend moves to port 8080, we only change it here:
 * const API_BASE_URL = 'http://localhost:8080/api';
 */
const API_BASE_URL = 'http://localhost:5001/api';

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

/**
 * APPLICATION STATE
 * 
 * These variables store the current state of our application in memory.
 * Think of "state" as the application's memory - it remembers what todos
 * exist, what filter is active, and what todo is being edited.
 * 
 * WHY USE STATE: Instead of constantly asking the server "what todos exist?",
 * we keep a copy in memory. This makes the app faster and reduces server load.
 */

/**
 * todos: Array that holds all todo objects
 * Each todo object looks like: { id: 1, title: "...", description: "...", completed: false, created_at: "..." }
 */
let todos = [];

/**
 * currentFilter: Tracks which filter is active ('all', 'active', or 'completed')
 * This determines which todos we show to the user
 */
let currentFilter = 'all';

/**
 * editingTodoId: Stores the ID of the todo currently being edited
 * null means no todo is being edited
 */
let editingTodoId = null;

// ============================================================================
// DOM ELEMENT REFERENCES
// ============================================================================

/**
 * DOM ELEMENTS
 * 
 * We get references to HTML elements once at the start and store them in variables.
 * This is more efficient than searching for them every time we need them.
 * 
 * WHY: document.getElementById() searches the entire HTML document. By doing
 * this once and storing the result, we make our code faster.
 * 
 * EXAMPLE: Instead of writing document.getElementById('todoList') 50 times,
 * we write it once and use the variable 'todoList' everywhere else.
 */

// Form elements - for adding new todos
const todoForm = document.getElementById('todoForm');
const todoTitle = document.getElementById('todoTitle');
const todoDescription = document.getElementById('todoDescription');

// Display elements - for showing todos and messages
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');

// Statistics elements - for showing counts
const totalCount = document.getElementById('totalCount');
const activeCount = document.getElementById('activeCount');
const completedCount = document.getElementById('completedCount');

// Filter buttons - for filtering todos
const filterButtons = document.querySelectorAll('.filter-btn');

// Modal elements - for editing todos
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTitle = document.getElementById('editTitle');
const editDescription = document.getElementById('editDescription');

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * APPLICATION INITIALIZATION
 * 
 * This code runs when the page finishes loading. It's like the "main()" function
 * in other programming languages - it's where our program starts.
 * 
 * WHY DOMContentLoaded: We wait for the HTML to fully load before running our
 * JavaScript. If we don't wait, we might try to access elements that don't
 * exist yet, causing errors.
 * 
 * ANALOGY: It's like waiting for a house to be built before trying to paint it.
 */
document.addEventListener('DOMContentLoaded', () => {
    // Load todos from the server when the page loads
    loadTodos();
    
    // Set up all event listeners (button clicks, form submissions, etc.)
    setupEventListeners();
});

// ============================================================================
// EVENT LISTENERS SETUP
// ============================================================================

/**
 * setupEventListeners()
 * 
 * PURPOSE: Connects user actions (clicks, form submissions) to our functions
 * 
 * WHAT ARE EVENT LISTENERS: They "listen" for events (like clicks) and run
 * code when those events happen. It's like setting up a doorbell - when
 * someone presses it (the event), it rings (runs our function).
 * 
 * WHY SEPARATE FUNCTION: Keeping all event listeners in one place makes
 * the code organized and easy to understand.
 */
function setupEventListeners() {
    // When the "Add Todo" form is submitted, call handleAddTodo
    // 'submit' event fires when user clicks submit button or presses Enter
    todoForm.addEventListener('submit', handleAddTodo);
    
    // When the "Edit Todo" form is submitted, call handleEditSubmit
    editForm.addEventListener('submit', handleEditSubmit);
    
    // Set up filter buttons (All, Active, Completed)
    // We loop through each button and add a click listener
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Get the filter type from the button's data-filter attribute
            // Example: <button data-filter="active"> has filter type "active"
            currentFilter = btn.dataset.filter;
            
            // Update button styles to show which is active
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Re-render todos with the new filter
            renderTodos();
        });
    });

    // Close modal when clicking outside of it
    // This provides a good user experience - clicking the dark background closes the modal
    editModal.addEventListener('click', (e) => {
        // e.target is the element that was clicked
        // If it's the modal itself (not the content inside), close it
        if (e.target === editModal) {
            closeEditModal();
        }
    });
}

// ============================================================================
// API COMMUNICATION FUNCTIONS
// ============================================================================

/**
 * apiRequest(endpoint, options)
 * 
 * PURPOSE: A reusable function for making HTTP requests to our API
 * 
 * WHY ASYNC/AWAIT:
 * - Network requests take time (they're "asynchronous")
 * - We use 'async/await' to wait for the response without freezing the browser
 * - It's like ordering food: you place the order (make request), do other things
 *   (browser stays responsive), then get notified when food arrives (response comes back)
 * 
 * PARAMETERS:
 * @param {string} endpoint - The API endpoint (e.g., '/todos' or '/todos/1')
 * @param {object} options - Configuration for the request (method, body, etc.)
 * 
 * RETURNS: The JSON data from the server
 * 
 * ERROR HANDLING:
 * - try/catch blocks catch errors that might occur
 * - If something goes wrong, we show an error message to the user
 * - We also "throw" the error so calling functions know something failed
 */
async function apiRequest(endpoint, options = {}) {
    try {
        // STEP 1: Make the HTTP request
        // 'await' means "wait for this to complete before continuing"
        // fetch() is the browser's built-in function for making HTTP requests
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            // Set headers (metadata about our request)
            headers: {
                'Content-Type': 'application/json', // We're sending JSON data
                ...options.headers // Include any additional headers
            },
            ...options // Include all other options (method, body, etc.)
        });

        // STEP 2: Check if the request was successful
        // response.ok is false if status code is 400-599 (error codes)
        if (!response.ok) {
            // Try to get error message from server
            const error = await response.json();
            // Throw an error with the server's message or a default message
            throw new Error(error.error || 'Request failed');
        }

        // STEP 3: Parse and return the JSON response
        // await response.json() converts the response text into a JavaScript object
        return await response.json();
        
    } catch (error) {
        // STEP 4: Handle any errors
        // This catches network errors, JSON parsing errors, or our thrown errors
        showError(error.message);
        throw error; // Re-throw so calling function knows it failed
    }
}

/**
 * loadTodos()
 * 
 * PURPOSE: Fetches all todos from the server and displays them
 * 
 * FLOW:
 * 1. Show loading indicator
 * 2. Make GET request to /api/todos
 * 3. Store todos in our state
 * 4. Update the display
 * 5. Hide loading indicator
 * 
 * WHY ASYNC: Network requests are asynchronous - they take time
 * Using async/await makes the code read like synchronous code (top to bottom)
 * but still allows the browser to remain responsive
 */
async function loadTodos() {
    // Show loading spinner to user
    showLoading(true);
    hideError();
    
    try {
        // Make GET request to fetch all todos
        // This is equivalent to: curl http://localhost:5001/api/todos
        todos = await apiRequest('/todos');
        
        // Update the UI with the fetched todos
        renderTodos();
        updateStats();
        
    } catch (error) {
        // If something goes wrong, log it to console
        // The apiRequest function already showed an error message to the user
        console.error('Failed to load todos:', error);
        
    } finally {
        // 'finally' always runs, whether there was an error or not
        // This ensures we hide the loading indicator no matter what
        showLoading(false);
    }
}

/**
 * createTodo(title, description)
 * 
 * PURPOSE: Creates a new todo on the server
 * 
 * PARAMETERS:
 * @param {string} title - The todo title (required)
 * @param {string} description - The todo description (optional)
 * 
 * RETURNS: The newly created todo object from the server
 * 
 * WHY RETURN THE NEW TODO: The server assigns an ID and timestamp,
 * so we need to get that information back
 */
async function createTodo(title, description) {
    // Build the data object to send to server
    const data = { title };
    
    // Only include description if it's not empty
    // This keeps our API requests clean
    if (description) {
        data.description = description;
    }

    // Make POST request to create the todo
    // This is equivalent to:
    // curl -X POST http://localhost:5001/api/todos \
    //   -H "Content-Type: application/json" \
    //   -d '{"title":"Buy groceries"}'
    const newTodo = await apiRequest('/todos', {
        method: 'POST',
        body: JSON.stringify(data) // Convert JavaScript object to JSON string
    });

    // Add the new todo to the beginning of our array
    // unshift() adds to the start, so newest todos appear first
    todos.unshift(newTodo);
    
    // Update the display
    renderTodos();
    updateStats();
    
    return newTodo;
}

/**
 * updateTodo(id, updates)
 * 
 * PURPOSE: Updates an existing todo on the server
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo to update
 * @param {object} updates - Object containing fields to update
 *                          Example: { completed: true } or { title: "New title" }
 * 
 * WHY PARTIAL UPDATES: We only send the fields that changed, not the entire todo.
 * This is more efficient and follows REST API best practices.
 */
async function updateTodo(id, updates) {
    // Make PUT request to update the todo
    const updatedTodo = await apiRequest(`/todos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
    });

    // Find the todo in our local array and update it
    // findIndex() returns the position of the todo in the array
    const index = todos.findIndex(t => t.id === id);
    
    if (index !== -1) {
        // Replace the old todo with the updated one
        todos[index] = updatedTodo;
        
        // Update the display
        renderTodos();
        updateStats();
    }
    
    return updatedTodo;
}

/**
 * deleteTodo(id)
 * 
 * PURPOSE: Deletes a todo from the server
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo to delete
 * 
 * WHY ASYNC: Even though we don't need the response data,
 * we still need to wait for the server to confirm the deletion
 */
async function deleteTodo(id) {
    // Make DELETE request
    await apiRequest(`/todos/${id}`, {
        method: 'DELETE'
    });

    // Remove the todo from our local array
    // filter() creates a new array with all todos except the deleted one
    todos = todos.filter(t => t.id !== id);
    
    // Update the display
    renderTodos();
    updateStats();
}

// ============================================================================
// EVENT HANDLER FUNCTIONS
// ============================================================================

/**
 * handleAddTodo(e)
 * 
 * PURPOSE: Handles the "Add Todo" form submission
 * 
 * PARAMETERS:
 * @param {Event} e - The form submission event
 * 
 * FLOW:
 * 1. Prevent default form submission (which would reload the page)
 * 2. Get and validate the input values
 * 3. Create the todo via API
 * 4. Clear the form
 * 5. Focus back on the input field
 */
async function handleAddTodo(e) {
    // Prevent the form from submitting the traditional way
    // (which would reload the page)
    e.preventDefault();
    
    // Get the values from the input fields and remove extra whitespace
    const title = todoTitle.value.trim();
    const description = todoDescription.value.trim();

    // Validate: title is required
    if (!title) {
        showError('Please enter a todo title');
        return; // Exit the function early
    }

    try {
        // Create the todo on the server
        await createTodo(title, description);
        
        // Clear the form inputs
        todoForm.reset();
        
        // Put focus back on the title input for easy adding of next todo
        todoTitle.focus();
        
    } catch (error) {
        // If creation fails, log the error
        // User already sees error message from apiRequest()
        console.error('Failed to create todo:', error);
    }
}

/**
 * handleToggleComplete(id, completed)
 * 
 * PURPOSE: Toggles a todo's completion status
 * 
 * PARAMETERS:
 * @param {number} id - The todo's ID
 * @param {boolean} completed - Current completion status
 * 
 * WHY PASS CURRENT STATUS: We need to know the current state
 * to toggle it to the opposite state
 */
async function handleToggleComplete(id, completed) {
    try {
        // Update the todo with the opposite completion status
        // !completed means "not completed" (flips true to false, false to true)
        await updateTodo(id, { completed: !completed });
        
    } catch (error) {
        console.error('Failed to toggle todo:', error);
    }
}

/**
 * handleDelete(id)
 * 
 * PURPOSE: Deletes a todo after user confirmation
 * 
 * PARAMETERS:
 * @param {number} id - The todo's ID
 * 
 * WHY CONFIRM: Deletion is permanent, so we ask the user to confirm
 * This prevents accidental deletions
 */
async function handleDelete(id) {
    // Show confirmation dialog
    // confirm() returns true if user clicks OK, false if they click Cancel
    if (!confirm('Are you sure you want to delete this todo?')) {
        return; // User cancelled, so exit the function
    }

    try {
        // Delete the todo
        await deleteTodo(id);
        
    } catch (error) {
        console.error('Failed to delete todo:', error);
    }
}

/**
 * handleEdit(todo)
 * 
 * PURPOSE: Opens the edit modal with the todo's current data
 * 
 * PARAMETERS:
 * @param {object} todo - The complete todo object to edit
 * 
 * WHY PASS WHOLE OBJECT: We need all the todo's data to populate the form
 */
function handleEdit(todo) {
    // Store which todo we're editing
    editingTodoId = todo.id;
    
    // Populate the edit form with current values
    editTitle.value = todo.title;
    editDescription.value = todo.description || ''; // Use empty string if no description
    
    // Show the modal
    openEditModal();
}

/**
 * handleEditSubmit(e)
 * 
 * PURPOSE: Handles the edit form submission
 * 
 * PARAMETERS:
 * @param {Event} e - The form submission event
 * 
 * FLOW:
 * 1. Prevent default form submission
 * 2. Get and validate new values
 * 3. Update the todo via API
 * 4. Close the modal
 */
async function handleEditSubmit(e) {
    e.preventDefault();

    // Get the new values from the form
    const title = editTitle.value.trim();
    const description = editDescription.value.trim();

    // Validate: title is required
    if (!title) {
        showError('Please enter a todo title');
        return;
    }

    try {
        // Update the todo with new values
        await updateTodo(editingTodoId, {
            title,
            description: description || null // Use null if description is empty
        });
        
        // Close the modal
        closeEditModal();
        
    } catch (error) {
        console.error('Failed to update todo:', error);
    }
}

// ============================================================================
// RENDERING FUNCTIONS
// ============================================================================

/**
 * renderTodos()
 * 
 * PURPOSE: Updates the DOM to display the current todos
 * 
 * HOW IT WORKS:
 * 1. Filter todos based on current filter (all/active/completed)
 * 2. If no todos, show empty state
 * 3. Otherwise, generate HTML for each todo and insert into DOM
 * 
 * WHY REGENERATE HTML: This is a simple approach where we rebuild
 * the entire list each time. More complex apps might update only
 * what changed, but for our app this is fast enough.
 */
function renderTodos() {
    // Get filtered todos based on current filter
    const filteredTodos = getFilteredTodos();

    // If no todos to show, display empty state message
    if (filteredTodos.length === 0) {
        todoList.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    // Show the todo list, hide empty state
    todoList.style.display = 'block';
    emptyState.style.display = 'none';

    // Generate HTML for all todos and insert into the list
    // map() transforms each todo into HTML string
    // join('') combines all HTML strings into one
    todoList.innerHTML = filteredTodos.map(todo => createTodoElement(todo)).join('');
}

/**
 * createTodoElement(todo)
 * 
 * PURPOSE: Generates HTML for a single todo item
 * 
 * PARAMETERS:
 * @param {object} todo - The todo object to render
 * 
 * RETURNS: HTML string for the todo
 * 
 * WHY TEMPLATE LITERALS: The backticks (`) allow us to write multi-line
 * strings with embedded variables using ${variable} syntax. This makes
 * HTML generation much cleaner than string concatenation.
 * 
 * SECURITY NOTE: We use escapeHtml() to prevent XSS attacks
 */
function createTodoElement(todo) {
    // Format the creation date in a readable way
    const date = new Date(todo.created_at);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',  // "Jan", "Feb", etc.
        day: 'numeric',  // 1, 2, 3, etc.
        year: 'numeric'  // 2024, 2025, etc.
    });

    // Return HTML string for this todo
    // Template literal (backticks) allows multi-line strings and ${} for variables
    return `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                 onclick="handleToggleComplete(${todo.id}, ${todo.completed})">
            </div>
            <div class="todo-content">
                <div class="todo-title">${escapeHtml(todo.title)}</div>
                ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
                <div class="todo-meta">Created ${formattedDate}</div>
            </div>
            <div class="todo-actions">
                <button class="action-btn edit-btn" onclick='handleEdit(${JSON.stringify(todo)})' title="Edit">
                    ✏️
                </button>
                <button class="action-btn delete-btn" onclick="handleDelete(${todo.id})" title="Delete">
                    🗑️
                </button>
            </div>
        </li>
    `;
}

/**
 * getFilteredTodos()
 * 
 * PURPOSE: Returns todos based on the current filter
 * 
 * RETURNS: Array of todos matching the current filter
 * 
 * HOW IT WORKS:
 * - 'active': Returns todos where completed is false
 * - 'completed': Returns todos where completed is true
 * - 'all': Returns all todos
 * 
 * WHY FILTER: Users want to focus on different subsets of todos
 * (e.g., only see what's left to do, or only see what's done)
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            // filter() creates new array with only items that pass the test
            // t => !t.completed means "todo where completed is false"
            return todos.filter(t => !t.completed);
            
        case 'completed':
            // Only todos where completed is true
            return todos.filter(t => t.completed);
            
        default:
            // Return all todos
            return todos;
    }
}

/**
 * updateStats()
 * 
 * PURPOSE: Updates the statistics display (total, active, completed counts)
 * 
 * HOW IT WORKS:
 * 1. Count total todos
 * 2. Count completed todos
 * 3. Calculate active todos (total - completed)
 * 4. Update the DOM with these numbers
 * 
 * WHY CALCULATE: We derive these numbers from our todos array
 * rather than storing them separately. This ensures they're always accurate.
 */
function updateStats() {
    // Total is just the length of the array
    const total = todos.length;
    
    // Count completed todos using filter
    // filter() returns array of completed todos, .length gives us the count
    const completed = todos.filter(t => t.completed).length;
    
    // Active todos = total - completed
    const active = total - completed;

    // Update the DOM elements with these numbers
    // textContent sets the text inside an element
    totalCount.textContent = total;
    activeCount.textContent = active;
    completedCount.textContent = completed;
}

// ============================================================================
// MODAL FUNCTIONS
// ============================================================================

/**
 * openEditModal()
 * 
 * PURPOSE: Shows the edit modal
 * 
 * HOW IT WORKS:
 * 1. Add 'active' class to modal (CSS makes it visible)
 * 2. Focus on the title input for immediate editing
 * 
 * WHY FOCUS: Good UX - user can start typing immediately
 */
function openEditModal() {
    editModal.classList.add('active');
    editTitle.focus();
}

/**
 * closeEditModal()
 * 
 * PURPOSE: Hides the edit modal and cleans up
 * 
 * HOW IT WORKS:
 * 1. Remove 'active' class (CSS hides it)
 * 2. Reset the form (clear inputs)
 * 3. Clear the editingTodoId
 * 
 * WHY RESET: Ensures modal is clean for next use
 */
function closeEditModal() {
    editModal.classList.remove('active');
    editForm.reset();
    editingTodoId = null;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * showLoading(show)
 * 
 * PURPOSE: Shows or hides the loading indicator
 * 
 * PARAMETERS:
 * @param {boolean} show - true to show, false to hide
 * 
 * WHY: Provides visual feedback that something is happening
 * Users know to wait rather than thinking the app is broken
 */
function showLoading(show) {
    loadingIndicator.style.display = show ? 'block' : 'none';
}

/**
 * showError(message)
 * 
 * PURPOSE: Displays an error message to the user
 * 
 * PARAMETERS:
 * @param {string} message - The error message to display
 * 
 * HOW IT WORKS:
 * 1. Set the error message text
 * 2. Show the error element
 * 3. Auto-hide after 5 seconds
 * 
 * WHY AUTO-HIDE: Errors shouldn't clutter the UI forever
 * 5 seconds is enough time to read the message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    
    // setTimeout() runs code after a delay (in milliseconds)
    // 5000ms = 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
}

/**
 * hideError()
 * 
 * PURPOSE: Hides the error message
 */
function hideError() {
    errorMessage.style.display = 'none';
}

/**
 * escapeHtml(text)
 * 
 * PURPOSE: Prevents XSS (Cross-Site Scripting) attacks
 * 
 * PARAMETERS:
 * @param {string} text - User-provided text that might contain HTML
 * 
 * RETURNS: Safe HTML string
 * 
 * HOW IT WORKS:
 * 1. Create a temporary div element
 * 2. Set its textContent (browser automatically escapes HTML)
 * 3. Return the escaped HTML
 * 
 * WHY IMPORTANT: If a user enters "<script>alert('hack')</script>" as a todo title,
 * without escaping it would run as JavaScript. This function makes it display
 * as plain text instead.
 * 
 * EXAMPLE:
 * Input:  "<script>alert('XSS')</script>"
 * Output: "<script>alert('XSS')</script>"
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================================================
// KEYBOARD SHORTCUTS
// ============================================================================

/**
 * KEYBOARD EVENT LISTENER
 * 
 * PURPOSE: Provides keyboard shortcuts for better UX
 * 
 * HOW IT WORKS:
 * - Listen for keydown events on the entire document
 * - Check which key was pressed
 * - Perform appropriate action
 * 
 * CURRENT SHORTCUTS:
 * - ESC: Close edit modal
 * 
 * WHY: Power users appreciate keyboard shortcuts
 * It makes the app feel more professional and efficient
 */
document.addEventListener('keydown', (e) => {
    // Check if Escape key was pressed AND modal is open
    if (e.key === 'Escape' && editModal.classList.contains('active')) {
        closeEditModal();
    }
});

// ============================================================================
// AUTO-REFRESH
// ============================================================================

/**
 * AUTO-REFRESH INTERVAL
 * 
 * PURPOSE: Automatically reload todos every 30 seconds
 * 
 * WHY: If multiple users are using the app, or if you have it open
 * in multiple tabs, this keeps everything in sync
 * 
 * HOW IT WORKS:
 * - setInterval() runs code repeatedly at a specified interval
 * - 30000ms = 30 seconds
 * - We check if modal is open to avoid disrupting editing
 * 
 * CONSIDERATION: In a production app, you might use WebSockets
 * for real-time updates instead of polling
 */
setInterval(() => {
    // Only refresh if user isn't editing a todo
    // We don't want to reload while they're typing!
    if (!editModal.classList.contains('active')) {
        loadTodos();
    }
}, 30000); // 30000 milliseconds = 30 seconds

/*
 * ============================================================================
 * END OF FILE
 * ============================================================================
 * 
 * SUMMARY OF KEY CONCEPTS:
 * 
 * 1. ASYNC/AWAIT: Makes asynchronous code look synchronous
 *    - async function can use await
 *    - await pauses execution until promise resolves
 *    - Makes code easier to read and reason about
 * 
 * 2. STATE MANAGEMENT: Keeping data in memory
 *    - todos array holds all todos
 *    - Update state, then update UI
 *    - Single source of truth
 * 
 * 3. ERROR HANDLING: try/catch blocks
 *    - try: code that might fail
 *    - catch: what to do if it fails
 *    - finally: always runs (cleanup)
 * 
 * 4. DOM MANIPULATION: Updating the HTML
 *    - Get elements with getElementById
 *    - Update with textContent, innerHTML, classList
 *    - Event listeners for interactivity
 * 
 * 5. API COMMUNICATION: Talking to the server
 *    - fetch() for HTTP requests
 *    - JSON for data format
 *    - REST API patterns (GET, POST, PUT, DELETE)
 * 
 * NEXT STEPS FOR LEARNING:
 * - Try adding new features (search, sorting, etc.)
 * - Experiment with the code - break it and fix it!
 * - Read about Promises and async/await in depth
 * - Learn about modern frameworks (React, Vue, etc.)
 * - Study security (XSS, CSRF, etc.)
 */

// Made with Bob
