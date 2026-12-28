const Database = require('better-sqlite3');
const { error } = require('node:console');
const db = new Database('pluviophile.db')

db.exec(
 `CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT null UNIQUE,
  email TEXT NOT null UNIQUE,
  password_hash TEXT NOT null,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);`
);

function createUser(username, email, passwordHash){
  try{
    db.prepare('INSERT INTO users (username, email, password_hash) VALUES(?,?,?)').run(username, email, passwordHash);
    console.log('saved')
  } catch(error){
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE'){
      console.log('Username or email is already taken');
    } else {
      throw error;
    }
  }
}

createUser('rain_fan2', 'rain@gmail2.com', 'e');
const rows = db.prepare('SELECT * FROM users').all();
console.log(rows);