const Database = require('better-sqlite3');
const db = new Database('pluviophile.db');
const bcrypt = require('bcrypt');

db.exec(
 `CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT null UNIQUE,
  email TEXT NOT null UNIQUE,
  password_hash TEXT NOT null,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);`
);

db.exec(`
  CREATE TABLE IF NOT EXISTS posts(
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  place TEXT NOT NULL,
  story TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_Id) REFERENCES users(id));`
);

function createUser(username, email, password){
  try{
    const hash = bcrypt.hashSync(password, 10);
    db.prepare('INSERT INTO users (username, email, password_hash) VALUES(?,?,?)').run(username, email, hash);
    return 'saved';
  } catch(error){
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE'){
      return 'Username or email is already taken';
    } else {
      throw error;
    }
  }
}

function loginUser(username,password){
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!user) {
    return null;
  }
  if (bcrypt.compareSync(password, user.password_hash)) {
    return user.id;
  } else {
    return null;
  }
}

function getUser(id) {
  return db.prepare('SELECT username from users WHERE id = ?').get(id);
}

function createPost(userId, place, story) {
  db.prepare('INSERT INTO posts(user_id, place, story) VALUES(?,?,?)').run(userId, place, story);
}

function getPosts(userId) {
  return db.prepare('SELECT place, story, created_at FROM posts WHERE user_id = ? ORDER BY id DESC').all(userId)
}

// createPost(1, 'New York', 'I went to centra park with my friends and we had a blast!')
// console.log(db.prepare('SELECT * FROM posts').all());



// const rows = db.prepare('SELECT * FROM users').all();
//  console.log(rows);
module.exports = { createUser, loginUser, getUser, createPost, getPosts };