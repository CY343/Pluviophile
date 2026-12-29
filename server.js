const express = require('express');
const {createUser, loginUser, getUser} = require('./db');
const app = express();

app.use(express.static('public'));
app.use(express.urlencoded({ extended:false}));
const session = require('express-session');
app.use(session({
  secret: 'change-me-later',
  resave: false,
  saveUninitialized:false
}));

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

app.get('/', (req, res) => {
  res.send('Welcome to Pluviophile 🌧️');
});


app.post('/signup', (req, res) => {
  const{ username, email, password } = req.body;
  const message = createUser(username,email,password);
  res.send(message);
});

app.post('/login',(req, res) =>{
  const {username, password} = req.body;
  const userId = loginUser(username, password);
  if (!userId) {
    return res.send('Invalid username or password');
  }
  req.session.userId = userId;
  res.send('Welcome back!');

});

app.get('/profile', (req, res)=>{
  if (!req.session.userId){
    return res.redirect('/login.html');
  }
  const user = getUser(req.session.userId); 
    res.send(`
    <!DOCTYPE html>
    <meta charset="UTF-8">
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap">

    <h1>My profile</h1>
    <p>Welcome ${escapeHtml(user.username)}</p>
    <form action="/logout" method="POST">
      <button type="submit">Log out</button>
    </form>

    <script src="/rain.js"></script>
  `);
});

app.post('/logout',(req, res)=>{
  req.session.destroy(()=>{
    res.redirect('/login.html')
  });
});

app.get('/profile', (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login.html');
  }
  res.send(`
    <!DOCTYPE html>
    <meta charset="UTF-8">
    <title>Profile | Pluviophile</title>
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap">

    <h1>My profile</h1>
    <p>User id: ${req.session.userId}</p>
    <form action="/logout" method="POST">
      <button type="submit">Log out</button>
    </form>

    <script src="/rain.js"></script>
  `);
});


app.listen(3000,() =>{
  console.log('Server running at http://localhost:3000');
});


