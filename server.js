const express = require('express');
const {createUser, loginUser} = require('./db');
const app = express();

app.use(express.static('public'));
app.use(express.urlencoded({ extended:false}));
const session = require('express-session');
app.use(session({
  secret: 'change-me-later',
  resave: false,
  saveUninitialized:false
}));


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
  res.send(`
    <h1>My profile<h1/>
    <p>Your user id is ${req.session.userId}</p>
    <form action="/logout" method="POST">
    <button type="submit">Log out</button>
    </form>`);
});

app.post('/logout',(req, res)=>{
  req.session.destroy(()=>{
    res.redirect('/login.html')
  });
});

app.listen(3000,() =>{
  console.log('Server running at http://localhost:3000');
});


