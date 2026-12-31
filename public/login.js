const form = document.querySelector('#login-form');
const popup = document.querySelector('#popup');

form.addEventListener('submit', async (event) => {
  event.preventDefault();    // message shows up in the webpage and won't redirect 

  const response = await fetch('/login', {
    method: 'POST',
    body: new URLSearchParams(new FormData(form))
  });
  const message = await response.text();  // the server's answer

  if (message === 'ok') {
    window.location.href = '/profile';
  } else {
    document.querySelector('#popup-message').textContent = message;
    popup.showModal();                    // opens it, centered
  }
});