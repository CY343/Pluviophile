const Database = require("better-sqlite3");
const db = new Database("pluviophile.db");
const bcrypt = require("bcrypt");

db.exec(
  `CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT null UNIQUE,
  email TEXT NOT null UNIQUE,
  password_hash TEXT NOT null,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);`,
);

db.exec(`
  CREATE TABLE IF NOT EXISTS posts(
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  place TEXT NOT NULL,
  story TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_Id) REFERENCES users(id));`);

db.exec(`
  CREATE TABLE IF NOT EXISTS likes (
    user_id INTEGER NOT NULL,
    post_id INTEGER NOT NULL,
    UNIQUE (user_id, post_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (post_id) REFERENCES posts(id)
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    post_id INTEGER NOT NULL,
    comment text NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (post_id) REFERENCES posts(id)
  );
`);

function loginUser(username, password) {
  const user = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username);
  if (!user) {
    return null;
  }
  if (bcrypt.compareSync(password, user.password_hash)) {
    return user.id;
  } else {
    return null;
  }
}

function createUser(username, email, password) {
  try {
    const hash = bcrypt.hashSync(password, 10);
    db.prepare(
      "INSERT INTO users (username, email, password_hash) VALUES(?,?,?)",
    ).run(username, email, hash);
    return "saved";
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return "Username or email is already taken";
    } else {
      throw error;
    }
  }
}

function createPost(userId, place, story, imagePath) {
  db.prepare(
    "INSERT INTO posts (user_id, place, story, image_path) VALUES (?,?,?,?)",
  ).run(userId, story, place, imagePath);
}

function createComment(userId, postId, comment) {
  db.prepare(
    "INSERT INTO comments (user_id, post_id, comment) VALUES (?,?,?)",
  ).run(userId, postId, comment);
}

function getUser(id) {
  return db.prepare("SELECT username from users WHERE id = ?").get(id);
}

function getPosts(userId) {
  return db
    .prepare(
      "SELECT id, place, story, created_at, image_path FROM posts WHERE user_id = ? ORDER BY id DESC",
    )
    .all(userId);
}

function getComments(postId) {
  return db
    .prepare(
      `
    SELECT comments.comment, users.username
    FROM comments
    JOIN users ON comments.user_id = users.id
    WHERE comments.post_id = ?
    ORDER BY comments.id
  `,
    )
    .all(postId);
}

function getAllPosts() {
  return db
    .prepare(
      `
    SELECT posts.id, posts.place, posts.story, posts.image_path, posts.created_at, users.username, (SELECT COUNT(*)
    FROM likes WHERE likes.post_id = posts.id) AS likes
    FROM posts
    JOIN users ON posts.user_id = users.id
    ORDER BY posts.id DESC
  `,
    )
    .all();
}

function toggleLike(userId, postId) {
  const removed = db
    .prepare("DELETE FROM likes WHERE user_id = ? AND post_id = ?")
    .run(userId, postId);

  if (removed.changes === 0) {
    db.prepare("INSERT INTO likes (user_id, post_id) VALUES(?,?)").run(
      userId,
      postId,
    );
  }
}

function countLikes(postId) {
  return db
    .prepare("SELECT COUNT(*) AS likes FROM likes WHERE post_id = ?")
    .get(postId).likes;
}

function deletePost(postId, userId) {
  const post = db
    .prepare("SELECT image_path FROM posts WHERE id = ? AND user_id = ?")
    .get(postId, userId);

  if (!post) {
    return null;
  }

  db.prepare("DELETE FROM comments WHERE post_id = ?").run(postId);
  db.prepare("DELETE FROM likes WHERE post_id = ?").run(postId);
  db.prepare("DELETE FROM posts WHERE id = ?").run(postId);

  return post;
}

module.exports = {
  createUser,
  loginUser,
  getUser,
  createPost,
  getPosts,
  getAllPosts,
  toggleLike,
  countLikes,
  createComment,
  getComments,
  deletePost,
};
