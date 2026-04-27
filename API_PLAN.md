# Assignment 7: API Planning for To-Do App

## Project Objective
The goal is to plan out the backend APIs for our To-Do List app. I'm focusing on making sure all the CRUD operations are covered using REST principles.

---

## 1. What a "Task" looks like
I decided that each task should have these basic properties to keep it simple:
- **id**: A unique string to identify each task.
- **title**: The main text of the task (e.g., "Do homework").
- **description**: Extra details if needed.
- **isDone**: A true/false value to see if it's finished.

---

## 2. API Endpoints I'll need

### Adding a Task (Create)
- **Method:** `POST`
- **URL:** `/tasks`
- **What I'll send:** Just the title and description.
- **Example:**
  ```json
  {
    "title": "Clean my room",
    "description": "Don't forget the closet"
  }
  ```
- **Response:** I expect the server to send back the whole task object with its new ID.

### Getting the List (Read)
- **Method:** `GET`
- **URL:** `/tasks`
- **Response:** An array of all my tasks.
- **Reasoning:** I need this to show the list on the screen when the app starts.

### Updating a Task (Update)
- **Method:** `PATCH`
- **URL:** `/tasks/:id`
- **What I'll send:** The part I want to change (like `isDone: true`).
- **Reasoning:** I chose PATCH instead of PUT because I usually only want to change one thing at a time, like checking off a task.

### Deleting a Task (Delete)
- **Method:** `DELETE`
- **URL:** `/tasks/:id`
- **Reasoning:** This is for when I'm done with a task and want it gone from the list.

---

## 3. How I'll make unique IDs
For the unique identifier, I'm planning to use **UUIDs** (Universally Unique Identifiers).

**Why?**
At first, I thought about just using numbers (1, 2, 3), but that could get confusing if I have a lot of tasks or if multiple people were using it. UUIDs are long random strings that are basically guaranteed to never repeat, which makes it safer.

---

## 4. Challenges I might face
- **Validation:** I need to make sure the user doesn't try to add a task without a title.
- **IDs:** Making sure the front-end and back-end use the same ID format.
- **Errors:** Handling cases where I try to delete a task that already got deleted or doesn't exist.

---

## CRUD Summary
- **Create**: POST /tasks
- **Read**: GET /tasks
- **Update**: PATCH /tasks/:id
- **Delete**: DELETE /tasks/:id
