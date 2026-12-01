const form = document.querySelector('#auth-form');
const message = document.querySelector('#form-message');
const title = document.querySelector('#form-title');
const subtitle = document.querySelector('#form-subtitle');
const password = document.querySelector('#password');
const passwordHint = document.querySelector('#password-hint');
const submitButton = document.querySelector('#submit-button');
const loginTab = document.querySelector('#login-tab');
const registerTab = document.querySelector('#register-tab');
const authView = document.querySelector('#auth-view');
const dashboard = document.querySelector('#dashboard');
const profileTopbar = document.querySelector('#profile-topbar');
const profileEmail = document.querySelector('#profile-email');
const pageHeading = document.querySelector('#page-heading');
const page = document.querySelector('.page');
const logoutButton = document.querySelector('#logout-button');
const todoForm = document.querySelector('#todo-form');
const todoInput = document.querySelector('#todo-input');
const todoAddButton = document.querySelector('#todo-add-button');
const todoList = document.querySelector('#todo-list');
const todoCount = document.querySelector('#todo-count');
const todoMessage = document.querySelector('#todo-message');
let todos = [];
let mode = 'login';

function setMode(nextMode) {
  mode = nextMode;
  const registering = mode === 'register';
  loginTab.classList.toggle('active', !registering);
  registerTab.classList.toggle('active', registering);
  loginTab.setAttribute('aria-selected', String(!registering));
  registerTab.setAttribute('aria-selected', String(registering));
  title.textContent = registering ? 'Register' : 'Log in';
  subtitle.textContent = registering ? 'Create an account with your email and password.' : 'Enter your account details.';
  submitButton.textContent = registering ? 'Register' : 'Log in';
  passwordHint.textContent = registering ? 'At least 8 characters' : 'Enter your password';
  password.autocomplete = registering ? 'new-password' : 'current-password';
  password.minLength = registering ? 8 : 1;
  message.textContent = '';
}

loginTab.addEventListener('click', () => setMode('login'));
registerTab.addEventListener('click', () => setMode('register'));
document.querySelector('#toggle-password').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  button.textContent = visible ? 'Hide' : 'Show';
  button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';
  const email = document.querySelector('#email').value.trim();
  if (!email || !password.value) {
    message.textContent = 'Enter your email and password to continue.';
    return;
  }
  if (mode === 'register' && password.value.length < 8) {
    message.textContent = 'Choose a password with at least 8 characters.';
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = mode === 'register' ? 'Creating account…' : 'Signing in…';
  try {
    const response = await fetch(`/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: password.value })
    });
    const result = await response.json();
    if (!response.ok) {
      message.textContent = result.details?.join('. ') || result.message || 'Could not complete that request.';
      return;
    }

    if (mode === 'register') {
      setMode('login');
      document.querySelector('#email').value = email;
      message.textContent = result.message;
      password.value = '';
      return;
    }

    sessionStorage.setItem('authToken', result.token);
    password.value = '';
    await loadProfile();
  } catch {
    message.textContent = 'Could not connect. Please try again.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = mode === 'register' ? 'Register' : 'Log in';
  }
});

async function loadProfile() {
  const token = sessionStorage.getItem('authToken');
  if (!token) return;
  try {
    const response = await fetch('/profile', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not load profile.');
    showWelcome(result.email);
  } catch (error) {
    sessionStorage.removeItem('authToken');
    message.textContent = error.message;
  }
}

function showWelcome(email) {
  profileEmail.textContent = email;
  authView.hidden = true;
  dashboard.hidden = false;
  profileTopbar.hidden = false;
  pageHeading.hidden = true;
  page.classList.add('welcome-active');
  loadTodos();
}

async function loadTodos() {
  todoMessage.textContent = '';
  try {
    const response = await fetch('/todos', { headers: authHeaders() });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not load your tasks.');
    todos = result.todos;
    renderTodos();
  } catch (error) {
    todoMessage.textContent = error.message || 'Could not connect to the task list.';
  }
}

function authHeaders(withJson = false) {
  const token = sessionStorage.getItem('authToken');
  return {
    ...(withJson ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

function renderTodos() {
  todoList.replaceChildren();
  todoCount.textContent = `${todos.length} ${todos.length === 1 ? 'task' : 'tasks'}`;

  if (todos.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'todo-empty';
    empty.textContent = 'No tasks yet. Add your first one above.';
    todoList.append(empty);
    return;
  }

  for (const todo of todos) {
    const item = document.createElement('li');
    item.className = `todo-item${todo.completed ? ' is-complete' : ''}`;
    item.dataset.id = todo.id;

    const label = document.createElement('label');
    label.className = 'todo-label';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', `Mark ${todo.text} ${todo.completed ? 'not done' : 'done'}`);
    const text = document.createElement('span');
    text.textContent = todo.text;
    label.append(checkbox, text);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'todo-remove';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete ${todo.text}`);
    item.append(label, remove);
    todoList.append(item);
  }
}

todoForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  todoMessage.textContent = '';
  todoAddButton.disabled = true;
  todoAddButton.textContent = 'Adding…';
  try {
    const response = await fetch('/todos', {
      method: 'POST',
      headers: authHeaders(true),
      body: JSON.stringify({ text })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not add that task.');
    todos.unshift(result.todo);
    todoInput.value = '';
    renderTodos();
    todoMessage.textContent = 'Task added.';
  } catch (error) {
    todoMessage.textContent = error.message || 'Could not connect to the task list.';
  } finally {
    todoAddButton.disabled = false;
    todoAddButton.textContent = 'Add task';
  }
});

todoList.addEventListener('change', async (event) => {
  if (event.target.type !== 'checkbox') return;
  const item = event.target.closest('.todo-item');
  const todo = todos.find((entry) => entry.id === item?.dataset.id);
  if (!todo) return;

  try {
    const response = await fetch(`/todos/${todo.id}`, {
      method: 'PATCH',
      headers: authHeaders(true),
      body: JSON.stringify({ completed: event.target.checked })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not update that task.');
    todos = todos.map((entry) => entry.id === result.todo.id ? result.todo : entry);
    todoMessage.textContent = '';
    renderTodos();
  } catch (error) {
    todoMessage.textContent = error.message || 'Could not update that task.';
    renderTodos();
  }
});

todoList.addEventListener('click', async (event) => {
  if (!event.target.matches('.todo-remove')) return;
  const item = event.target.closest('.todo-item');
  const id = item?.dataset.id;
  if (!id) return;

  event.target.disabled = true;
  try {
    const response = await fetch(`/todos/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.message || 'Could not delete that task.');
    }
    todos = todos.filter((todo) => todo.id !== id);
    todoMessage.textContent = '';
    renderTodos();
  } catch (error) {
    todoMessage.textContent = error.message || 'Could not delete that task.';
    renderTodos();
  }
});

logoutButton.addEventListener('click', async () => {
  const token = sessionStorage.getItem('authToken');
  logoutButton.disabled = true;
  try {
    await fetch('/logout', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
  } catch {
    // Clear the browser's token even if the logout request fails.
  }
  sessionStorage.removeItem('authToken');
  dashboard.hidden = true;
  todos = [];
  renderTodos();
  profileTopbar.hidden = true;
  authView.hidden = false;
  pageHeading.hidden = false;
  page.classList.remove('welcome-active');
  form.reset();
  setMode('login');
  logoutButton.disabled = false;
});

loadProfile();
