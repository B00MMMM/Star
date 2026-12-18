import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_PORT = process.env.REACT_APP_API_PORT
  || (window.location.hostname === 'localhost' ? '5000' : '');
const API_HOST = API_PORT
  ? `${window.location.hostname}:${API_PORT}`
  : window.location.host;
const API_BASE_URL = `${window.location.protocol}//${API_HOST}`;

const logRequestFailure = (action, requestError) => {
  const status = requestError.response ? `HTTP ${requestError.response.status}` : 'no HTTP response';
  const code = requestError.code ? ` (${requestError.code})` : '';
  console.error(`[Tasks] ${action} failed: ${status}${code}`);
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const taskLabel = tasks.length === 1 ? 'task' : 'tasks';

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/tasks`);
      setTasks(res.data);
      setError('');
    } catch (requestError) {
      logRequestFailure('Loading tasks', requestError);
      setError('Could not load tasks. Check the backend console.');
    }
  };

  const addTask = async () => {
    const taskTitle = title.trim();
    if (!taskTitle) {
      setError('Enter a task title before adding.');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/tasks`, { title: taskTitle });
      setTasks([...tasks, res.data]);
      setTitle('');
      setError('');
    } catch (requestError) {
      logRequestFailure('Adding task', requestError);
      setError('Could not add task. Check the backend console.');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    addTask();
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/tasks/${id}`);
      setTasks(tasks.filter(task => task._id !== id));
      setError('');
    } catch (requestError) {
      logRequestFailure('Deleting task', requestError);
      setError('Could not delete task. Check the backend console.');
    }
  };

  return (
    <main className="app-shell">
      <section className="task-panel" aria-labelledby="page-title">
        <header className="app-header">
          <p className="app-eyebrow">Your workspace</p>
          <div className="heading-row">
            <div>
              <h1 id="page-title">Task manager</h1>
              <p className="app-subtitle">A little more focus, one task at a time.</p>
            </div>
            <span className="task-count" aria-label={`${tasks.length} ${taskLabel}`}>
              {tasks.length}
            </span>
          </div>
        </header>

        <form className="task-form" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="task-title">Task title</label>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to get done?"
          />
          <button type="submit" disabled={!title.trim()}>Add task</button>
        </form>

        {error && <p className="error-message" role="alert">{error}</p>}

        {tasks.length > 0 ? (
          <ul className="task-list" aria-label="Tasks">
            {tasks.map(task => (
              <li className="task-item" key={task._id}>
                <span className="task-title">{task.title}</span>
                <button
                  className="delete-button"
                  type="button"
                  aria-label={`Delete ${task.title}`}
                  onClick={() => deleteTask(task._id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        ) : !error && (
          <div className="empty-state">
            <span className="empty-mark" aria-hidden="true">+</span>
            <p>No tasks yet</p>
            <span>Add one above to get started.</span>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;