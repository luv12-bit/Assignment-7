const express = require('express');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs-extra');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public'))); 

// Explicitly serve index.html for the root path
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Silence favicon.ico 404 error
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Ensure db.json exists
const initDB = async () => {
  if (!(await fs.pathExists(DB_FILE))) {
    await fs.writeJson(DB_FILE, []);
  }
};
initDB();

// Helper to read/write tasks
const getTasks = async () => await fs.readJson(DB_FILE);
const saveTasks = async (tasks) => await fs.writeJson(DB_FILE, tasks, { spaces: 2 });

// --- API Endpoints ---

// 1. Get all tasks (Read)
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await getTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Failed to load tasks" });
  }
});

// 2. Add a new task (Create)
app.post('/api/tasks', async (req, res) => {
  const { title, description } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  try {
    const tasks = await getTasks();
    const newTask = {
      id: uuidv4(),
      title,
      description: description || "",
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasks.push(newTask);
    await saveTasks(tasks);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: "Failed to save task" });
  }
});

// 3. Update a task (Update)
app.patch('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, isCompleted } = req.body;

  try {
    const tasks = await getTasks();
    const taskIndex = tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
      return res.status(404).json({ error: "Task not found" });
    }

    const updatedTask = {
      ...tasks[taskIndex],
      title: title !== undefined ? title : tasks[taskIndex].title,
      description: description !== undefined ? description : tasks[taskIndex].description,
      isCompleted: isCompleted !== undefined ? isCompleted : tasks[taskIndex].isCompleted,
      updatedAt: new Date().toISOString()
    };

    tasks[taskIndex] = updatedTask;
    await saveTasks(tasks);
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

// 4. Delete a task (Delete)
app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  try {
    let tasks = await getTasks();
    const originalLength = tasks.length;
    tasks = tasks.filter(t => t.id !== id);

    if (tasks.length === originalLength) {
      return res.status(404).json({ error: "Task not found" });
    }

    await saveTasks(tasks);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n Server running at http://localhost:${PORT}`);
  console.log('--- API Endpoints ---');
  console.log(`- GET    /api/tasks`);
  console.log(`- POST   /api/tasks`);
  console.log(`- PATCH  /api/tasks/:id`);
  console.log(`- DELETE /api/tasks/:id\n`);
});
