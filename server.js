const express = require('express');
const {createUser, loginUser, getUser, createPost, getPosts} = require('./db');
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
  const posts = getPosts(req.session.userId);
  const postList = posts.map((post)=>`
  <article>
    <h2>${escapeHtml(post.place)}</h2>
    <p>${escapeHtml(post.story)}</p>
    </article>
    `).join('');
    res.send(`
    <!DOCTYPE html>
    <meta charset="UTF-8">
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap">

    <h1 class = "profile-name">Welcome, ${escapeHtml(user.username)}</h1>

    <form action="/posts" method="post">
      <input type="text" name="place" placeholder="Where did you go?" required>
      <textarea name="story" placeholder="Tell your story" required></textarea>
      <button type="submit">Post</button>
    </form>

    <form class="logout" action="/logout" method="POST">
      <button type="submit">Log out</button>
    </form>

    ${postList}

    <script src="/rain.js"></script>
  `);
});

app.post('/logout',(req, res)=>{
  req.session.destroy(()=>{
    res.redirect('/login.html')
  });
});

app.post('/posts', (req, res)=> {
  if(!req.session.userId) {
    return res.redirect('/login.html');
  }
  const {place, story} = req.body;
  createPost(req.session.userId, place, story);
  res.redirect('/profile');
});

app.listen(3000,() =>{
  console.log('Server running at http://localhost:3000');
});


