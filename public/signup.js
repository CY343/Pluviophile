const form = document.querySelector('#signup-form');
const popup = document.querySelector('#popup');

form.addEventListener('submit', async (event) => {
  event.preventDefault();    // message shows up in the webpage and won't redirect 

  const response = await fetch('/signup', {
    method: 'POST',
    body: new URLSearchParams(new FormData(form))
  });
  const message = await response.text();  // the server's answer

  if (message === 'saved') {
    window.location.href = '/login.html';
  } else {
    document.querySelector('#popup-message').textContent = message;
    popup.showModal();                    // opens it, centered
  }
});