const express = require('express');
const {createUser, loginUser} = require('./db');
const app = express();

app.get('/', (req, res) => {
  res.send('Welcome to Pluviophile 🌧️');
});

app.listen(3000,() =>{
  console.log('Server running at http://localhost:3000');
});