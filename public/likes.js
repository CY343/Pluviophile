document.querySelectorAll('.like-form').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();   // stop the page from reloading

    const response = await fetch(form.action, { method: 'POST' });
    if (response.redirected) {           // no longer logged in
      window.location.href = '/login.html';
      return;
    }
    const data = await response.json();
    form.querySelector('button').textContent = '❤️ ' + data.likes;
  });
});