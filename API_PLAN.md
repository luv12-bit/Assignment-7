# API Design Plan: To-Do List Application

## Objective
The goal of this document is to outline the necessary RESTful API endpoints required to build a fully functional To-Do List application. This plan focuses on scalability, standard HTTP methods, and clear data structures.

---

## 1. Data Model: The "Task" Object
Before defining endpoints, we must define what a "Task" looks like.

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | String (UUID) | Unique identifier for the task. |
| `title` | String | A brief summary of the task (Required). |
| `description` | String | Detailed information about the task (Optional). |
| `isCompleted` | Boolean | Tracks the completion status (Default: false). |
| `createdAt` | ISO Timestamp | When the task was created. |
| `updatedAt` | ISO Timestamp | When the task was last modified. |

---

## 2. API Endpoints

### A. Add Task (Create)
*   **Endpoint:** `POST /api/tasks`
*   **HTTP Method:** `POST`
*   **Request Body:**
    ```json
    {
      "title": "Buy groceries",
      "description": "Milk, Eggs, Bread, and Coffee beans."
    }
    ```
*   **Expected Response (201 Created):**
    ```json
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Buy groceries",
      "description": "Milk, Eggs, Bread, and Coffee beans.",
      "isCompleted": false,
      "createdAt": "2024-04-27T10:00:00Z",
      "updatedAt": "2024-04-27T10:00:00Z"
    }
    ```
*   **Reasoning:** Using `POST` on the collection URI (`/tasks`) is the standard RESTful way to create a new resource.

### B. Get All Tasks (Read)
*   **Endpoint:** `GET /api/tasks`
*   **HTTP Method:** `GET`
*   **Expected Response (200 OK):**
    ```json
    [
      { "id": "uuid-1", "title": "Task 1", "isCompleted": false },
      { "id": "uuid-2", "title": "Task 2", "isCompleted": true }
    ]
    ```
*   **Reasoning:** Provides the client with the full list of tasks for display in the UI.

### C. Update Task (Update)
*   **Endpoint:** `PATCH /api/tasks/:id`
*   **HTTP Method:** `PATCH`
*   **Request Body (Partial Update):**
    ```json
    {
      "isCompleted": true
    }
    ```
*   **Expected Response (200 OK):**
    ```json
    {
      "id": "uuid-1",
      "title": "Task 1",
      "isCompleted": true,
      "updatedAt": "2024-04-27T10:30:00Z"
    }
    ```
*   **Reasoning:** `PATCH` is preferred over `PUT` because it allows updating only specific fields (like toggling completion) without sending the entire object.

### D. Delete Task (Delete)
*   **Endpoint:** `DELETE /api/tasks/:id`
*   **HTTP Method:** `DELETE`
*   **Expected Response (204 No Content):** (Empty Body)
*   **Reasoning:** Permanently removes a task from the database using its unique identifier.

---

## 3. Unique Identifier Logic
For this application, we will use **UUID v4 (Universally Unique Identifier)**.

*   **Logic:** Unlike auto-incrementing integers (1, 2, 3...), UUIDs are generated using a cryptographically strong random number generator.
*   **Why?**
    1.  **Scalability:** Allows tasks to be generated offline or across multiple database shards without ID collisions.
    2.  **Security:** Obfuscates the number of tasks in the system (unlike `id=100` which tells a user there are ~100 tasks).

---

## 4. CRUD Operations Overview
These APIs collectively fulfill the **CRUD** cycle:
1.  **C**reate: `POST /api/tasks`
2.  **R**ead: `GET /api/tasks` and `GET /api/tasks/:id`
3.  **U**pdate: `PATCH /api/tasks/:id`
4.  **D**elete: `DELETE /api/tasks/:id`

By using these four methods, the frontend React app can perform every action a user expects: adding, viewing, editing, and removing tasks.

---

## 5. Potential Challenges
1.  **Data Validation:** Ensuring the `title` is not empty and that the `isCompleted` field only accepts booleans.
2.  **Concurrency:** If two users (or two tabs) update the same task simultaneously, a "Last Write Wins" strategy or Optimistic Locking might be needed.
3.  **Error Handling:** Managing scenarios where a user tries to delete an `id` that doesn't exist (returning a proper 404 Not Found).
4.  **Network Latency:** The frontend will need "Optimistic UI" updates (updating the UI before the API responds) to feel snappy.
