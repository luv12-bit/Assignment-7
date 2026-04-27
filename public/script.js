const API_URL = 'http://localhost:5000/api/tasks';

// DOM Elements
const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDesc = document.getElementById('task-desc');
const tasksContainer = document.getElementById('tasks-container');
const totalCount = document.getElementById('total-count');
const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');

// Fetch and render tasks
async function fetchTasks() {
    try {
        const res = await fetch(API_URL);
        const tasks = await res.json();
        renderTasks(tasks);
        updateStats(tasks);
    } catch (err) {
        tasksContainer.innerHTML = '<div class="loader">Error loading tasks. Is the server running?</div>';
    }
}

// Render tasks to the UI
function renderTasks(tasks) {
    if (tasks.length === 0) {
        tasksContainer.innerHTML = '<div class="loader">No tasks found. Start by adding one!</div>';
        return;
    }

    tasksContainer.innerHTML = '';
    tasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = `task-card ${task.isCompleted ? 'completed' : ''}`;
        
        taskCard.innerHTML = `
            <div class="task-content">
                <h3>${task.title}</h3>
                <p>${task.description || 'No description'}</p>
            </div>
            <div class="task-actions">
                <div class="check-btn ${task.isCompleted ? 'active' : ''}" onclick="toggleTask('${task.id}', ${task.isCompleted})">
                    ${task.isCompleted ? '✓' : ''}
                </div>
                <button class="delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
            </div>
        `;
        tasksContainer.appendChild(taskCard);
    });
}

// Update stats
function updateStats(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(t => t.isCompleted).length;
    const pending = total - completed;

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;
}

// Add a new task
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const newTask = {
        title: taskTitle.value,
        description: taskDesc.value
    };

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
        });

        if (res.ok) {
            taskTitle.value = '';
            taskDesc.value = '';
            fetchTasks();
        }
    } catch (err) {
        console.error('Error adding task:', err);
    }
});

// Toggle completion status
async function toggleTask(id, currentStatus) {
    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isCompleted: !currentStatus })
        });

        if (res.ok) {
            fetchTasks();
        }
    } catch (err) {
        console.error('Error toggling task:', err);
    }
}

// Delete a task
async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (res.ok) {
            fetchTasks();
        }
    } catch (err) {
        console.error('Error deleting task:', err);
    }
}

// Initial fetch
fetchTasks();
