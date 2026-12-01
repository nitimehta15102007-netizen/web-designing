const feedbackForm = document.querySelector('#feedback-form');
const formStatus = document.querySelector('#form-status');
const submitButton = document.querySelector('#submit-button');
const messagesList = document.querySelector('#messages-list');
const messageCount = document.querySelector('#message-count');

function showEmpty(message) {
  const empty = document.createElement('p');
  empty.className = 'empty-state';
  empty.textContent = message;
  messagesList.replaceChildren(empty);
}

function renderMessages(items) {
  messageCount.textContent = String(items.length);
  if (items.length === 0) {
    showEmpty('No messages yet. Yours can be the first!');
    return;
  }

  const cards = items.map((item) => {
    const card = document.createElement('article');
    card.className = 'message-card';
    const meta = document.createElement('div');
    meta.className = 'message-meta';
    const name = document.createElement('span');
    name.className = 'message-name';
    name.textContent = item.name;
    const date = document.createElement('time');
    date.className = 'message-date';
    date.dateTime = item.createdAt;
    date.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.createdAt));
    const body = document.createElement('p');
    body.className = 'message-text';
    body.textContent = item.message;
    meta.append(name, date);
    card.append(meta, body);
    return card;
  });
  messagesList.replaceChildren(...cards);
}

async function loadMessages() {
  try {
    const response = await fetch('/api/feedback');
    if (!response.ok) throw new Error('Could not load messages.');
    const data = await response.json();
    renderMessages(data.feedback);
  } catch {
    showEmpty('Could not load messages. Please refresh the page.');
  }
}

feedbackForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formStatus.textContent = '';
  formStatus.classList.remove('error');
  submitButton.disabled = true;
  submitButton.firstChild.textContent = 'Sending… ';

  const formData = new FormData(feedbackForm);
  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: formData.get('name'), message: formData.get('message') })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not send your message.');
    formStatus.textContent = data.message;
    feedbackForm.reset();
    await loadMessages();
  } catch (error) {
    formStatus.textContent = error.message || 'Could not contact the server. Please try again.';
    formStatus.classList.add('error');
  } finally {
    submitButton.disabled = false;
    submitButton.firstChild.textContent = 'Send message ';
  }
});

loadMessages();
