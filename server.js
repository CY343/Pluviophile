process.loadEnvFile();
const express = require("express");
const sharp = require("sharp");
sharp.cache(false);
const {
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
} = require("./db");
const app = express();
const fs = require("fs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));
const session = require("express-session");
const Database = require("better-sqlite3");
const SqliteStore = require("better-sqlite3-session-store")(session);
const sessionDb = new Database("sessions.db");
app.use(
  session({
    store: new SqliteStore({
      client: sessionDb,
      expired: { clear: true, intervalMs: 900000 },
    }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 },
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  }),
);

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const multer = require("multer");
const types = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const upload = multer({
  storage: multer.diskStorage({
    destination: "public/uploads",
    filename: (req, file, done) => {
      done(
        null,
        Date.now() +
          "-" +
          Math.round(Math.random() * 1e9) +
          types[file.mimetype],
      );
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, done) => {
    done(null, file.mimetype in types);
  },
});

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/login.html");
  }
  next();
}

app.post("/signup", (req, res) => {
  const { username, email, password } = req.body;
  const message = createUser(username, email, password);
  res.send(message);
});

const { rateLimit } = require('express-rate-limit');
const loginLimiter= rateLimit ({
  windowMs: 15 * 60 * 1000, // 15 mins
  limit: 5,
  message: "Too many attempts, please try again in 15 minutes."
})

app.post("/login", loginLimiter, (req, res) => {
  const { username, password } = req.body;
  const userId = loginUser(username, password);
  if (!userId) {
    return res.send("Invalid username or password");
  }
  req.session.userId = userId;
  res.send("ok");
});

app.get("/profile", (req, res) => {
  if (!req.session.userId) {
    return res.redirect("/login.html");
  }
  const user = getUser(req.session.userId);
  const posts = getPosts(req.session.userId);
  const postList = posts
    .map(
      (post) => `
  <article>
    ${post.image_path ? `<img src="${escapeHtml(post.image_path)}" alt="">` : ""}
    <h2>📍 ${escapeHtml(post.place)}</h2>
    <p>${escapeHtml(post.story)}</p>
    <form action="/posts/${post.id}/delete" method="POST">
      <button type="submit">🗑️ Delete</button>
    </form>
    </article>
    `,
    )
    .join("");
  res.send(`
    <!DOCTYPE html>
    <meta charset="UTF-8">
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap">

    <h1 class = "profile-name">Welcome, ${escapeHtml(user.username)}</h1>
    <a class="feed-link" href="/feed">See everyone's stories</a>

    <form action="/posts" method="post" enctype="multipart/form-data">
      <input type="text" name="place" placeholder="City or place, e.g. Tokyo" required>
      <textarea name="story" placeholder="What happened there?" required></textarea>
      <input type="file" name="photo" accept="image/*">
      <button type="submit">Post</button>
    </form>

    <form class="logout" action="/logout" method="POST">
      <button type="submit">Log out</button>
    </form>

    ${postList}
    <script src="/rain.js"></script>
  `);
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login.html");
  });
});

app.post("/posts", requireLogin, upload.single("photo"), async (req, res) => {
  const { place, story } = req.body;
  let imagePath = null;

  try {
    if (req.file) {
      imagePath = "/uploads/clean-" + req.file.filename;
      await sharp(req.file.path)
        .rotate() // keep it upright
        .resize({ width: 1600, withoutEnlargement: true })
        .toFile("public" + imagePath);
    }
    createPost(req.session.userId, place, story, imagePath);
  } catch (error) {
    if (imagePath) fs.rmSync("public" + imagePath, { force: true });
    throw error;
  } finally {
    if (req.file) fs.rmSync(req.file.path, { force: true }); // delete the original
  }

  res.redirect("/profile");
});

app.get("/feed", requireLogin, (req, res) => {
  const postList = getAllPosts()
    .map(
      (post) => `
    <article>
      ${post.image_path ? `<img src="${escapeHtml(post.image_path)}" alt="">` : ""}
      <h2>📍 ${escapeHtml(post.place)}</h2>
      <p>by ${escapeHtml(post.username)}</p>
      <p>${escapeHtml(post.story)}</p>

      <form class="like-form" action="/posts/${post.id}/like" method="POST">
        <button type="submit">❤️${post.likes}</button>
      </form>

      <div class="comments">
        ${getComments(post.id)
          .map(
            (c) => `
          <p><strong>${escapeHtml(c.username)}</strong> ${escapeHtml(c.comment)}</p>
        `,
          )
          .join("")}
      </div>

      <form class="comment-form" action="/posts/${post.id}/comments" method="POST">
        <input type="text" name="comment" placeholder="Add a comment" maxlength="300" required>
        <button type="submit">Send</button>
      </form>

    </article>
  `,
    )
    .join("");

  res.send(`
    <!DOCTYPE html>
    <meta charset="UTF-8">
    <title>Feed | Pluviophile</title>
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap">

    <h1>Travel stories</h1>
    <a class="feed-link" href="/profile">My profile</a>

    ${postList}

    <script src="/comments.js"></script>
    <script src="/rain.js"></script>
    <script src="/likes.js"></script>
  `);
});

app.post("/posts/:id/like", requireLogin, (req, res) => {
  toggleLike(req.session.userId, req.params.id);
  res.json({ likes: countLikes(req.params.id) });
});

app.post("/posts/:id/comments", requireLogin, (req, res) => {
  const { comment } = req.body;
  createComment(req.session.userId, req.params.id, comment);
  res.json({ username: getUser(req.session.userId).username, comment });
});

app.post("/posts/:id/delete", requireLogin, (req, res) => {
  const post = deletePost(req.params.id, req.session.userId);

  if (post && post.image_path) {
    fs.rmSync("public" + post.image_path, { force: true }); // remove the photo file
  }
  res.redirect("/profile");
});

app.use((error, req, res, next) => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return res.send("The photo is too big. The limit is 10 MB.");
  }
  next(error);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
