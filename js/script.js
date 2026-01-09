// DOM Elements
const todoForm = document.getElementById('todoForm');
const taskInput = document.getElementById('taskInput');
const dateInput = document.getElementById('dateInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const taskCount = document.getElementById('taskCount');
const clearAllBtn = document.getElementById('clearAllBtn');
const filterButtons = document.querySelectorAll('.filter-btn');

// Error elements
const taskError = document.getElementById('taskError');
const dateError = document.getElementById('dateError');

// State
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// Initialize
function init() {
    renderTodos();
    setupEventListeners();
    updateTaskCount();
}

// Event Listeners
function setupEventListeners() {
    todoForm.addEventListener('submit', handleAddTodo);
    clearAllBtn.addEventListener('click', handleClearAll);
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => handleFilterChange(button));
    });
    
    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    
    // Input validation
    taskInput.addEventListener('input', validateTask);
    dateInput.addEventListener('change', validateDate);
}

// Form Validation
function validateTask() {
    const value = taskInput.value.trim();
    
    if (value.length === 0) {
        taskError.textContent = 'Task description is required';
        return false;
    } else if (value.length < 3) {
        taskError.textContent = 'Task must be at least 3 characters';
        return false;
    } else if (value.length > 100) {
        taskError.textContent = 'Task cannot exceed 100 characters';
        return false;
    }
    
    taskError.textContent = '';
    return true;
}

function validateDate() {
    const value = dateInput.value;
    
    if (!value) {
        dateError.textContent = 'Due date is required';
        return false;
    }
    
    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        dateError.textContent = 'Due date cannot be in the past';
        return false;
    }
    
    dateError.textContent = '';
    return true;
}

function validateForm() {
    const isTaskValid = validateTask();
    const isDateValid = validateDate();
    return isTaskValid && isDateValid;
}

// Todo Functions
function handleAddTodo(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    const taskText = taskInput.value.trim();
    const dueDate = dateInput.value;
    
    const newTodo = {
        id: Date.now(),
        text: taskText,
        date: dueDate,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.push(newTodo);
    saveTodos();
    renderTodos();
    resetForm();
}

function handleDeleteTodo(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }
}

function handleClearAll() {
    if (todos.length === 0) {
        alert('No tasks to clear!');
        return;
    }
    
    if (confirm('Are you sure you want to delete all tasks?')) {
        todos = [];
        saveTodos();
        renderTodos();
    }
}

function handleFilterChange(button) {
    // Update active button
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    
    currentFilter = button.dataset.filter;
    renderTodos();
}

function resetForm() {
    taskInput.value = '';
    dateInput.value = '';
    taskError.textContent = '';
    dateError.textContent = '';
    taskInput.focus();
}

// Render Functions
function renderTodos() {
    const filteredTodos = filterTodos();
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>No tasks found</h3>
                <p>${getEmptyMessage()}</p>
            </div>
        `;
    } else {
        todoList.innerHTML = filteredTodos.map(todo => createTodoElement(todo)).join('');
    }
    
    updateTaskCount();
}

function filterTodos() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return todos.filter(todo => {
        const dueDate = new Date(todo.date);
        
        switch(currentFilter) {
            case 'today':
                return dueDate.getTime() === today.getTime();
            case 'upcoming':
                return dueDate > today;
            case 'overdue':
                return dueDate < today;
            default:
                return true;
        }
    });
}

function createTodoElement(todo) {
    const dueDate = new Date(todo.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let statusClass = '';
    if (dueDate.getTime() < today.getTime()) {
        statusClass = 'overdue';
    } else if (dueDate.getTime() === today.getTime()) {
        statusClass = 'today';
    }
    
    const formattedDate = dueDate.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    return `
        <div class="task-item ${statusClass}" data-id="${todo.id}">
            <div class="task-content">
                <div class="task-text">${escapeHtml(todo.text)}</div>
                <div class="task-date">
                    <i class="fas fa-calendar"></i>
                    Due: ${formattedDate}
                </div>
            </div>
            <div class="task-actions">
                <button class="delete-btn" onclick="handleDeleteTodo(${todo.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `;
}

function getEmptyMessage() {
    switch(currentFilter) {
        case 'today':
            return 'No tasks due today. Add some tasks with today\'s date!';
        case 'upcoming':
            return 'No upcoming tasks. All caught up!';
        case 'overdue':
            return 'No overdue tasks. Great job!';
        default:
            return 'Add your first task using the form above!';
    }
}

function updateTaskCount() {
    const filteredTodos = filterTodos();
    const total = filteredTodos.length;
    
    if (currentFilter === 'all') {
        taskCount.textContent = `${total} task${total !== 1 ? 's' : ''} total`;
    } else {
        taskCount.textContent = `${total} ${currentFilter} task${total !== 1 ? 's' : ''}`;
    }
    
    // Update clear all button visibility
    clearAllBtn.style.display = todos.length > 0 ? 'flex' : 'none';
}

// Utility Functions
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize app
document.addEventListener('DOMContentLoaded', init);

// Make functions available globally for onclick handlers
window.handleDeleteTodo = handleDeleteTodo;