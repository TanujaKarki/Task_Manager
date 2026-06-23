// server.js - Main Express server for the Task Manager API
// Handles all CRUD operations, storing data in a local tasks.json file

const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
const PORT = 5001;

// Path to our JSON "database" file
const TASKS_FILE = path.join(__dirname, 'tasks.json');

// --- Middleware ---
app.use(cors()); // Allow requests from our Vite dev server on port 5173
app.use(express.json()); // Parse incoming JSON request bodies

// --- Helper Functions for File I/O ---

// Reads tasks.json and returns a parsed array of tasks.
// Returns an empty array if the file doesn't exist yet.
function readTasks() {
  if (!fs.existsSync(TASKS_FILE)) {
    return [];
  }
  // fs.readFileSync reads the file contents synchronously (blocking).
  // This is fine for a simple app like this - no need for async complexity.
  const fileContents = fs.readFileSync(TASKS_FILE, 'utf-8');
  const tasks = JSON.parse(fileContents);

  // Migration: tasks created before the drag-and-drop feature won't have an
  // `order` field. If any are missing it, assign one based on current position
  // and save immediately so this only runs once.
  const needsMigration = tasks.some(t => t.order === undefined);
  if (needsMigration) {
    tasks.forEach((t, i) => {
      if (t.order === undefined) t.order = i;
    });
    writeTasks(tasks); // persist the migrated data right away
  }

  return tasks;
}

// Takes an array of task objects and writes it back to tasks.json.
// JSON.stringify with null + 2 args formats the output with 2-space indentation
// so the file stays human-readable (easy to debug).
function writeTasks(tasks) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

// --- API Routes ---

// GET /api/tasks
// Returns all tasks. Supports optional ?search= query param to filter by title.
app.get('/api/tasks', (req, res) => {
  let tasks = readTasks();

  // If a search query is provided, filter tasks whose title contains the search string.
  // toLowerCase() on both sides makes the search case-insensitive.
  const { search } = req.query;
  if (search && search.trim() !== '') {
    tasks = tasks.filter(task =>
      task.title.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json(tasks);
});

// POST /api/tasks
// Creates a new task. Expects { title, description, dueDate } in the request body.
app.post('/api/tasks', (req, res) => {
  const { title, description, dueDate } = req.body;

  // Basic validation: title is required
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required.' });
  }

  // Build the new task object
  const tasks = readTasks();
  const newTask = {
    id: uuidv4(),               // Generate a universally unique ID
    title: title.trim(),
    description: description ? description.trim() : '',
    dueDate: dueDate || null,
    completed: false,           // New tasks always start as incomplete
    createdAt: new Date().toISOString(), // ISO timestamp for consistent sorting
    order: tasks.length,        // Place the new task at the end of the list
  };

  // Add the new task and write back to the file
  tasks.push(newTask);
  writeTasks(tasks);

  // Return the newly created task with a 201 Created status
  res.status(201).json(newTask);
});

// PUT /api/tasks/reorder
// Accepts an ordered array of task IDs and updates each task's `order` field.
// IMPORTANT: This route MUST be defined before PUT /api/tasks/:id.
// If it came after, Express would treat the literal string "reorder" as an :id value.
app.put('/api/tasks/reorder', (req, res) => {
  const { orderedIds } = req.body; // e.g. ["id-3", "id-1", "id-2"]

  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds must be an array.' });
  }

  const tasks = readTasks();

  // Loop through the new order. Each position index becomes the task's new `order`.
  // Using forEach + find keeps this readable — no clever tricks needed.
  orderedIds.forEach((id, index) => {
    const task = tasks.find(t => t.id === id);
    if (task) task.order = index;
  });

  writeTasks(tasks);
  res.json(tasks);
});

// PUT /api/tasks/:id
// Updates an existing task. Can update title, description, dueDate, or completed status.
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const tasks = readTasks();

  // Find the index of the task we want to update
  const taskIndex = tasks.findIndex(task => task.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  // Merge the existing task with the incoming updates.
  // Using spread (...) preserves fields that weren't sent in the request.
  tasks[taskIndex] = { ...tasks[taskIndex], ...req.body };

  writeTasks(tasks);
  res.json(tasks[taskIndex]);
});

// DELETE /api/tasks/:id
// Removes a task by its ID.
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const tasks = readTasks();

  // Filter out the task with the matching ID
  const updatedTasks = tasks.filter(task => task.id !== id);

  if (updatedTasks.length === tasks.length) {
    // If nothing was removed, the task didn't exist
    return res.status(404).json({ error: 'Task not found.' });
  }

  writeTasks(updatedTasks);
  res.json({ message: 'Task deleted successfully.' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
