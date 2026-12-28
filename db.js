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
    console.log('saved')
  } catch(error){
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE'){
      console.log('Username or email is already taken');
    } else {
      throw error;
    }
  }
}

function loginUser(username,password){
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!user) {
    console.log('Invalid username or password');
    return;
  }
  if (bcrypt.compareSync(password, user.password_hash)) {
    console.log('Welcome back!');
  } else {
    console.log('Invalid username or password')
  }

}
loginUser('storm_chaser', 'thunder123');
loginUser('storm_chaser', 'wrongpass');
loginUser('nobody', 'abc');




// const rows = db.prepare('SELECT * FROM users').all();
// console.log(rows);
