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

// const rows = db.prepare('SELECT * FROM users').all();
//  console.log(rows);
module.exports = { createUser, loginUser, getUser };