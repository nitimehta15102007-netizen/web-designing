const helloButton = document.querySelector('#hello-button');
const helloMessage = document.querySelector('#hello-message');
const themeButton = document.querySelector('#theme-button');

helloButton.addEventListener('click', () => {
  helloMessage.textContent = 'Hello! Thanks for visiting this page.';
});

themeButton.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark-mode');
  themeButton.setAttribute('aria-pressed', String(isDark));
  themeButton.textContent = isDark ? 'Light mode' : 'Dark mode';
});
