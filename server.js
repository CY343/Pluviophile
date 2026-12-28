const express = require('express');
const {createUser, loginUser} = require('./db');
const app = express();

app.use(express.static('public'));

app.get('/', (req, res) => {
  res.send('Welcome to Pluviophile 🌧️');
});
app.use(express.urlencoded({ extended:false}));

app.post('/signup', (req, res) => {
  const{ username, email, password } = req.body;
  const message = createUser(username,email,password);
  res.send(message);
});

app.post('/login',(req, res) =>{
  const {username, password} = req.body;
  const message = loginUser(username, password);
  res.send(message);
});

app.listen(3000,() =>{
  console.log('Server running at http://localhost:3000');
});