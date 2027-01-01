document.querySelectorAll('.comment-form').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const response = await fetch(form.action, {
      method: 'POST',
      body: new URLSearchParams(new FormData(form))
    });
    if (response.redirected) {
      window.location.href = '/login.html';
      return;
    }
    const data = await response.json();

    const line = document.createElement('p');
    const name = document.createElement('strong');
    name.textContent = data.username;
    line.append(name, ' ' + data.comment);

    form.closest('article').querySelector('.comments').append(line);
    form.reset();   // empty the input
  });
});