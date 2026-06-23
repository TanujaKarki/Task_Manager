# ✓ Personal Task Manager

A full-stack personal task manager built with **React (Vite)** on the frontend and **Node.js + Express** on the backend, persisting data to a local `tasks.json` file.

---

## 📁 Project Structure

```
project-1/
├── client/               # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskForm.jsx   # Add / Edit task form
│   │   │   ├── TaskForm.css
│   │   │   ├── TaskList.jsx   # Renders the list of tasks
│   │   │   ├── TaskList.css
│   │   │   ├── TaskItem.jsx   # Individual task row
│   │   │   └── TaskItem.css
│   │   ├── App.jsx            # Root component, state management
│   │   └── App.css            # Global styles & design tokens
│   └── package.json
├── server/
│   ├── server.js         # Express API server
│   ├── tasks.json        # JSON file database (auto-created)
│   └── package.json
└── README.md
```

---

## 🚀 Setup & Running

> You need **Node.js v18+** installed. Open **two terminal windows**.

### Terminal 1 — Start the Backend

```bash
cd server
npm install
npm start
```

The API server starts at **http://localhost:5001**

> For development with auto-reload:
> ```bash
> npm run dev
> ```

### Terminal 2 — Start the Frontend

```bash
cd client
npm install
npm run dev
```

The app opens at **http://localhost:5173**

---

## 🔌 API Endpoints

| Method | Endpoint            | Description                         |
|--------|---------------------|-------------------------------------|
| GET    | `/api/tasks`        | Get all tasks (supports `?search=`) |
| POST   | `/api/tasks`        | Create a new task                   |
| PUT    | `/api/tasks/:id`    | Update a task (edit or toggle done) |
| DELETE | `/api/tasks/:id`    | Delete a task                       |

### Example Request Body (POST / PUT)

```json
{
  "title": "Finish crocheting the muffler",
  "description": "About 70% done. Need to add fringe.",
  "dueDate": "2026-06-15"
}
```

---

## ✨ Features

- **Add tasks** with title (required), description, and due date
- **Edit tasks** — click ✏️ to pre-fill the form
- **Toggle completion** with a custom checkbox
- **Delete tasks** with a confirmation dialog
- **Search** tasks by title (client-side filtering)
- **Filter** by All / Active / Completed
- **Overdue indicator** — red date text + badge for past-due incomplete tasks
- **Active vs Completed counts** shown in the header
- **"No tasks found"** empty state message
- Data persists across server restarts via `tasks.json`

---

## 🛠 Tech Stack

| Layer     | Technology           |
|-----------|----------------------|
| Frontend  | React 18, Vite       |
| Styling   | Plain CSS (dark mode)|
| HTTP      | Native `fetch` API   |
| Backend   | Node.js, Express 4   |
| Database  | `tasks.json` (fs)    |
| ID Gen    | `uuid` v4            |
# Task_Manager
