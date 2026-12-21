/* Module 6, lesson 2: Project: a blog with user accounts (a full Flask + Flask-SQLAlchemy app, built in steps). */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m6-2'] = {
  id: 'm6-2',
  minutes: 150,
  goal: ["explain the difference between [[authentication]] (who are you?) and [[authorization]] (are you allowed to do this?)", "explain why a password is never stored, and what a [[hash|hash]] and a [[salt]] are", "register a user with `generate_password_hash` and check a login with `check_password_hash`", "log a user in by keeping their id in the [[session|session]], and log them out", "protect pages: send visitors who are not logged in to the login page, and answer `403` when a user is not the owner", "plan an app with tables (features, models, routes) and build it in small steps, each one a complete app that runs"],
  analogy: {
    icon: '🎟️',
    md: `Picture a **members' club** with a front door.

- **Registering:** at the desk, you give your name and choose a secret word. The desk does **not** write your secret word in the big book. It writes a scrambled stamp made from it. The staff can later check whether a word fits the stamp, but nobody can read the word back from the stamp. (That is the **password hash**.)
- **Showing your card at the door:** you say your name and your secret word. The staff scramble the word the same way and compare it with the stamp in the book. If it fits, you are in. (That is **logging in**, and it answers: *who are you?*)
- **The wristband:** once you are inside, you get a wristband with your member number on it and a tamper-proof seal. For the rest of the evening you only show the wristband. (That is the **session cookie**.)
- **The lockers:** every member has a locker. Your wristband gets you into the club, but it opens **only your own locker**. The staff check the number on the locker against the number on your band every time. (That is *are you allowed?*, the **authorization** check.)
- **Leaving:** you hand back the wristband. (That is **logging out**.)

Today you build exactly this club, as a blog: posts are the lockers.`
  },
  explain: `In lesson [5.5](#/lesson/m5-5) you built full [[CRUD|crud]] pages for notes. Anyone who opened that site could change everything. Most real sites need to know **who is using them**: a blog needs authors, a shop needs customers. In this lesson you build a small blog where people register, log in, write posts, and change **only their own** posts.

This is a **project lesson**. You work like a builder: you **plan first**, then build in small steps. After every step you have a complete app that runs, and you check it before you go on. It is a long lesson (plan for two hours or more), so take breaks. Errors are clues, not failures.

:::warn Never use a real password in a practice app
This blog is a learning project. On your own computer its database file stays on your disk, so type made-up passwords such as \`correct-horse\`. Never type a password you use anywhere real. Lesson [7.4](#/lesson/m7-4) (Security basics) adds protections this app does not have yet, and lesson [7.5](#/lesson/m7-5) covers HTTPS and a real \`SECRET_KEY\`.
:::

### Two different questions

A login system answers **two** questions. People often mix them up.

| Question | Name | In the blog |
|---|---|---|
| **Who are you?** | [[authentication]] | the visitor types a username and password, and the app checks them |
| **Are you allowed to do this?** | [[authorization]] | a logged-in user may edit post 7 only if they wrote post 7 |

Being logged in answers only the first question. Many real security bugs come from apps that check *who* you are and forget to check *what you may do*. Steps 1 to 4 of the project are about authentication. Step 5 is about authorization.

### Why a password is never stored

Imagine that a copy of your database file leaks: a backup in the wrong folder, a stolen laptop, a mistake. If the passwords are written in it, whoever holds the file knows every password. Many people use the same password on several sites, so one leak opens many doors. Even *you* could read your users' passwords, and you should not be able to.

So the app stores something else: a **[[password hash|password hash]]**.

### What a hash is

A **[[hash]]** is the answer of a **one-way recipe**. You put text in, and a string of letters and digits comes out. Think of a meat grinder: it is easy to turn a steak into mince, and impossible to turn the mince back into the steak. Three facts matter:

- The **same** input always gives the **same** output.
- A **tiny** change in the input gives a **completely different** output.
- You cannot run the recipe backwards. To find a password from a hash, an attacker can only **guess** passwords, hash each guess, and compare.

This is a real run of a general-purpose hash called SHA-256 from Python's \`hashlib\`:

\`\`\`python
import hashlib

print(hashlib.sha256(b"password1").hexdigest())
print(hashlib.sha256(b"password2").hexdigest())
print(hashlib.sha256(b"password1").hexdigest())
\`\`\`

\`\`\`text
0b14d501a594442a01c6859541bcb3e8164d183d32937b851835442f69d5c94e
6cf615d5bcaac778352a8f1f3360d23f02f34ec182e259897fd6ce485d7870d4
0b14d501a594442a01c6859541bcb3e8164d183d32937b851835442f69d5c94e
\`\`\`

Look: \`password1\` and \`password2\` differ by one character, and the hashes look nothing alike. The first and third lines are the same, because the input was the same.

Why not use SHA-256 for passwords? It is built to be **fast**, so an attacker can try a huge number of guesses every second. A **password hash** is built to be **slow on purpose** (and to use a lot of memory). One login costs a fraction of a second, which nobody notices. A guessing attack that needs billions of tries becomes very expensive.

### What a salt does

Two problems are left. If two users choose the same password, they would get the same hash, and an attacker could prepare a big table of the hashes of common passwords once and look every stolen hash up. A **[[salt]]** solves both. It is a random piece of text, made **fresh for every password**, and mixed in before hashing. It is stored **next to** the hash and it is **not** secret. Its job is only to make every hash different.

Here is a real run with Werkzeug, the library under Flask. It has two functions, and both come with Flask:

\`\`\`python
from werkzeug.security import generate_password_hash, check_password_hash

first = generate_password_hash("correct horse")
second = generate_password_hash("correct horse")
print(first)
print(second)
print(check_password_hash(first, "correct horse"))
print(check_password_hash(first, "correct horses"))
print(check_password_hash(second, "correct horse"))
\`\`\`

\`\`\`text
scrypt:32768:8:1$NjsQGup7KzRoitsZ$4d83ef7978efc1bccb99…ff209a
scrypt:32768:8:1$NEIgqbuDTe3QDED9$bdd76402e8ac8a30bcff…98dbe8
True
False
True
\`\`\`

(The real hashes are 162 characters long. The middle is cut out here with \`…\` so that they fit. Your output will look different every time, because the salt is random. That is the point.)

Same password, two different hashes, and both are accepted. This is how to read the stored string:

| Part | Example | Meaning |
|---|---|---|
| method | \`scrypt\` | the recipe that was used (Werkzeug's default) |
| settings | \`32768:8:1\` | how much work and memory the recipe needs. You do not have to understand these numbers |
| salt | \`NjsQGup7KzRoitsZ\` | the random text for this one password (16 characters) |
| hash | \`4d83ef79…\` | the answer of the recipe (128 characters) |

The parts are joined with \`:\` and \`$\`. The whole string is 162 characters, so the column that holds it must be long: this lesson uses \`db.String(255)\`.

**How \`check_password_hash(stored, typed)\` works:** it reads the method and the salt out of the stored string, runs the same recipe on the typed password with that salt, and compares the result with the stored hash. This is also why you can **never** hash again and compare with \`==\` yourself: a new hash gets a new salt, so it never matches. (One of the common mistakes below shows exactly that.)

### What the session cookie holds

You met the [[session|session]] in lesson [4.7](#/lesson/m4-7): Flask keeps a small dictionary about one visitor in a signed [[cookie|cookie]]. When someone logs in, the app puts **their user id** in it. This is the real header from a login of the finished app:

\`\`\`text
Set-Cookie: session=eyJfZmxhc2hlcyI6W3siIHQiOlsic3VjY2VzcyIs…; HttpOnly; Path=/
\`\`\`

The cookie has three parts, joined with dots: the **content**, a **time stamp**, and a **signature**. Decoded, the content of that cookie is:

\`\`\`text
{"_flashes":[{" t":["success","Welcome back, ada!"]}],"user_id":1}
\`\`\`

Three things follow from this. They are the most important security facts of the lesson:

- **Signed, not encrypted.** Anyone who gets the cookie can **read** it (you read it a moment ago). So never put a password, a hash, or any other secret in the session. The user id is a number, and that is all the app needs.
- **Signed means it cannot be changed.** The signature is worked out from the content and from your [[secret key|secret key]]. If someone edits the content (say, \`user_id\` from 1 to 2), the signature no longer fits and Flask ignores the cookie: the visitor counts as logged out.
- **The key is everything.** Anyone who knows the secret key can sign a cookie that says \`"user_id": 1\` and be logged in as user 1, **without any password**. This is why the placeholder key \`"dev-only-change-me"\` is fine on your own computer and dangerous on a public site. Lesson 7.5 shows how to set a real one.

Two honest limits. A **copy** of a cookie stolen from someone's browser still works, because the server keeps no list of valid cookies. (Logging out clears the cookie in *your* browser.) That is one reason to use HTTPS on a real site (lesson 7.5). And \`HttpOnly\` in the header means that JavaScript on the page cannot read the cookie, which Flask sets for you.

### The plan

Plan first. Every project starts with three short tables. This is the blog's plan.

**Features**

| Feature | Who may use it |
|---|---|
| read the list of posts and each post | everyone |
| create an account (register) | everyone |
| log in and log out | everyone |
| write a post | logged-in users |
| edit or delete a post | **only the author of that post** |

**Models.** Two tables, joined by a [[one-to-many|one-to-many]] link: **one user has many posts**, and every post has exactly one author.

| Model (table) | Columns | Notes |
|---|---|---|
| \`User\` (\`user\`) | \`id\`, \`username\` (unique), \`password_hash\` | one row per person. **No password column** |
| \`Post\` (\`post\`) | \`id\`, \`title\`, \`body\`, \`user_id\` | \`user_id\` is a [[foreign key|foreign key]] that points to \`user.id\`. It lives in the "many" table |

**Routes**, with who may use each one:

| Address | Methods | Who may use it | What it does |
|---|---|---|---|
| \`/\` | GET | everyone | lists the posts, newest first |
| \`/post/<id>\` | GET | everyone | shows one post (Edit and Delete only for its author) |
| \`/register\` | GET, POST | everyone | creates an account |
| \`/login\` | GET, POST | everyone | logs in |
| \`/logout\` | POST | everyone | clears your own session |
| \`/new\` | GET, POST | logged-in users | writes a post |
| \`/post/<id>/edit\` | GET, POST | the author | changes a post |
| \`/post/<id>/delete\` | POST | the author | deletes a post |

Changes (\`register\`, \`login\`, \`logout\`, \`new\`, \`edit\`, \`delete\`) are **POST**, followed by a redirect, as in lesson 5.5.

**The finished project folder:**

\`\`\`text
blog/
├── app.py                   <- models, helpers, and all the routes
├── templates/
│   ├── base.html            <- page frame, navigation, messages
│   ├── index.html           <- the list of posts
│   ├── post.html            <- one post
│   ├── post_form.html       <- the form for writing AND editing
│   ├── register.html
│   ├── login.html
│   └── error.html           <- the 403 and 404 pages
├── static/
│   └── style.css
└── instance/
    └── blog.db              <- created automatically
\`\`\`

**The build plan**, in five steps. After each one the app runs:

1. Set up, the two models, and a **public** list of sample posts.
2. **Register**: check the input, hash the password, save the user.
3. **Log in and log out**: the session, a \`current_user()\` helper, and the user's name in the navigation.
4. **Write posts**, only when logged in.
5. **Edit and delete**, only for your own posts, with a \`403\` page. This is the finished app.

Work through the sections below in order, and run each step in the practice area before you read the next one.`,
  sections: [
    {
      h: "Set up the project (once)",
      md: `Do this once. You need Python, a [[virtual environment|virtual environment]], and two packages (lessons [1.5](#/lesson/m1-5), [1.6](#/lesson/m1-6), and [5.4](#/lesson/m5-4)). Make a new empty folder called \`blog\`, open a terminal in it, and follow the tab for your system. The practice area in this page needs none of this, but you will want the real thing on your own computer.

Werkzeug, which has the password functions, is installed together with Flask. You do not have to install it.`,
      tabs: [
        { label: "Windows", md: `\`\`\`terminal
$ mkdir blog
$ cd blog
$ python -m venv .venv
$ .venv\\Scripts\\Activate.ps1
(.venv) $ python -m pip install flask flask-sqlalchemy
\`\`\`

- \`mkdir blog\` makes a new folder. \`cd blog\` moves into it.
- \`python -m venv .venv\`: \`-m\` means "run a module that comes with Python as a program". The module is \`venv\`, which makes a virtual environment. \`.venv\` is the name of the folder it creates.
- \`.venv\\Scripts\\Activate.ps1\` switches the environment on. The prompt then starts with \`(.venv)\`. If PowerShell refuses to run the script, lesson [1.5](#/lesson/m1-5) shows the fix.
- \`python -m pip install flask flask-sqlalchemy\`: \`-m pip\` runs the pip that belongs to **this** Python. The two names after \`install\` are the packages to download.

Later you will start the app from this folder with:

\`\`\`terminal
(.venv) $ flask --app app run --debug
\`\`\`

- \`--app app\` tells Flask where your app is: in the file \`app.py\`.
- \`run\` starts the development server.
- \`--debug\` switches on debug mode: the server restarts when you save a file, and errors show a detailed page. Use it only on your own computer, never on a public site.
- Press \`Ctrl+C\` in the terminal to stop the server.` },
        { label: "macOS and Linux", md: `\`\`\`terminal
$ mkdir blog
$ cd blog
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install flask flask-sqlalchemy
\`\`\`

- \`mkdir blog\` makes a new folder. \`cd blog\` moves into it.
- \`python3 -m venv .venv\`: \`-m\` means "run a module that comes with Python as a program". The module is \`venv\`, which makes a virtual environment. \`.venv\` is the name of the folder it creates.
- \`source .venv/bin/activate\` switches the environment on. The prompt then starts with \`(.venv)\`. Inside it, plain \`python\` works.
- \`python -m pip install flask flask-sqlalchemy\`: \`-m pip\` runs the pip that belongs to **this** Python. The two names after \`install\` are the packages to download.

Later you will start the app from this folder with:

\`\`\`terminal
(.venv) $ flask --app app run --debug
\`\`\`

- \`--app app\` tells Flask where your app is: in the file \`app.py\`.
- \`run\` starts the development server.
- \`--debug\` switches on debug mode: the server restarts when you save a file, and errors show a detailed page. Use it only on your own computer, never on a public site.
- Press \`Ctrl+C\` in the terminal to stop the server.` }
      ]
    },    {
      h: "Step 1: set up, the models, and a public list of posts",
      md: `**New in this step:** the two models, some sample data, and two pages anyone can read. There is no login yet. This step has the same shape as lessons 5.4 and 5.5, so most of it should look familiar.

### The two models

\`\`\`python
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")
\`\`\`

- The column is called \`password_hash\`, **not** \`password\`. The name is a reminder to everybody who reads the code: this is never the password itself.
- \`String(255)\` leaves plenty of room. A scrypt hash is 162 characters, and a short column would not fit one. (SQLite does not enforce the length, but other databases do.)
- \`unique=True\` makes the database refuse two users with the same name.

\`Post\` has a \`user_id\` column with a \`ForeignKey("user.id")\`. Together with \`db.relationship\` on both sides (lesson 5.4), you can write \`post.author.username\` and \`user.posts\`.

### Sample data

On the first start the app makes one sample user, **ada**, with the password \`sample-password\`, and two posts by her. Look at how her password goes in:

\`\`\`python
ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
\`\`\`

The hash is made **before** the user object is created, and the plain password is not kept anywhere. Hashing is slow on purpose and takes a noticeable moment, so the app makes only one sample user. (Nobody can log in as ada yet. That comes in step 3.)

### The pages

The list shows each post's title and author, newest first. The post page shows the whole text. This is the part to read twice:

\`\`\`html
<div class="post-body">{{ post.body }}</div>
\`\`\`

Jinja2 **escapes** \`{{ ... }}\` (lesson 4.4), so if an author writes \`<script>\` in a post, the page shows those characters as text and does not run them. The CSS rule \`white-space: pre-wrap\` keeps the author's line breaks. Both together are the safe way to show text that visitors typed. The filter \`|safe\` switches the escaping **off**, and you must never use it on text that a visitor wrote.

:::note Every press of Run app starts fresh
In the practice area, each press of **Run app** rewrites the files, makes a new empty database, and logs everybody out. So the sample user and the two sample posts are created again each time, and the start takes a moment because of the password hash. On your own computer the database file \`instance/blog.db\` stays between runs, so users and posts you add are still there tomorrow.
:::

### The files of this step

The code of \`app.py\` is below. These are the other files. Make the folders \`templates\` and \`static\` next to \`app.py\` and save each file with the name shown.

**\`templates/base.html\`**

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
  </nav>

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

**\`templates/index.html\`**

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by {{ post.author.username }}</p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
\`\`\`

**\`templates/post.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
\`\`\`

**\`templates/error.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
\`\`\`

**\`static/style.css\`**

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}
\`\`\`

### Check that it works

Press **Run app** in the fold-out below the code (or start the app on your own computer). Then check:

1. The home page shows **Latest posts** with two posts by \`ada\`, the newest first.
2. Click a post: you see its title, \`by ada\`, and the text. The blank line in the first post is kept.
3. Type \`/post/99\` in the address bar of the practice browser: you get the **Page not found** page, and the server log says \`404\`.
4. Type \`/register\`: there is no such page yet, so you get the 404 page again. That is correct for now.`,
      code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    body = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
        db.session.add(ada)
        db.session.add_all([
            Post(title="Welcome to the blog",
                 body="This blog grows one small step at a time.\\n\\nThe first step is a list of posts.",
                 author=ada),
            Post(title="Why small steps work",
                 body="Build one thing. Test it. Then build the next thing.",
                 author=ada),
        ])
        db.session.commit()


@app.route("/")
def index():
    query = db.select(Post).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("index.html", posts=posts)


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    return render_template("post.html", post=post)


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The post may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
  </nav>

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/index.html": `{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by {{ post.author.username }}</p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
`,
      "templates/post.html": `{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}
`
    },
    requests: [
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Latest posts", "Welcome to the blog", "Why small steps work", "by ada"]}},
      {"method": "GET", "path": "/post/1", "expect": {"status": 200, "contains": ["Welcome to the blog", "The first step is a list of posts."]}},
      {"method": "GET", "path": "/post/99", "expect": {"status": 404, "contains": ["Page not found", "Back to all posts"]}}
    ],
    notes: {
      1: ["Imports `Flask` and `render_template`.", "This step only shows pages, so these two are enough. Later steps add more tools to this line."],
      2: ["Imports the `SQLAlchemy` class.", "It becomes the `db` object (lesson 5.4)."],
      3: ["Imports `generate_password_hash`.", "Werkzeug is the library Flask is built on, so it is already installed. This function turns a password into a password hash."],
      5: ["Creates the app.", "Everything attaches to it."],
      6: ["Points the database at `blog.db` in the instance folder.", "The setting has to exist before `SQLAlchemy(app)`."],
      8: ["Creates the `db` object.", "Models, queries and the session all hang off it."],
      11: ["The model `User`, in the table `user`.", "One object of this class is one person with an account."],
      12: ["The primary key.", "The database numbers the users 1, 2, 3. The session stores this number."],
      13: ["The username: up to 30 characters, required, and **unique**.", "`unique=True` makes the database refuse two users with the same name. It is the last line of defence. The route also checks first, to give a friendly message."],
      14: ["The column for the password hash: up to 255 characters, required.", "A scrypt hash is 162 characters long, so a short column would not fit. The column is named `password_hash` so that nobody mistakes it for the password."],
      15: ["`user.posts` is the list of this user's posts.", "Not a column: a Python-only link (lesson 5.4). It matches `author` on `Post`."],
      18: ["The model `Post`, in the table `post`.", "The \"many\" side: many posts belong to one user."],
      19: ["The primary key.", "It goes into the address `/post/<id>`."],
      20: ["The title: up to 100 characters, required.", "`nullable=False` is the last line of defence. The routes check first."],
      21: ["The text of the post, of any length.", "`db.Text` has no length limit in the database. The route sets its own limit."],
      22: ["The **foreign key**: the `id` of the user who wrote the post.", "This real column is the link. It is stored in the \"many\" table, so each post knows its one author."],
      23: ["`post.author` is the `User` object who wrote the post.", "Matches `posts` on `User`. The templates print `post.author.username`."],
      26: ["Opens an application context for start-up code.", "Code outside a request needs one to use the database."],
      27: ["Creates the `user` and `post` tables if they are missing.", "It never touches existing data."],
      28: ["Runs the next lines only when there are no users yet.", "`.first()` gives a row, or `None` for an empty table. This adds the sample data once."],
      29: ["Makes the sample user `ada`. Her password is hashed here, with `generate_password_hash`.", "Never store the plain password. Her sample password is `sample-password`. Hashing takes a moment, so the app makes only one sample user."],
      30: ["Puts `ada` in the session.", "Nothing is in the database until the commit."],
      31: ["Adds two posts in one go.", "Each post gets `author=ada`, so SQLAlchemy fills `user_id` for you."],
      32: ["The first sample post.", "The `\\n\\n` in the text is a blank line. The page keeps it (see `white-space: pre-wrap` in the CSS)."],
      33: ["The text of the first post.", "Two short paragraphs."],
      34: ["Links the post to `ada`.", "You give an object, not a number."],
      35: ["The second sample post.", "So the list has something to show."],
      36: ["The text of the second post.", "One line."],
      37: ["Links this post to `ada` too.", "One user, many posts."],
      38: ["Ends the list of posts.", "The list is complete, and `add_all` adds both posts."],
      39: ["Commits: the user and both posts are written.", "Without it, they would be thrown away."],
      42: ["Registers the home page, GET only.", "Everyone may read the list. No login is needed."],
      43: ["Defines the view function `index()`.", "Its name is the endpoint for `url_for(\"index\")`."],
      44: ["Builds the question: all posts, newest first.", "The newest post has the highest `id`."],
      45: ["Runs it and collects the `Post` objects in a list.", "`.all()` gives a real list, which `{% for %}` and `{% else %}` can use."],
      46: ["Renders the list page.", "The template loops over `posts`."],
      49: ["Registers the page for one post, GET only.", "Everyone may read a post."],
      50: ["Defines the view function.", "The number from the address arrives as `post_id`."],
      51: ["Finds the post, or answers 404.", "The first line of every route that has an id (lesson 5.5)."],
      52: ["Renders one post.", "The template prints the title, the author, and the text."],
      55: ["Registers a handler for `404`.", "It also runs for `get_or_404` failures."],
      56: ["Defines the handler.", "Its name is the endpoint for `url_for(\"page_not_found\")`."],
      57: ["Stores the message text.", "The page `error.html` shows this message."],
      58: ["Renders the error page with status `404`.", "The `, 404` keeps the status honest (lesson 4.7)."],
      61: ["Runs only when you start the file with `python app.py`.", "The usual guard."],
      62: ["Starts the development server with debug mode on.", "For your own computer only. The practice area skips this line."]
    }
  }
    },    {
      h: "Step 2: register, and store a hash",
      md: `**New in this step:** a registration form that checks the input, stores a **hash**, and saves the user. The app also gets a \`secret_key\`, because it now uses \`flash()\`.

### What changed in \`app.py\`

- \`import os\`, and **\`app.secret_key = ...\`**. \`flash()\` keeps its message in the session (lesson 4.7), and the session needs a key. The placeholder \`"dev-only-change-me"\` is fine while you learn. On a public site it would be dangerous, because **anyone who knows the key can forge a login cookie**. You will set a real key from the environment in lesson 7.5.
- **\`check_registration()\`** collects every problem in a list, as in lesson 4.6.
- **\`register()\`** shows the form on GET. On POST it reads the fields, checks them, hashes the password, saves the user, flashes a message, and redirects.

### The rules, and why

| Rule | Why |
|---|---|
| username: 3 to 30 characters | matches the column, and avoids empty names |
| username: only plain letters, digits, and \`_\` | \`ch.isascii()\` stops look-alike letters from other alphabets, which could be used to copy someone's name |
| username: lowercase, and not taken | \`.lower()\` makes \`Ada\` and \`ada\` one account, so nobody can pose as someone else with a capital letter |
| password: 8 to 128 characters | short passwords are easy to guess. The upper limit stops anybody from sending megabytes of text as a "password" |
| the two password boxes must match | a typo in a hidden box would lock the new user out |

Four details are easy to miss:

1. The password is read as typed, with **no \`.strip()\`**. Spaces may be part of a password.
2. When the form is shown again after a problem, the app sends back the **username** only. The password boxes come back **empty**, and the template has no \`value=\` on them. The visitor types the password again, and it is never put back into a page.
3. The password input is \`type="password"\`, so the browser shows dots instead of letters.
4. The column is \`unique=True\`, **and** the code checks first. The check gives a friendly message. The column is the last line of defence: if two people register the same name at the very same moment, the second save would raise an error. A real site would catch it. This one keeps the code short.

The line that matters most is this one:

\`\`\`python
user = User(username=username, password_hash=generate_password_hash(password))
\`\`\`

\`generate_password_hash(password)\` makes a new salt, runs scrypt, and returns the string you saw in the explanation. Only that string is saved.

:::note Where does the user go after registering?
This step flashes "Your account is ready" and redirects to the home page. There is no login page yet. In step 3 the redirect will change to the login page.
:::

### The files of this step

\`index.html\`, \`post.html\`, and \`error.html\` are the same as in step 1. These two changed or are new:

**\`templates/base.html\`**

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <a href="{{ url_for('register') }}">Register</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

\`base.html\` now shows flash messages and an \`errors\` list. \`errors\` is a list that the form pages pass in. Pages that do not pass one (such as the home page) show no box, because Jinja treats a missing variable as empty and \`{% if errors %}\` is then false.

**\`templates/register.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>
{% endblock %}
\`\`\`

\`autocomplete="new-password"\` helps password managers. The CSS changed too, with styles for forms, buttons, and messages:

**\`static/style.css\`**

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  margin-right: 1rem;
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
\`\`\`

### Check that it works

1. Open \`/register\`. Press the button with empty boxes: you see problems in a red box.
2. Try the username \`ada\`: **That username is already taken.**
3. Try different passwords in the two boxes: **The two passwords do not match.**, and your username is still in its box.
4. Register \`grace\` with the password \`correct-horse\` (twice). You land on the home page with a green message.
5. Register \`GRACE\` again: it is taken, because names are lowercase.

In the practice area the log shows the form values, passwords included, **for teaching only**. A real server must never write passwords to a log.

### Look inside the database (on your own computer)

Does the database really hold only hashes? Save this as \`show_users.py\` in the \`blog\` folder (not inside \`templates\`), register a user, and run it with \`python show_users.py\`:

\`\`\`python
import sqlite3

connection = sqlite3.connect("instance/blog.db")
for username, password_hash in connection.execute("SELECT username, password_hash FROM user"):
    print(username, password_hash)
connection.close()
\`\`\`

It lists every user with the value of the \`password_hash\` column. This is a real run after registering \`grace\` (the middle of each hash is cut out here):

\`\`\`text
ada scrypt:32768:8:1$IkJFeJMaOQwhi650$3022d61bb314…
grace scrypt:32768:8:1$dhbhAI4wtRwVypcI$5c019956a1cf…
\`\`\`

Nobody who reads this file can learn \`sample-password\` or \`correct-horse\` from it.`,
      code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    body = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
        db.session.add(ada)
        db.session.add_all([
            Post(title="Welcome to the blog",
                 body="This blog grows one small step at a time.\\n\\nThe first step is a list of posts.",
                 author=ada),
            Post(title="Why small steps work",
                 body="Build one thing. Test it. Then build the next thing.",
                 author=ada),
        ])
        db.session.commit()


def check_registration(username, password, confirm):
    errors = []
    if len(username) < 3 or len(username) > 30:
        errors.append("The username needs 3 to 30 characters.")
    elif not all(ch.isascii() and (ch.isalnum() or ch == "_") for ch in username):
        errors.append("Use only letters, digits, and underscores in the username.")
    else:
        query = db.select(User).where(User.username == username)
        if db.session.execute(query).first() is not None:
            errors.append("That username is already taken.")

    if len(password) < 8:
        errors.append("The password needs at least 8 characters.")
    elif len(password) > 128:
        errors.append("The password can have at most 128 characters.")
    elif password != confirm:
        errors.append("The two passwords do not match.")
    return errors


@app.route("/")
def index():
    query = db.select(Post).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("index.html", posts=posts)


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    return render_template("post.html", post=post)


@app.route("/register", methods=["GET", "POST"])
def register():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        confirm = request.form.get("confirm", "")
        errors = check_registration(username, password, confirm)

        if not errors:
            user = User(username=username, password_hash=generate_password_hash(password))
            db.session.add(user)
            db.session.commit()
            flash("Your account is ready. Logging in comes in the next step.", "success")
            return redirect(url_for("index"))

    return render_template("register.html", username=username, errors=errors)


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The post may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <a href="{{ url_for('register') }}">Register</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/index.html": `{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by {{ post.author.username }}</p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
`,
      "templates/post.html": `{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/register.html": `{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  margin-right: 1rem;
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      {"method": "GET", "path": "/register", "expect": {"status": 200, "contains": ["Create an account", "type=\"password\"", "Password again"]}},
      {"method": "POST", "path": "/register", "expect": {"status": 200, "contains": "That username is already taken."}, "data": {"username": "ada", "password": "long-enough-pw", "confirm": "long-enough-pw"}},
      {"method": "POST", "path": "/register", "expect": {"status": 200, "contains": ["The username needs 3 to 30 characters.", "at least 8 characters"]}, "data": {"username": "a!", "password": "short", "confirm": "short"}},
      {"method": "POST", "path": "/register", "expect": {"status": 200, "contains": "Use only letters, digits, and underscores"}, "data": {"username": "bad name", "password": "long-enough-pw", "confirm": "long-enough-pw"}},
      {"method": "POST", "path": "/register", "expect": {"status": 200, "contains": ["The two passwords do not match.", "value=\"grace\""]}, "data": {"username": "grace", "password": "long-enough-pw", "confirm": "something-else"}},
      {"method": "POST", "path": "/register", "expect": {"status": 302, "location": "/"}, "data": {"username": "Grace", "password": "correct-horse", "confirm": "correct-horse"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Your account is ready.", "class=\"flash success\""]}},
      {"method": "POST", "path": "/register", "expect": {"status": 200, "contains": "That username is already taken."}, "data": {"username": "GRACE", "password": "correct-horse", "confirm": "correct-horse"}}
    ],
    notes: {
      1: ["Imports Python's `os` module.", "Needed for `os.environ`, which reads the secret key from the environment (lesson 4.7)."],
      3: ["Adds `flash`, `redirect`, `request`, and `url_for`.", "The register form reads the form (`request`), shows a one-time message (`flash`), and redirects."],
      8: ["Sets the secret key from the environment, with a placeholder.", "Flash messages and the login both travel in the signed session cookie, which needs a key. The placeholder is for learning only: on a public site anyone who knows the key can forge a login cookie (lesson 7.5 sets a real one)."],
      45: ["A helper that checks the three registration fields and returns a list of problems.", "Rules in one place, as in lesson 4.6."],
      46: ["Starts an empty list of problems.", "An empty list at the end means all good."],
      47: ["The username must be 3 to 30 characters long.", "It matches the `String(30)` column."],
      48: ["Adds a friendly message.", "It says what to do."],
      49: ["Checks every character: only plain letters, digits, and underscores.", "`ch.isascii()` rules out look-alike letters from other alphabets, so nobody can use them to imitate someone else's name. `all(...)` is true when every character passes."],
      50: ["Adds the message for that rule.", "A short, friendly message that says what to fix."],
      51: ["The name has a good shape, so now check that it is free.", "This is a database question, so it comes last."],
      52: ["Builds the question: the user with this username.", "Names are stored in lowercase (see the route), so the comparison is exact."],
      53: ["Runs it. A row means the name is taken.", "`.first()` is `None` when nothing matched."],
      54: ["Adds the message for a taken name.", "A sign-up form must say this, or the visitor cannot choose another name."],
      56: ["The password must have at least 8 characters.", "Longer passwords are harder to guess. Eight is a common minimum."],
      57: ["Adds the message.", "A short, friendly message that says what to fix."],
      58: ["The password must not be huge.", "A limit stops anybody from sending megabytes of text as a \"password\". 128 characters is plenty for a real one."],
      59: ["Adds the message.", "A short, friendly message that says what to fix."],
      60: ["The two typed passwords must be equal.", "A typo in a hidden password box would lock the new user out."],
      61: ["Adds the message.", "It does not say what the passwords were."],
      62: ["Returns the list.", "The caller checks `if not errors`."],
      78: ["Registers `/register` for GET and POST.", "GET shows the empty form. POST receives it."],
      79: ["Defines the view function `register()`.", "Its name is the endpoint for `url_for(\"register\")`."],
      80: ["The form starts with an empty username.", "The form shows this variable again if there are problems."],
      81: ["An empty list of errors.", "A first visit has none."],
      83: ["Runs the block only for a POST.", "A GET only shows the form."],
      84: ["Reads the username, removes extra spaces, and makes it lowercase.", "Lowercase means `Ada` and `ada` are the same account. The key matches `name=\"username\"`."],
      85: ["Reads the password **as typed**.", "No `.strip()`: spaces can be part of a password."],
      86: ["Reads the second password box.", "It must match the first."],
      87: ["Runs the checks.", "Nothing is saved when the list is not empty."],
      89: ["If there are no problems...", "`not errors` is true only for an empty list: all is fine."],
      90: ["Makes the user. The column gets the **hash**, never the password.", "`generate_password_hash` adds a random salt and runs scrypt. The password itself is not kept anywhere."],
      91: ["Puts the user in the session.", "Nothing reaches the database until the commit."],
      92: ["Commits: the `INSERT` runs.", "If two people register the same name at the same moment, `unique=True` makes the second commit fail. A real site would catch that error."],
      93: ["Stores a one-time success message.", "There is no login page yet, so this step sends the visitor to the home page."],
      94: ["Redirects to the home page.", "Post/Redirect/Get (lesson 4.7): a refresh cannot register twice."],
      96: ["Shows the form (a GET, or a POST with problems).", "Only the **username** goes back into the form. The password boxes are always empty."]
    }
  }
    },    {
      h: "Step 3: log in and log out",
      md: `**New in this step:** logging in and out. Three new ideas: the **session**, a **\`current_user()\` helper**, and a **context processor**.

### Logging in means: put the user's id in the session

\`\`\`python
session.clear()
session["user_id"] = user.id
\`\`\`

That is all a login is. From now on the browser sends the cookie with every request, and Flask hands the app the same dictionary again. To know who is logged in, the app reads \`session["user_id"]\` and loads that user. Only the **id** goes in the session. It is a number, and the cookie can be read (see the explanation above).

\`session.clear()\` comes first, so the new login starts from a clean session.

### The \`current_user()\` helper

\`\`\`python
def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)
\`\`\`

Many routes and templates need to know who is logged in, so the answer lives in one function. It gives back a \`User\` object, or \`None\` when nobody is logged in. Two small choices:

- \`session.get("user_id")\` returns \`None\` when the key is missing. \`session["user_id"]\` would raise a \`KeyError\` for every visitor who is not logged in.
- \`db.session.get(User, user_id)\` returns \`None\` when no such user exists. So a cookie that names a **deleted** user counts as "nobody", and the app does not crash (one of the common mistakes below).

### A context processor: the name in every page

The navigation must say "Signed in as ..." on **every** page, so every template needs the user. You could pass \`current_user=current_user()\` in every \`render_template(...)\` call, but one forgotten call would break a page. A **[[context processor|context processor]]** does it once for all:

\`\`\`python
@app.context_processor
def add_current_user():
    return {"current_user": current_user()}
\`\`\`

Flask calls the function whenever it renders a template and adds the dictionary it returns to the template's variables. In a template, \`current_user\` is now either a \`User\` object or \`None\`, and \`{% if current_user %}\` means "someone is logged in". (The function and the template variable have the same name, but they are two different things: the variable holds the **answer** of the function.)

### The login route, line by line

\`\`\`python
if user is None or not check_password_hash(user.password_hash, password):
    errors.append("Wrong username or password.")
\`\`\`

- \`check_password_hash(stored_hash, typed_password)\`: the **stored hash comes first**. If you swap them, the function does not crash. It only returns \`False\`, and every login fails. (Check this when a correct password is "wrong".)
- **One message for both problems.** The page says "Wrong username or password." whether the name does not exist or the password is wrong. If the messages were different, anybody could use the login form to find out which usernames exist. Giving away less is the safer habit.
- Because of \`or\`, Python stops when \`user is None\`, so the hash check runs only for real users.

### Logging out is a POST

\`\`\`python
@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
\`\`\`

Logging out changes something, so it follows the rule of lesson 5.5: **changes are POST**. If it were a link, any page or robot that loads the address would log you out. The navigation has a small form with a button instead.

:::note Real projects often use Flask-Login
A package called **Flask-Login** does the work of \`current_user()\`, login, and logout for you, and many real Flask projects use it (often together with Flask-WTF for forms and CSRF tokens). This lesson does it by hand so that you can see what happens: there is no magic, only a number in a signed cookie. When you later use Flask-Login, you will recognize every part.
:::

### The files of this step

\`index.html\`, \`post.html\`, and \`error.html\` are unchanged. \`base.html\`, \`register.html\`, and \`style.css\` changed, and \`login.html\` is new.

**\`templates/base.html\`**

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <span class="spacer"></span>
    {% if current_user %}
    <span class="who">Signed in as <strong>{{ current_user.username }}</strong></span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

**\`templates/register.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>

<p>Already registered? <a href="{{ url_for('login') }}">Log in</a>.</p>
{% endblock %}
\`\`\`

**\`templates/login.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>

<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">

  <button type="submit">Log in</button>
</form>

<p>No account yet? <a href="{{ url_for('register') }}">Register</a>.</p>
{% endblock %}
\`\`\`

The CSS got styles for the navigation bar and the small log-out button:

**\`static/style.css\`**

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
\`\`\`

### Check that it works

1. The navigation shows **Register** and **Log in**.
2. Log in as \`ada\` with \`sample-password\`. You land on the home page with "Welcome back, ada!", and the navigation now says **Signed in as ada** with a **Log out** button.
3. Press **Log out**: a blue message, and **Register** and **Log in** are back.
4. Try \`ada\` with a wrong password, and then a name that does not exist. Both give exactly the same message.
5. Register a new user. This time you land on the login page, with your green message.

On your own computer, you can see the cookie: open your browser's [[devtools]] and look at the cookies of the site (the tab is called **Application** in Chrome and Edge, and **Storage** in Firefox). Log in and out and watch the \`session\` cookie change.`,
      code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    body = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
        db.session.add(ada)
        db.session.add_all([
            Post(title="Welcome to the blog",
                 body="This blog grows one small step at a time.\\n\\nThe first step is a list of posts.",
                 author=ada),
            Post(title="Why small steps work",
                 body="Build one thing. Test it. Then build the next thing.",
                 author=ada),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_current_user():
    return {"current_user": current_user()}


def check_registration(username, password, confirm):
    errors = []
    if len(username) < 3 or len(username) > 30:
        errors.append("The username needs 3 to 30 characters.")
    elif not all(ch.isascii() and (ch.isalnum() or ch == "_") for ch in username):
        errors.append("Use only letters, digits, and underscores in the username.")
    else:
        query = db.select(User).where(User.username == username)
        if db.session.execute(query).first() is not None:
            errors.append("That username is already taken.")

    if len(password) < 8:
        errors.append("The password needs at least 8 characters.")
    elif len(password) > 128:
        errors.append("The password can have at most 128 characters.")
    elif password != confirm:
        errors.append("The two passwords do not match.")
    return errors


@app.route("/")
def index():
    query = db.select(Post).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("index.html", posts=posts)


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    return render_template("post.html", post=post)


@app.route("/register", methods=["GET", "POST"])
def register():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        confirm = request.form.get("confirm", "")
        errors = check_registration(username, password, confirm)

        if not errors:
            user = User(username=username, password_hash=generate_password_hash(password))
            db.session.add(user)
            db.session.commit()
            flash("Your account is ready. Please log in.", "success")
            return redirect(url_for("login"))

    return render_template("register.html", username=username, errors=errors)


@app.route("/login", methods=["GET", "POST"])
def login():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        query = db.select(User).where(User.username == username)
        user = db.session.execute(query).scalars().first()

        if user is None or not check_password_hash(user.password_hash, password):
            errors.append("Wrong username or password.")
        else:
            session.clear()
            session["user_id"] = user.id
            flash(f"Welcome back, {user.username}!", "success")
            return redirect(url_for("index"))

    return render_template("login.html", username=username, errors=errors)


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You are logged out.", "info")
    return redirect(url_for("index"))


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The post may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <span class="spacer"></span>
    {% if current_user %}
    <span class="who">Signed in as <strong>{{ current_user.username }}</strong></span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/index.html": `{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by {{ post.author.username }}</p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
`,
      "templates/login.html": `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>

<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">

  <button type="submit">Log in</button>
</form>

<p>No account yet? <a href="{{ url_for('register') }}">Register</a>.</p>
{% endblock %}
`,
      "templates/post.html": `{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/register.html": `{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>

<p>Already registered? <a href="{{ url_for('login') }}">Log in</a>.</p>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Register", "Log in"]}},
      {"method": "POST", "path": "/register", "expect": {"status": 302, "location": "/login"}, "data": {"username": "grace", "password": "correct-horse", "confirm": "correct-horse"}},
      {"method": "GET", "path": "/login", "expect": {"status": 200, "contains": ["Your account is ready. Please log in.", "type=\"password\""]}},
      {"method": "POST", "path": "/login", "expect": {"status": 200, "contains": ["Wrong username or password.", "value=\"grace\""]}, "data": {"username": "grace", "password": "wrong-password"}},
      {"method": "POST", "path": "/login", "expect": {"status": 200, "contains": "Wrong username or password."}, "data": {"username": "nobody", "password": "whatever-pw"}},
      {"method": "POST", "path": "/login", "expect": {"status": 302, "location": "/"}, "data": {"username": "Grace", "password": "correct-horse"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Welcome back, grace!", "Signed in as", "<strong>grace</strong>", "Log out"]}},
      {"method": "POST", "path": "/logout", "expect": {"status": 302, "location": "/"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["You are logged out.", "Log in", "Register"]}},
      {"method": "GET", "path": "/logout", "expect": {"status": 405}}
    ],
    notes: {
      3: ["Adds `session`.", "The session is where the app remembers who is logged in."],
      5: ["Adds `check_password_hash`.", "It checks a typed password against a stored hash. Login needs it."],
      45: ["A helper that answers: \"who is logged in right now?\" It returns a `User` object, or `None`.", "Many routes and templates need the answer, so it lives in one place."],
      46: ["Reads the user's id from the session.", "`.get()` gives `None` when nobody logged in. `session[\"user_id\"]` would raise a `KeyError`."],
      47: ["Nobody is logged in.", "A visitor who never logged in has no `user_id` in the cookie."],
      48: ["Answers \"nobody\".", "Callers test `if user is None`."],
      49: ["Loads the user from the database.", "It gives `None` when the user no longer exists, for example a deleted account. So an old cookie cannot log in a missing user."],
      52: ["Registers a **context processor**: a function whose answer is added to every template.", "Without it, every `render_template(...)` call would have to pass the user by hand, and one forgotten call would break the navigation."],
      53: ["The context processor. Flask calls it each time a template is rendered.", "The name is free. Only the dictionary it returns matters."],
      54: ["Makes the variable `current_user` available in every template.", "In templates, `{% if current_user %}` means \"someone is logged in\"."],
      111: ["Registers `/login` for GET and POST.", "Anyone may use it."],
      112: ["Defines the view function `login()`.", "Its name is the endpoint for `url_for(\"login\")`."],
      113: ["The form starts with an empty username.", "The form shows this variable, so it starts empty."],
      114: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      116: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      117: ["Reads the username in the same way as registration.", "Same cleaning, so the same name is found."],
      118: ["Reads the password as typed.", "No `.strip()`."],
      119: ["Builds the question: the user with this username.", "The `where` keeps only the row with this username."],
      120: ["Runs it and takes the first match, or `None`.", "`.first()` is `None` when nobody has that name."],
      122: ["Fails when there is no such user, **or** the password is wrong.", "`check_password_hash(stored_hash, typed_password)`: the **hash comes first**. `or` stops early, so with no user the hash check never runs."],
      123: ["One message for both problems.", "If the message said \"no such user\", an attacker could use the login page to find out which names exist."],
      124: ["The name and password are right.", "Only now is the login real."],
      125: ["Empties the session first.", "The new login starts from a clean slate. No old data is carried over."],
      126: ["**This is the login.** The user's id goes into the session.", "Only the id: a number. Never the password or the hash, because the cookie can be read."],
      127: ["Stores a one-time welcome message.", "Jinja escapes the name when it is shown."],
      128: ["Redirects to the home page.", "Post/Redirect/Get. The cookie travels with this response."],
      130: ["Shows the form (a GET, or a POST that failed).", "Status 200. Only the username is shown again."],
      133: ["Registers `/logout` for POST only.", "Logging out changes things, so it is a POST (lesson 5.5). A link could log you out when a robot or another site loads it."],
      134: ["Defines the view function.", "The navigation has a small form with a button."],
      135: ["Empties the session: the id is gone.", "Nobody is logged in any more."],
      136: ["Stores a one-time message.", "Added after the clear, so it survives."],
      137: ["Redirects to the home page.", "Post/Redirect/Get (lesson 4.7): a refresh cannot repeat the action."]
    }
  }
    },    {
      h: "Step 4: write posts, only when logged in",
      md: `**New in this step:** writing posts, and only for logged-in users. The new idea is the **login check at the top of a route**.

### The \`need_login()\` helper

\`\`\`python
def need_login():
    if current_user() is None:
        flash("Please log in first.", "info")
        return redirect(url_for("login"))
    return None
\`\`\`

Every route that needs a logged-in user starts with the same three lines:

\`\`\`python
denied = need_login()
if denied is not None:
    return denied
\`\`\`

Why does the helper **return** the redirect instead of doing something more clever? A helper function cannot make *the route* stop. Only a \`return\` inside the route can. So the helper gives back either a redirect (go to the login page) or \`None\` (everything is fine), and the route returns the redirect when there is one. Read it as: "if the helper says denied, send that answer and stop."

:::warn The check must be in every protected route
If you write the check for \`/new\` and forget it for another route, that route is open to everybody. The check is **not** automatic. This is the main reason why real projects use tools such as Flask-Login. For this small app, three lines at the top of each protected route keep everything visible.
:::

### The author comes from the session, never from the form

\`\`\`python
post = Post(title=title, body=body, author=user)
\`\`\`

\`user\` is the logged-in user from \`current_user()\`. The form has no author field. If the form had a hidden "user id" box, anybody could change its value and write posts in someone else's name (one of the common mistakes below). **Whatever the browser sends can be faked. Who is logged in is something only the session can tell you.**

### The files of this step

\`check_post()\` works like \`check_registration()\`. The edit page will use the same form later, so the template is general: the route sends the heading, the form's \`action\`, and the button text. \`base.html\` has one new link. \`post_form.html\` is new. The CSS is unchanged.

**\`templates/base.html\`**

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <span class="spacer"></span>
    {% if current_user %}
    <a href="{{ url_for('new_post') }}">Write a post</a>
    <span class="who">Signed in as <strong>{{ current_user.username }}</strong></span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

**\`templates/post_form.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

<form method="post" action="{{ action }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="body">Text</label>
  <textarea id="body" name="body" rows="8">{{ body }}</textarea>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
\`\`\`

### Check that it works

1. Log out. Type \`/new\` in the address bar: you land on the login page with the blue message "Please log in first."
2. Log in as \`ada\`. The navigation has a new link, **Write a post**.
3. Send the form empty: two problems in a red box. Fill it in with a title and some text (with a blank line in it) and publish.
4. You land on your new post, with a green message and \`by ada\`. The home page lists it first.
5. Log out and press the browser's back button to \`/new\`: the page may still be on screen (the browser kept it), but sending the form takes you to the login page, because the **server** checks again.

At this point every logged-in user can write posts, but nobody can change or delete one. Step 5 adds that, for the author only.`,
      code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    body = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
        db.session.add(ada)
        db.session.add_all([
            Post(title="Welcome to the blog",
                 body="This blog grows one small step at a time.\\n\\nThe first step is a list of posts.",
                 author=ada),
            Post(title="Why small steps work",
                 body="Build one thing. Test it. Then build the next thing.",
                 author=ada),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_current_user():
    return {"current_user": current_user()}


def need_login():
    if current_user() is None:
        flash("Please log in first.", "info")
        return redirect(url_for("login"))
    return None


def check_registration(username, password, confirm):
    errors = []
    if len(username) < 3 or len(username) > 30:
        errors.append("The username needs 3 to 30 characters.")
    elif not all(ch.isascii() and (ch.isalnum() or ch == "_") for ch in username):
        errors.append("Use only letters, digits, and underscores in the username.")
    else:
        query = db.select(User).where(User.username == username)
        if db.session.execute(query).first() is not None:
            errors.append("That username is already taken.")

    if len(password) < 8:
        errors.append("The password needs at least 8 characters.")
    elif len(password) > 128:
        errors.append("The password can have at most 128 characters.")
    elif password != confirm:
        errors.append("The two passwords do not match.")
    return errors


def check_post(title, body):
    errors = []
    if not title:
        errors.append("Please enter a title.")
    elif len(title) > 100:
        errors.append("The title can have at most 100 characters.")
    if not body:
        errors.append("Please write something in the post.")
    elif len(body) > 5000:
        errors.append("The post can have at most 5000 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Post).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("index.html", posts=posts)


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    return render_template("post.html", post=post)


@app.route("/register", methods=["GET", "POST"])
def register():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        confirm = request.form.get("confirm", "")
        errors = check_registration(username, password, confirm)

        if not errors:
            user = User(username=username, password_hash=generate_password_hash(password))
            db.session.add(user)
            db.session.commit()
            flash("Your account is ready. Please log in.", "success")
            return redirect(url_for("login"))

    return render_template("register.html", username=username, errors=errors)


@app.route("/login", methods=["GET", "POST"])
def login():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        query = db.select(User).where(User.username == username)
        user = db.session.execute(query).scalars().first()

        if user is None or not check_password_hash(user.password_hash, password):
            errors.append("Wrong username or password.")
        else:
            session.clear()
            session["user_id"] = user.id
            flash(f"Welcome back, {user.username}!", "success")
            return redirect(url_for("index"))

    return render_template("login.html", username=username, errors=errors)


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You are logged out.", "info")
    return redirect(url_for("index"))


@app.route("/new", methods=["GET", "POST"])
def new_post():
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    title = ""
    body = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        errors = check_post(title, body)

        if not errors:
            post = Post(title=title, body=body, author=user)
            db.session.add(post)
            db.session.commit()
            flash("Your post is published.", "success")
            return redirect(url_for("show_post", post_id=post.id))

    return render_template("post_form.html", heading="Write a post", action=url_for("new_post"),
                           button="Publish", title=title, body=body, errors=errors)


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The post may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <span class="spacer"></span>
    {% if current_user %}
    <a href="{{ url_for('new_post') }}">Write a post</a>
    <span class="who">Signed in as <strong>{{ current_user.username }}</strong></span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/index.html": `{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by {{ post.author.username }}</p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
`,
      "templates/login.html": `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>

<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">

  <button type="submit">Log in</button>
</form>

<p>No account yet? <a href="{{ url_for('register') }}">Register</a>.</p>
{% endblock %}
`,
      "templates/post.html": `{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/post_form.html": `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

<form method="post" action="{{ action }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="body">Text</label>
  <textarea id="body" name="body" rows="8">{{ body }}</textarea>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
      "templates/register.html": `{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>

<p>Already registered? <a href="{{ url_for('login') }}">Log in</a>.</p>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      {"method": "GET", "path": "/new", "expect": {"status": 302, "location": "/login"}},
      {"method": "GET", "path": "/login", "expect": {"status": 200, "contains": "Please log in first."}},
      {"method": "POST", "path": "/new", "expect": {"status": 302, "location": "/login"}, "data": {"title": "Sneaky", "body": "I am not logged in."}},
      {"method": "POST", "path": "/login", "expect": {"status": 302, "location": "/"}, "data": {"username": "ada", "password": "sample-password"}},
      {"method": "GET", "path": "/new", "expect": {"status": 200, "contains": ["Write a post", "Publish", "<textarea"]}},
      {"method": "POST", "path": "/new", "expect": {"status": 200, "contains": ["Please enter a title.", "Please write something in the post."]}, "data": {"title": "", "body": ""}},
      {"method": "POST", "path": "/new", "expect": {"status": 302, "location": "/post/3"}, "data": {"title": "My first post", "body": "Hello,\nworld!"}},
      {"method": "GET", "path": "/post/3", "expect": {"status": 200, "contains": ["Your post is published.", "My first post", "Hello,", "by ada"]}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["My first post", "Write a post"]}}
    ],
    notes: {
      57: ["A small helper for routes that need a logged-in user.", "It returns a redirect when nobody is logged in, and `None` when all is well. Each route calls it first."],
      58: ["Nobody is logged in.", "The visitor must log in first."],
      59: ["Stores a one-time message.", "The login page shows it, so the visitor knows why they landed there."],
      60: ["Builds a redirect to the login page.", "The helper only **builds** the redirect. The route must return it (see below)."],
      61: ["Everything is fine: no redirect.", "`None` means \"carry on\"."],
      84: ["A helper that checks the title and the text of a post.", "Create and edit use the same rules."],
      85: ["Starts an empty list of problems.", "An empty list at the end means there were no problems."],
      86: ["The title is required.", "An empty string counts as false."],
      87: ["Adds a friendly message.", "A short, friendly message that says what to fix."],
      88: ["The title must not be too long.", "It matches the `String(100)` column."],
      89: ["Adds the message.", "A short, friendly message that says what to fix."],
      90: ["The post must have some text.", "A post without text would be an empty page."],
      91: ["Adds the message.", "A short, friendly message that says what to fix."],
      92: ["The text must not be endless.", "Our own limit. The database column has none."],
      93: ["Adds the message.", "A short, friendly message that says what to fix."],
      94: ["Returns the list.", "An empty list means the post is fine."],
      160: ["Registers `/new` for GET and POST.", "Only logged-in users may use it. The route checks that itself."],
      161: ["Defines the view function `new_post()`.", "Its name is the endpoint for `url_for(\"new_post\")`."],
      162: ["Calls the helper first.", "It gives back a redirect, or `None`."],
      163: ["If the helper gave back a redirect...", "The check must be in the route that is being protected."],
      164: ["...return it, and stop.", "A helper cannot `return` for the route. The route has to do it. Forgetting this line would let the code below run for a stranger."],
      166: ["Gets the logged-in user.", "Now it is certain that this is a `User`, not `None`."],
      167: ["The form starts with an empty title...", "The form shows this variable, so it starts empty."],
      168: ["...and an empty text.", "The same idea."],
      169: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      171: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      172: ["Reads the title.", "The key matches the `name` of the box in the template."],
      173: ["Reads the text.", "The key matches the `name` of the box in the template."],
      174: ["Checks both.", "One set of rules for new and edited posts."],
      176: ["If there are no problems...", "`not errors` is true only for an empty list: all is fine."],
      177: ["Makes the post. The author is the logged-in user, taken from the **session**.", "The author never comes from the form. Whatever a visitor types, they cannot post as someone else."],
      178: ["Puts it in the session.", "Nothing reaches the database until the commit."],
      179: ["Commits: the `INSERT` runs and the post gets its `id`.", "Without a commit nothing is saved."],
      180: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      181: ["Redirects to the new post's page.", "Post/Redirect/Get."],
      183: ["Shows the form.", "The same `post_form.html` serves create and edit. Each route sends its own heading, action, and button text."],
      184: ["The rest of the values for the template.", "The same `post_form.html` serves create and edit."]
    }
  }
    },    {
      h: "Step 5: only the author may edit or delete",
      md: `**New in this step:** editing and deleting, **only for the author**. This is the part that is about [[authorization]]: not "who are you?" but "are you allowed?".

### The three checks, in this order

\`\`\`python
denied = need_login()
if denied is not None:
    return denied

user = current_user()
post = db.get_or_404(Post, post_id)
if post.user_id != user.id:
    abort(403)
\`\`\`

| Check | Question | If the answer is no |
|---|---|---|
| 1. \`need_login()\` | is anybody logged in? | redirect to the login page |
| 2. \`db.get_or_404()\` | does this post exist? | \`404 NOT FOUND\` |
| 3. \`post.user_id != user.id\` | did the logged-in user write it? | \`abort(403)\` |

\`403 FORBIDDEN\` means: "I know who you are, and the answer is no." (You may meet \`401\`, which means "I do not know who you are". This app sends strangers to the login page instead, which is friendlier in a browser.) The 403 page uses the same \`error.html\` as the 404 page, with an \`@app.errorhandler(403)\` that returns the page **and** the number \`403\`.

The same three checks are at the top of \`edit_post()\` and \`delete_post()\`. The delete route accepts only POST, as in lesson 5.5.

### Hiding the button is not enough

The post page shows **Edit** and **Delete** only to the author:

\`\`\`html
{% if current_user and current_user.id == post.user_id %}
  ...buttons...
{% endif %}
\`\`\`

That is good manners: other people do not see buttons that would not work. But it is **not security**. Anyone can type \`/post/1/edit\` in the address bar, or send a POST to \`/post/1/delete\` with a tool, and the browser does not need a button to do that. **The check on the server is what protects the post.** The template check only decides what looks nice. If the route has no \`abort(403)\`, hiding the button protects nothing (one of the common mistakes below proves it).

### This is what the server log looks like

This is a real run on a computer. The user \`grace\` is logged in. She looks at ada's post, tries to open its edit page, tries to delete it, and then writes a post of her own:

\`\`\`terminal
(.venv) $ flask --app app run
 * Serving Flask app 'app'
 * Debug mode: off
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
127.0.0.1 - - [21/Dec/2026 17:09:00] "POST /login HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 17:09:00] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:09:00] "GET /post/1 HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:09:00] "GET /post/1/edit HTTP/1.1" 403 -
127.0.0.1 - - [21/Dec/2026 17:09:00] "POST /post/1/delete HTTP/1.1" 403 -
127.0.0.1 - - [21/Dec/2026 17:09:00] "POST /new HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 17:09:00] "GET /post/3 HTTP/1.1" 200 -
\`\`\`

Her own post (\`/post/3\`) shows the buttons. Ada's post (\`/post/1\`) does not, and the two direct attempts end in \`403\`. The warning line is printed by Flask's development server: it reminds you that this server is for learning only.

### The files of this step

\`post_form.html\`, \`login.html\`, \`register.html\`, \`index.html\`, and \`error.html\` are unchanged. \`post.html\` and the CSS changed:

**\`templates/post.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

{% if current_user and current_user.id == post.user_id %}
<div class="actions">
  <a class="button" href="{{ url_for('edit_post', post_id=post.id) }}">Edit</a>
  <form class="inline" method="post" action="{{ url_for('delete_post', post_id=post.id) }}">
    <button type="submit" class="danger">Delete</button>
  </form>
</div>
{% endif %}

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
\`\`\`

**\`static/style.css\`**

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.danger {
  background: #b3261e;
}

a.button {
  display: inline-block;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border-radius: 0.3rem;
  text-decoration: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 1.2rem 0;
}

.actions button {
  margin-top: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
\`\`\`

The finished \`app.py\` is the main code of this lesson. It comes right after these sections, with every line explained. Read it, then run it and try the attack yourself: log in as one user and type another user's \`/post/<id>/edit\` into the address bar.`
    },    {
      h: "What this app does not do (yet)",
      md: `The blog works, and it is a good model of how login works. It is **not** a finished, secure site. Be honest with yourself about what is missing:

| Missing | Why it matters | Where you will learn it |
|---|---|---|
| **CSRF protection** | another website could make a logged-in browser send a POST to your app. The usual defence is a secret token in every form | lesson [7.4](#/lesson/m7-4) (Security basics) |
| **HTTPS** | without it, the password and the cookie travel across the network as readable text | lesson [7.5](#/lesson/m7-5) (Deploying) |
| **A real \`SECRET_KEY\`** | with the placeholder, anybody can forge a login cookie | lesson 7.5 |
| **A limit on login tries** | a script could try thousands of passwords on the login form | beyond this course (look up "rate limiting") |
| **Password reset, email check** | real users forget passwords | beyond this course |
| **Logging out everywhere** | the cookie is signed and the server keeps no list, so a copy stolen earlier still works until the browser drops it | beyond this course (server-side sessions) |

Also remember two choices made on purpose to keep the code short: the register form says "That username is already taken", which tells a stranger that a name exists (so does the login page, for somebody with a stopwatch: it answers faster for an unknown name, because no hash is checked), and there is no "go back to the page I came from" after login. (That feature is easy to write in an unsafe way, so a real site needs care there.)

Use made-up passwords in every practice app. The best habit is the one you started in this lesson: **store only hashes, check on the server, and keep secrets out of cookies.**`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    body = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
        db.session.add(ada)
        db.session.add_all([
            Post(title="Welcome to the blog",
                 body="This blog grows one small step at a time.\\n\\nThe first step is a list of posts.",
                 author=ada),
            Post(title="Why small steps work",
                 body="Build one thing. Test it. Then build the next thing.",
                 author=ada),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_current_user():
    return {"current_user": current_user()}


def need_login():
    if current_user() is None:
        flash("Please log in first.", "info")
        return redirect(url_for("login"))
    return None


def check_registration(username, password, confirm):
    errors = []
    if len(username) < 3 or len(username) > 30:
        errors.append("The username needs 3 to 30 characters.")
    elif not all(ch.isascii() and (ch.isalnum() or ch == "_") for ch in username):
        errors.append("Use only letters, digits, and underscores in the username.")
    else:
        query = db.select(User).where(User.username == username)
        if db.session.execute(query).first() is not None:
            errors.append("That username is already taken.")

    if len(password) < 8:
        errors.append("The password needs at least 8 characters.")
    elif len(password) > 128:
        errors.append("The password can have at most 128 characters.")
    elif password != confirm:
        errors.append("The two passwords do not match.")
    return errors


def check_post(title, body):
    errors = []
    if not title:
        errors.append("Please enter a title.")
    elif len(title) > 100:
        errors.append("The title can have at most 100 characters.")
    if not body:
        errors.append("Please write something in the post.")
    elif len(body) > 5000:
        errors.append("The post can have at most 5000 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Post).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("index.html", posts=posts)


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    return render_template("post.html", post=post)


@app.route("/register", methods=["GET", "POST"])
def register():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        confirm = request.form.get("confirm", "")
        errors = check_registration(username, password, confirm)

        if not errors:
            user = User(username=username, password_hash=generate_password_hash(password))
            db.session.add(user)
            db.session.commit()
            flash("Your account is ready. Please log in.", "success")
            return redirect(url_for("login"))

    return render_template("register.html", username=username, errors=errors)


@app.route("/login", methods=["GET", "POST"])
def login():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        query = db.select(User).where(User.username == username)
        user = db.session.execute(query).scalars().first()

        if user is None or not check_password_hash(user.password_hash, password):
            errors.append("Wrong username or password.")
        else:
            session.clear()
            session["user_id"] = user.id
            flash(f"Welcome back, {user.username}!", "success")
            return redirect(url_for("index"))

    return render_template("login.html", username=username, errors=errors)


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You are logged out.", "info")
    return redirect(url_for("index"))


@app.route("/new", methods=["GET", "POST"])
def new_post():
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    title = ""
    body = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        errors = check_post(title, body)

        if not errors:
            post = Post(title=title, body=body, author=user)
            db.session.add(post)
            db.session.commit()
            flash("Your post is published.", "success")
            return redirect(url_for("show_post", post_id=post.id))

    return render_template("post_form.html", heading="Write a post", action=url_for("new_post"),
                           button="Publish", title=title, body=body, errors=errors)


@app.route("/post/<int:post_id>/edit", methods=["GET", "POST"])
def edit_post(post_id):
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    post = db.get_or_404(Post, post_id)
    if post.user_id != user.id:
        abort(403)

    title = post.title
    body = post.body
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        errors = check_post(title, body)

        if not errors:
            post.title = title
            post.body = body
            db.session.commit()
            flash("Your post is updated.", "success")
            return redirect(url_for("show_post", post_id=post.id))

    return render_template("post_form.html", heading="Edit post",
                           action=url_for("edit_post", post_id=post.id),
                           button="Save changes", title=title, body=body, errors=errors)


@app.route("/post/<int:post_id>/delete", methods=["POST"])
def delete_post(post_id):
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    post = db.get_or_404(Post, post_id)
    if post.user_id != user.id:
        abort(403)

    db.session.delete(post)
    db.session.commit()
    flash("Your post is deleted.", "info")
    return redirect(url_for("index"))


@app.errorhandler(403)
def forbidden(error):
    text = "You are not allowed to do that. Only the author can change or delete a post."
    return render_template("error.html", title="Not allowed", message=text), 403


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The post may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <span class="spacer"></span>
    {% if current_user %}
    <a href="{{ url_for('new_post') }}">Write a post</a>
    <span class="who">Signed in as <strong>{{ current_user.username }}</strong></span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/index.html": `{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by {{ post.author.username }}</p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
`,
      "templates/login.html": `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>

<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">

  <button type="submit">Log in</button>
</form>

<p>No account yet? <a href="{{ url_for('register') }}">Register</a>.</p>
{% endblock %}
`,
      "templates/post.html": `{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

{% if current_user and current_user.id == post.user_id %}
<div class="actions">
  <a class="button" href="{{ url_for('edit_post', post_id=post.id) }}">Edit</a>
  <form class="inline" method="post" action="{{ url_for('delete_post', post_id=post.id) }}">
    <button type="submit" class="danger">Delete</button>
  </form>
</div>
{% endif %}

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/post_form.html": `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

<form method="post" action="{{ action }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="body">Text</label>
  <textarea id="body" name="body" rows="8">{{ body }}</textarea>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
      "templates/register.html": `{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>

<p>Already registered? <a href="{{ url_for('login') }}">Log in</a>.</p>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.danger {
  background: #b3261e;
}

a.button {
  display: inline-block;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border-radius: 0.3rem;
  text-decoration: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 1.2rem 0;
}

.actions button {
  margin-top: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      {"method": "GET", "path": "/post/2", "expect": {"status": 200, "contains": ["Why small steps work", "by ada"]}},
      {"method": "POST", "path": "/post/2/edit", "expect": {"status": 302, "location": "/login"}, "data": {"title": "Hacked", "body": "No login."}},
      {"method": "POST", "path": "/post/2/delete", "expect": {"status": 302, "location": "/login"}},
      {"method": "POST", "path": "/login", "expect": {"status": 302, "location": "/"}, "data": {"username": "ada", "password": "sample-password"}},
      {"method": "GET", "path": "/post/2", "expect": {"status": 200, "contains": ["Edit</a>", "class=\"danger\"", "Delete"]}},
      {"method": "GET", "path": "/post/2/edit", "expect": {"status": 200, "contains": ["Edit post", "value=\"Why small steps work\"", "Build one thing.", "Save changes"]}},
      {"method": "POST", "path": "/post/2/edit", "expect": {"status": 200, "contains": ["Please enter a title.", "Some text.</textarea>"]}, "data": {"title": "", "body": "Some text."}},
      {"method": "POST", "path": "/post/2/edit", "expect": {"status": 302, "location": "/post/2"}, "data": {"title": "Why small steps work well", "body": "Build one thing."}},
      {"method": "GET", "path": "/post/2", "expect": {"status": 200, "contains": ["Your post is updated.", "Why small steps work well"]}},
      {"method": "POST", "path": "/logout", "expect": {"status": 302, "location": "/"}},
      {"method": "POST", "path": "/register", "expect": {"status": 302, "location": "/login"}, "data": {"username": "grace", "password": "correct-horse", "confirm": "correct-horse"}},
      {"method": "POST", "path": "/login", "expect": {"status": 302, "location": "/"}, "data": {"username": "grace", "password": "correct-horse"}},
      {"method": "GET", "path": "/post/2/edit", "expect": {"status": 403, "contains": ["Not allowed", "Only the author"]}},
      {"method": "POST", "path": "/post/2/edit", "expect": {"status": 403, "contains": "Not allowed"}, "data": {"title": "Hacked", "body": "Not mine."}},
      {"method": "POST", "path": "/post/2/delete", "expect": {"status": 403, "contains": "Not allowed"}},
      {"method": "GET", "path": "/post/2", "expect": {"status": 200, "contains": "Why small steps work well"}},
      {"method": "POST", "path": "/new", "expect": {"status": 302, "location": "/post/3"}, "data": {"title": "Grace writes", "body": "My own post."}},
      {"method": "GET", "path": "/post/3", "expect": {"status": 200, "contains": ["Edit</a>", "Grace writes"]}},
      {"method": "POST", "path": "/post/3/delete", "expect": {"status": 302, "location": "/"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Your post is deleted.", "Why small steps work well"]}},
      {"method": "POST", "path": "/post/3/delete", "expect": {"status": 404, "contains": "Page not found"}},
      {"method": "GET", "path": "/post/3/delete", "expect": {"status": 405}},
      {"method": "GET", "path": "/post/99/edit", "expect": {"status": 404}}
    ],
    notes: {
      1: ["Imports Python's `os` module.", "Needed for `os.environ`, which reads the secret key from the environment (lesson 4.7)."],
      3: ["Imports every Flask tool the app uses. `abort` is new in this version.", "`abort(403)` stops a route and answers \"not allowed\"."],
      4: ["Imports the `SQLAlchemy` class.", "It becomes the `db` object (lesson 5.4)."],
      5: ["Both password helpers come from Werkzeug.", "`generate_password_hash` makes a hash when someone registers. `check_password_hash` checks it when they log in."],
      7: ["Creates the app.", "Everything attaches to it."],
      8: ["Sets the secret key from the environment, with a placeholder.", "Flash messages and the login both travel in the signed session cookie, which needs a key. The placeholder is for learning only: on a public site anyone who knows the key can forge a login cookie (lesson 7.5 sets a real one)."],
      9: ["Points the database at `blog.db` in the instance folder.", "The setting has to exist before `SQLAlchemy(app)`."],
      11: ["Creates the `db` object.", "Models, queries and the session all hang off it."],
      14: ["The model `User`, in the table `user`.", "One object of this class is one person with an account."],
      15: ["The primary key.", "The database numbers the users 1, 2, 3. The session stores this number."],
      16: ["The username: up to 30 characters, required, and **unique**.", "`unique=True` makes the database refuse two users with the same name. It is the last line of defence. The route also checks first, to give a friendly message."],
      17: ["The column for the password hash: up to 255 characters, required.", "A scrypt hash is 162 characters long, so a short column would not fit. The column is named `password_hash` so that nobody mistakes it for the password."],
      18: ["`user.posts` is the list of this user's posts.", "Not a column: a Python-only link (lesson 5.4). It matches `author` on `Post`."],
      21: ["The model `Post`, in the table `post`.", "The \"many\" side: many posts belong to one user."],
      22: ["The primary key.", "It goes into the address `/post/<id>`."],
      23: ["The title: up to 100 characters, required.", "`nullable=False` is the last line of defence. The routes check first."],
      24: ["The text of the post, of any length.", "`db.Text` has no length limit in the database. The route sets its own limit."],
      25: ["The **foreign key**: the `id` of the user who wrote the post.", "This real column is the link. It is stored in the \"many\" table, so each post knows its one author."],
      26: ["`post.author` is the `User` object who wrote the post.", "Matches `posts` on `User`. The templates print `post.author.username`."],
      29: ["Opens an application context for start-up code.", "Code outside a request needs one to use the database."],
      30: ["Creates the `user` and `post` tables if they are missing.", "It never touches existing data."],
      31: ["Runs the next lines only when there are no users yet.", "`.first()` gives a row, or `None` for an empty table. This adds the sample data once."],
      32: ["Makes the sample user `ada`. Her password is hashed here, with `generate_password_hash`.", "Never store the plain password. Her sample password is `sample-password`. Hashing takes a moment, so the app makes only one sample user."],
      33: ["Puts `ada` in the session.", "Nothing is in the database until the commit."],
      34: ["Adds two posts in one go.", "Each post gets `author=ada`, so SQLAlchemy fills `user_id` for you."],
      35: ["The first sample post.", "The `\\n\\n` in the text is a blank line. The page keeps it (see `white-space: pre-wrap` in the CSS)."],
      36: ["The text of the first post.", "Two short paragraphs."],
      37: ["Links the post to `ada`.", "You give an object, not a number."],
      38: ["The second sample post.", "So the list has something to show."],
      39: ["The text of the second post.", "One line."],
      40: ["Links this post to `ada` too.", "One user, many posts."],
      41: ["Ends the list of posts.", "The list is complete, and `add_all` adds both posts."],
      42: ["Commits: the user and both posts are written.", "Without it, they would be thrown away."],
      45: ["A helper that answers: \"who is logged in right now?\" It returns a `User` object, or `None`.", "Many routes and templates need the answer, so it lives in one place."],
      46: ["Reads the user's id from the session.", "`.get()` gives `None` when nobody logged in. `session[\"user_id\"]` would raise a `KeyError`."],
      47: ["Nobody is logged in.", "A visitor who never logged in has no `user_id` in the cookie."],
      48: ["Answers \"nobody\".", "Callers test `if user is None`."],
      49: ["Loads the user from the database.", "It gives `None` when the user no longer exists, for example a deleted account. So an old cookie cannot log in a missing user."],
      52: ["Registers a **context processor**: a function whose answer is added to every template.", "Without it, every `render_template(...)` call would have to pass the user by hand, and one forgotten call would break the navigation."],
      53: ["The context processor. Flask calls it each time a template is rendered.", "The name is free. Only the dictionary it returns matters."],
      54: ["Makes the variable `current_user` available in every template.", "In templates, `{% if current_user %}` means \"someone is logged in\"."],
      57: ["A small helper for routes that need a logged-in user.", "It returns a redirect when nobody is logged in, and `None` when all is well. Each route calls it first."],
      58: ["Nobody is logged in.", "The visitor must log in first."],
      59: ["Stores a one-time message.", "The login page shows it, so the visitor knows why they landed there."],
      60: ["Builds a redirect to the login page.", "The helper only **builds** the redirect. The route must return it (see below)."],
      61: ["Everything is fine: no redirect.", "`None` means \"carry on\"."],
      64: ["A helper that checks the three registration fields and returns a list of problems.", "Rules in one place, as in lesson 4.6."],
      65: ["Starts an empty list of problems.", "An empty list at the end means all good."],
      66: ["The username must be 3 to 30 characters long.", "It matches the `String(30)` column."],
      67: ["Adds a friendly message.", "It says what to do."],
      68: ["Checks every character: only plain letters, digits, and underscores.", "`ch.isascii()` rules out look-alike letters from other alphabets, so nobody can use them to imitate someone else's name. `all(...)` is true when every character passes."],
      69: ["Adds the message for that rule.", "A short, friendly message that says what to fix."],
      70: ["The name has a good shape, so now check that it is free.", "This is a database question, so it comes last."],
      71: ["Builds the question: the user with this username.", "Names are stored in lowercase (see the route), so the comparison is exact."],
      72: ["Runs it. A row means the name is taken.", "`.first()` is `None` when nothing matched."],
      73: ["Adds the message for a taken name.", "A sign-up form must say this, or the visitor cannot choose another name."],
      75: ["The password must have at least 8 characters.", "Longer passwords are harder to guess. Eight is a common minimum."],
      76: ["Adds the message.", "A short, friendly message that says what to fix."],
      77: ["The password must not be huge.", "A limit stops anybody from sending megabytes of text as a \"password\". 128 characters is plenty for a real one."],
      78: ["Adds the message.", "A short, friendly message that says what to fix."],
      79: ["The two typed passwords must be equal.", "A typo in a hidden password box would lock the new user out."],
      80: ["Adds the message.", "It does not say what the passwords were."],
      81: ["Returns the list.", "The caller checks `if not errors`."],
      84: ["A helper that checks the title and the text of a post.", "Create and edit use the same rules."],
      85: ["Starts an empty list of problems.", "An empty list at the end means there were no problems."],
      86: ["The title is required.", "An empty string counts as false."],
      87: ["Adds a friendly message.", "A short, friendly message that says what to fix."],
      88: ["The title must not be too long.", "It matches the `String(100)` column."],
      89: ["Adds the message.", "A short, friendly message that says what to fix."],
      90: ["The post must have some text.", "A post without text would be an empty page."],
      91: ["Adds the message.", "A short, friendly message that says what to fix."],
      92: ["The text must not be endless.", "Our own limit. The database column has none."],
      93: ["Adds the message.", "A short, friendly message that says what to fix."],
      94: ["Returns the list.", "An empty list means the post is fine."],
      97: ["Registers the home page, GET only.", "Everyone may read the list. No login is needed."],
      98: ["Defines the view function `index()`.", "Its name is the endpoint for `url_for(\"index\")`."],
      99: ["Builds the question: all posts, newest first.", "The newest post has the highest `id`."],
      100: ["Runs it and collects the `Post` objects in a list.", "`.all()` gives a real list, which `{% for %}` and `{% else %}` can use."],
      101: ["Renders the list page.", "The template loops over `posts`."],
      104: ["Registers the page for one post, GET only.", "Everyone may read a post."],
      105: ["Defines the view function.", "The number from the address arrives as `post_id`."],
      106: ["Finds the post, or answers 404.", "The first line of every route that has an id (lesson 5.5)."],
      107: ["Renders one post.", "The template prints the title, the author, and the text."],
      110: ["Registers `/register` for GET and POST.", "GET shows the empty form. POST receives it. Anyone may use it."],
      111: ["Defines the view function `register()`.", "Its name is the endpoint for `url_for(\"register\")`."],
      112: ["The form starts with an empty username.", "The form shows this variable again if there are problems."],
      113: ["An empty list of errors.", "A first visit has none."],
      115: ["Runs the block only for a POST.", "A GET only shows the form."],
      116: ["Reads the username, removes extra spaces, and makes it lowercase.", "Lowercase means `Ada` and `ada` are the same account. The key matches `name=\"username\"`."],
      117: ["Reads the password **as typed**.", "No `.strip()`: spaces can be part of a password."],
      118: ["Reads the second password box.", "It must match the first."],
      119: ["Runs the checks.", "Nothing is saved when the list is not empty."],
      121: ["If there are no problems...", "`not errors` is true only for an empty list: all is fine."],
      122: ["Makes the user. The column gets the **hash**, never the password.", "`generate_password_hash` adds a random salt and runs scrypt. The password itself is not kept anywhere."],
      123: ["Puts the user in the session.", "Nothing reaches the database until the commit."],
      124: ["Commits: the `INSERT` runs.", "If two people register the same name at the same moment, `unique=True` makes the second commit fail. A real site would catch that error."],
      125: ["Stores a one-time success message.", "The login page shows it."],
      126: ["Redirects to the login page.", "Post/Redirect/Get: a refresh cannot register twice."],
      128: ["Shows the form (a GET, or a POST with problems).", "Only the **username** goes back into the form. The password boxes are always empty."],
      131: ["Registers `/login` for GET and POST.", "Anyone may use it."],
      132: ["Defines the view function `login()`.", "Its name is the endpoint for `url_for(\"login\")`."],
      133: ["The form starts with an empty username.", "The form shows this variable, so it starts empty."],
      134: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      136: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      137: ["Reads the username in the same way as registration.", "Same cleaning, so the same name is found."],
      138: ["Reads the password as typed.", "No `.strip()`."],
      139: ["Builds the question: the user with this username.", "The `where` keeps only the row with this username."],
      140: ["Runs it and takes the first match, or `None`.", "`.first()` is `None` when nobody has that name."],
      142: ["Fails when there is no such user, **or** the password is wrong.", "`check_password_hash(stored_hash, typed_password)`: the **hash comes first**. `or` stops early, so with no user the hash check never runs."],
      143: ["One message for both problems.", "If the message said \"no such user\", an attacker could use the login page to find out which names exist."],
      144: ["The name and password are right.", "Only now is the login real."],
      145: ["Empties the session first.", "The new login starts from a clean slate. No old data is carried over."],
      146: ["**This is the login.** The user's id goes into the session.", "Only the id: a number. Never the password or the hash, because the cookie can be read."],
      147: ["Stores a one-time welcome message.", "Jinja escapes the name when it is shown."],
      148: ["Redirects to the home page.", "Post/Redirect/Get. The cookie travels with this response."],
      150: ["Shows the form (a GET, or a POST that failed).", "Status 200. Only the username is shown again."],
      153: ["Registers `/logout` for POST only.", "Logging out changes things, so it is a POST (lesson 5.5). A link could log you out when a robot or another site loads it."],
      154: ["Defines the view function.", "The navigation has a small form with a button."],
      155: ["Empties the session: the id is gone.", "Nobody is logged in any more."],
      156: ["Stores a one-time message.", "Added after the clear, so it survives."],
      157: ["Redirects to the home page.", "Post/Redirect/Get (lesson 4.7): a refresh cannot repeat the action."],
      160: ["Registers `/new` for GET and POST.", "Only logged-in users may use it. The route checks that itself."],
      161: ["Defines the view function `new_post()`.", "Its name is the endpoint for `url_for(\"new_post\")`."],
      162: ["Calls the helper first.", "It gives back a redirect, or `None`."],
      163: ["If the helper gave back a redirect...", "The check must be in the route that is being protected."],
      164: ["...return it, and stop.", "A helper cannot `return` for the route. The route has to do it. Forgetting this line would let the code below run for a stranger."],
      166: ["Gets the logged-in user.", "Now it is certain that this is a `User`, not `None`."],
      167: ["The form starts with an empty title...", "The form shows this variable, so it starts empty."],
      168: ["...and an empty text.", "The same idea."],
      169: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      171: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      172: ["Reads the title.", "The key matches the `name` of the box in the template."],
      173: ["Reads the text.", "The key matches the `name` of the box in the template."],
      174: ["Checks both.", "One set of rules for new and edited posts."],
      176: ["If there are no problems...", "`not errors` is true only for an empty list: all is fine."],
      177: ["Makes the post. The author is the logged-in user, taken from the **session**.", "The author never comes from the form. Whatever a visitor types, they cannot post as someone else."],
      178: ["Puts it in the session.", "Nothing reaches the database until the commit."],
      179: ["Commits: the `INSERT` runs and the post gets its `id`.", "Without a commit nothing is saved."],
      180: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      181: ["Redirects to the new post's page.", "Post/Redirect/Get."],
      183: ["Shows the form.", "The same `post_form.html` serves create and edit. Each route sends its own heading, action, and button text."],
      184: ["The rest of the values for the template.", "The same `post_form.html` serves create and edit."],
      187: ["Registers the edit page for GET and POST.", "Only the **author** of the post may use it."],
      188: ["Defines the view function.", "Its name is the endpoint for `url_for(\"edit_post\")`."],
      189: ["Check 1: is anybody logged in?", "If not, the visitor goes to the login page."],
      190: ["If the helper gave back a redirect...", "Everything below this line runs only for a logged-in user."],
      191: ["...return it, and stop.", "A helper cannot stop the route. Only a `return` inside the route can."],
      193: ["Gets the logged-in user.", "Now the code can compare ids, or set the author."],
      194: ["Check 2: does the post exist?", "A missing post answers 404."],
      195: ["Check 3: is the logged-in user the author?", "**This is authorization.** It compares two numbers: who wrote the post, and who is logged in. It runs on the server for every request, so hiding a button is not what protects the post."],
      196: ["Not the author: stop here and answer `403 FORBIDDEN`.", "403 means \"I know who you are, and the answer is no.\" Nothing below this line runs."],
      198: ["The form starts with the **saved** title...", "That is what makes the edit form open filled in."],
      199: ["...and the saved text.", "The same idea as the title."],
      200: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      202: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      203: ["Replaces the title with what was typed.", "A failed check shows it again, so no work is lost."],
      204: ["Replaces the text.", "The key matches the `name` of the box in the template."],
      205: ["Runs the same checks as for a new post.", "One set of rules for new and edited posts."],
      207: ["If there are no problems...", "`not errors` is true only for an empty list: all is fine."],
      208: ["Sets the new title on the post.", "The session notices the change. No `add` is needed."],
      209: ["Sets the new text.", "The same idea as the title."],
      210: ["Commits: one `UPDATE` runs.", "Without a commit nothing is saved."],
      211: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      212: ["Redirects to the post.", "Post/Redirect/Get."],
      214: ["Shows the form with the edit heading.", "A GET shows the saved values. A POST with problems shows what was typed."],
      215: ["The form sends its POST to this edit address.", "`url_for` fills in the id of this post."],
      216: ["The button text, and the values.", "The same `post_form.html` serves create and edit."],
      219: ["Registers the delete route for **POST only**.", "A GET gives `405` (lesson 5.5)."],
      220: ["Defines the view function.", "Its name is the endpoint for `url_for(\"delete_post\")`."],
      221: ["Check 1: is anybody logged in?", "It gives back a redirect, or `None`."],
      222: ["If the helper gave back a redirect...", "Everything below this line runs only for a logged-in user."],
      223: ["...return it, and stop.", "A helper cannot stop the route. Only a `return` inside the route can."],
      225: ["Gets the logged-in user.", "Now the code can compare ids, or set the author."],
      226: ["Check 2: does the post exist?", "A second press of the button lands here and gets 404."],
      227: ["Check 3: is the logged-in user the author?", "The same check as in the edit route."],
      228: ["Not the author: answer `403 FORBIDDEN`.", "The post stays."],
      230: ["Marks the post for removal.", "The row stays until the commit."],
      231: ["Commits: the `DELETE` runs.", "Without a commit nothing is saved."],
      232: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      233: ["Redirects to the list.", "The post's own page no longer exists."],
      236: ["Registers a handler for `403`.", "Without it, the visitor would see a bare grey page."],
      237: ["Defines the handler. It receives the error object.", "The argument is required, even though it is not used."],
      238: ["Stores the message text.", "It says what happened without giving away anything private."],
      239: ["Renders the error page and returns it with status `403`.", "The `, 403` keeps the status honest (lesson 4.7)."],
      242: ["Registers a handler for `404`.", "It also runs for `get_or_404` failures."],
      243: ["Defines the handler.", "Its name is the endpoint for `url_for(\"page_not_found\")`."],
      244: ["Stores the message text.", "The page `error.html` shows this message."],
      245: ["Renders the error page with status `404`.", "The `, 404` keeps the status honest (lesson 4.7)."],
      248: ["Runs only when you start the file with `python app.py`.", "The usual guard."],
      249: ["Starts the development server with debug mode on.", "For your own computer only. The practice area skips this line."]
    }
  },
  walkthrough: `Press **Run app** and use the practice browser. This is the trace for two important moments: **a login**, and **someone trying to edit another person's post**.

**Part 1: ada logs in (\`POST /login\`)**

1. You open \`/login\` (a GET). Flask calls \`login()\`, which shows the empty form.
2. You type \`ada\` and \`sample-password\` and press **Log in**. The browser sends \`POST /login\` with \`username=ada&password=sample-password\`.
3. Flask matches \`/login\`, sees that POST is allowed, and calls \`login()\` again. This time \`request.method == "POST"\`.
4. The function cleans the username (\`strip()\` and \`lower()\`) and reads the password exactly as typed.
5. It asks the database for the user with that username and gets the \`User\` object for \`ada\`. (If there were no such user, \`user is None\` would be true. Python would stop there, and the answer would be the same "Wrong username or password.")
6. \`check_password_hash(user.password_hash, "sample-password")\` reads the method and the **salt** from the stored string, runs scrypt on the typed password with that salt, and compares the result with the stored hash. They match, so it gives \`True\`. This takes a noticeable moment, on purpose.
7. \`session.clear()\` empties the session. \`session["user_id"] = 1\` is **the login**. \`flash("Welcome back, ada!")\` adds a one-time message.
8. \`redirect(url_for("index"))\` builds the response: \`302 FOUND\`, \`Location: /\`, and a \`Set-Cookie: session=...\` header. Flask signed the cookie with the secret key.
9. The practice log shows \`POST /login ... →  302 FOUND\`, then \`(redirect: the browser now visits /)\`. The browser stores the cookie and sends \`GET /\` **with the cookie**.
10. Flask checks the signature, rebuilds the session (\`user_id\` is 1), and calls \`index()\`. While \`base.html\` is rendered, the **context processor** calls \`current_user()\`, which loads user 1. The navigation says "Signed in as ada", and the welcome message is shown once.

**Part 2: grace tries to edit ada's post (\`GET /post/1/edit\`, then a hand-made POST)**

1. \`grace\` is logged in. Her cookie says \`user_id\` is 2. Ada's post 1 has \`user_id\` 1.
2. She types \`/post/1/edit\` in the address bar. Flask matches the route and calls \`edit_post(1)\`.
3. **Check 1.** \`need_login()\` calls \`current_user()\`. The session says 2, the database has user 2 (grace), so the answer is not \`None\`. The helper returns \`None\`, so \`denied is not None\` is false, and the function goes on.
4. **Check 2.** \`db.get_or_404(Post, 1)\` finds the post. It exists.
5. **Check 3.** \`post.user_id != user.id\` is \`1 != 2\`, which is \`True\`. So \`abort(403)\` runs.
6. \`abort\` stops the function **right there**. Flask looks for a handler for \`403\` and finds \`forbidden()\`. It renders \`error.html\` with the title "Not allowed" and returns the page with status \`403\`.
7. The edit form was never built, and nothing changed. The practice log shows \`GET /post/1/edit  →  403 FORBIDDEN\`.
8. If grace sends a POST to \`/post/1/edit\` or \`/post/1/delete\` with a tool, the **same three checks** run first, before the code looks at the form. The answer is the same \`403\`.
9. When ada opens her own edit page, step 5 gives \`1 != 1\`, which is \`False\`. The function goes on, shows the form filled in, and a good POST ends with an \`UPDATE\`, a flash, and a redirect to the post.

If nobody is logged in at all, check 1 stops the request: a redirect to \`/login\` with the message "Please log in first.".`,
  output: `Practice browser, in order:

/post/2 as a visitor: "Why small steps work" by ada, with no Edit and Delete buttons
POST /post/2/edit with nobody logged in: the login page, with the blue message "Please log in first."
Log in as ada (password sample-password): the home page, a green "Welcome back, ada!", and "Signed in as ada" in the navigation
/post/2 as ada: the post with an Edit link and a red Delete button
/post/2/edit: the form with "Why small steps work" and the text filled in
Saving with an empty title: the form again, a red "Please enter a title." and the typed text still in the box
Saving with the new title "Why small steps work well": the post, with a green "Your post is updated."
Log out, register grace with the password correct-horse, and log in as grace: "Signed in as grace"
/post/2/edit as grace: the page "Not allowed" with the text "You are not allowed to do that. Only the author can change or delete a post."
Choose POST in the practice browser and open /post/2/delete as grace: the same "Not allowed" page, and the post is still there
Writing a post as grace, then deleting it: a blue "Your post is deleted."
/post/99/edit: "Page not found"

Server log (practice area):
GET /post/2  →  200 OK
POST /post/2/edit  form: {"title":"Hacked","body":"No login."}  →  302 FOUND
  (redirect: the browser now visits /login)
POST /login  form: {"username":"ada","password":"sample-password"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /post/2/edit  →  200 OK
POST /post/2/edit  form: {"title":"","body":"Some text."}  →  200 OK
POST /post/2/edit  form: {"title":"Why small steps work well","body":"Build one thing."}  →  302 FOUND
  (redirect: the browser now visits /post/2)
GET /post/2/edit  →  403 FORBIDDEN
POST /post/2/delete  →  403 FORBIDDEN
GET /post/99/edit  →  404 NOT FOUND`,
  mistakes: [
    {
      title: "Storing the password itself (no error, but a disaster)",
      md: `The model has a \`password\` column, and the register route saves what the visitor typed. Everything works: people register and the site runs. The problem is **invisible**: the database now holds every user's real password. The route \`/stolen-copy\` stands in for a thief who got a copy of the database file (a backup, a laptop, a leak). In a real app there is no such route, and the file alone is enough.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///plain.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/register", methods=["POST"])
def register():
    user = User(username=request.form["username"], password=request.form["password"])
    db.session.add(user)
    db.session.commit()
    return "Registered", 201


@app.route("/stolen-copy")
def stolen_copy():
    # Stands in for a thief who got a copy of the database file.
    users = db.session.execute(db.select(User)).scalars().all()
    return "\\n".join(f"{user.username}: {user.password}" for user in users)`,
        requests: [
          {"method": "POST", "path": "/register", "expect": {"status": 201}, "data": {"username": "ada", "password": "sample-password"}},
          {"method": "GET", "path": "/stolen-copy", "expect": {"status": 200, "contains": "ada: sample-password"}}
        ]
      },
      error: `(no error: the app works. The /stolen-copy page, which stands for a thief reading the database file, shows  ada: sample-password  : the real password, in plain text)`,
      fix: `Never store the password. Store \`generate_password_hash(password)\` in a column called \`password_hash\`. The same thief now finds only \`ada: scrypt:32768:8:1$...\`, which is useless without enormous guessing work. Rename the column too: the name \`password_hash\` reminds you every time you read the code. (A database that already holds plain passwords needs more than a code change: the passwords are already exposed, and users should be told to change them.)`,
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///plain.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/register", methods=["POST"])
def register():
    hashed = generate_password_hash(request.form["password"])
    user = User(username=request.form["username"], password_hash=hashed)
    db.session.add(user)
    db.session.commit()
    return "Registered", 201


@app.route("/stolen-copy")
def stolen_copy():
    # Stands in for a thief who got a copy of the database file.
    users = db.session.execute(db.select(User)).scalars().all()
    return "\\n".join(f"{user.username}: {user.password_hash}" for user in users)`,
        requests: [
          {"method": "POST", "path": "/register", "expect": {"status": 201}, "data": {"username": "ada", "password": "sample-password"}},
          {"method": "GET", "path": "/stolen-copy", "expect": {"status": 200, "contains": "ada: scrypt:"}}
        ]
      }
    },    {
      title: "Hashing again and comparing with == (every login fails)",
      md: `The login route hashes the typed password and compares it with the stored hash using \`==\`. It looks logical, and it **never** works. Every new hash gets a new random [[salt]], so two hashes of the same password are different strings (you saw that in the explanation). The result is a login that rejects every user, including those who typed the right password. Comparing the typed password directly with the stored hash fails for the same reason: they are different kinds of text.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///compare.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)


with app.app_context():
    db.create_all()
    ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
    db.session.add(ada)
    db.session.commit()


@app.route("/login", methods=["POST"])
def login():
    query = db.select(User).where(User.username == request.form["username"])
    user = db.session.execute(query).scalars().first()
    if user is not None and user.password_hash == generate_password_hash(request.form["password"]):
        return "Welcome back!"
    return "Wrong username or password.", 401`,
        requests: [
          {"method": "POST", "path": "/login", "expect": {"status": 401, "contains": "Wrong username or password."}, "data": {"username": "ada", "password": "sample-password"}}
        ]
      },
      error: `(no error: the log shows  POST /login  →  401 UNAUTHORIZED  and the page says "Wrong username or password.", although the password is right)`,
      fix: `Do not compare it yourself. Call \`check_password_hash(user.password_hash, typed_password)\`. It reads the salt out of the stored hash, hashes the typed password with **that** salt, and compares. The stored hash comes first. (If the arguments are swapped, the function returns \`False\` quietly and every login fails in the same way, so check the order when a right password is "wrong".)`,
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///compare.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)


with app.app_context():
    db.create_all()
    ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
    db.session.add(ada)
    db.session.commit()


@app.route("/login", methods=["POST"])
def login():
    query = db.select(User).where(User.username == request.form["username"])
    user = db.session.execute(query).scalars().first()
    if user is not None and check_password_hash(user.password_hash, request.form["password"]):
        return "Welcome back!"
    return "Wrong username or password.", 401`,
        requests: [
          {"method": "POST", "path": "/login", "expect": {"status": 200, "contains": "Welcome back!"}, "data": {"username": "ada", "password": "sample-password"}},
          {"method": "POST", "path": "/login", "expect": {"status": 401, "contains": "Wrong username or password."}, "data": {"username": "ada", "password": "a-wrong-guess"}}
        ]
      }
    },    {
      title: "Forgetting the secret key (RuntimeError)",
      md: `The login route stores the user in the session, but the app never set \`app.secret_key\`. The app starts and the home page works. The error appears the moment the session is **written**, which is when someone logs in. The visitor sees a \`500 Internal Server Error\`. The real traceback is in the server log.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
HASHES = {"ada": generate_password_hash("sample-password")}


@app.route("/")
def index():
    return f"Hello, {session.get('username', 'visitor')}"


@app.route("/login", methods=["POST"])
def login():
    username = request.form["username"]
    hashed = HASHES.get(username)
    if hashed is None or not check_password_hash(hashed, request.form["password"]):
        return "Wrong username or password.", 401
    session["username"] = username
    return redirect(url_for("index"))`,
        requests: [
          {"method": "POST", "path": "/login", "data": {"username": "ada", "password": "sample-password"}}
        ]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 19, in login
    session["username"] = username
    ~~~~~~~^^^^^^^^^^^^
  ...
RuntimeError: The session is unavailable because no secret key was set.  Set the secret_key on the application to something unique and secret.`,
      fix: `Set a secret key before the first request: \`app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")\`. The session needs it to sign the cookie (lesson 4.7). The placeholder is for learning only. On a public site, anyone who knows the key can forge a login cookie, so lesson 7.5 sets a real value from the environment. Read the error from the bottom: it names the missing piece.`,
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import os

from flask import Flask, redirect, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
HASHES = {"ada": generate_password_hash("sample-password")}


@app.route("/")
def index():
    return f"Hello, {session.get('username', 'visitor')}"


@app.route("/login", methods=["POST"])
def login():
    username = request.form["username"]
    hashed = HASHES.get(username)
    if hashed is None or not check_password_hash(hashed, request.form["password"]):
        return "Wrong username or password.", 401
    session["username"] = username
    return redirect(url_for("index"))`,
        requests: [
          {"method": "GET", "path": "/", "expect": {"status": 200, "contains": "Hello, visitor"}},
          {"method": "POST", "path": "/login", "expect": {"status": 302, "location": "/"}, "data": {"username": "ada", "password": "sample-password"}},
          {"method": "GET", "path": "/", "expect": {"status": 200, "contains": "Hello, ada"}}
        ]
      }
    },    {
      title: "Only hiding the Edit button (anybody can still edit)",
      md: `The post page shows the **Edit** link only to the author (\`{% if session.user_id == post.user_id %}\`). Ben never sees a link on Ada's post, so everything seems protected. But the edit **route** checks only that somebody is logged in. It never asks whether that somebody wrote the post. The buttons are decoration. Anybody who types the address or sends a POST by hand can change the post. (The route \`/demo-login/<name>\` is a shortcut for this example only: it logs you in without a password, to keep the code short. Never write one in a real app.)`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort, redirect, render_template_string, request, session, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "demo-only"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///hidden.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    ada = User(name="ada")
    ben = User(name="ben")
    db.session.add_all([ada, ben])
    db.session.add(Post(title="Ada's post", author=ada))
    db.session.commit()


@app.route("/demo-login/<name>", methods=["POST"])
def demo_login(name):
    # A shortcut for this example only: it logs you in with no password.
    query = db.select(User).where(User.name == name)
    session["user_id"] = db.session.execute(query).scalars().first().id
    return "Logged in"


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    page = """<h1>{{ post.title }}</h1>
{% if session.user_id == post.user_id %}<a href="/post/{{ post.id }}/edit">Edit</a>{% endif %}"""
    return render_template_string(page, post=post)


@app.route("/post/<int:post_id>/edit", methods=["POST"])
def edit_post(post_id):
    if "user_id" not in session:
        abort(401)
    post = db.get_or_404(Post, post_id)
    post.title = request.form["title"]
    db.session.commit()
    return redirect(url_for("show_post", post_id=post.id))`,
        requests: [
          {"method": "POST", "path": "/demo-login/ben", "expect": {"status": 200, "contains": "Logged in"}},
          {"method": "GET", "path": "/post/1", "expect": {"status": 200, "contains": "Ada&#39;s post"}},
          {"method": "POST", "path": "/post/1/edit", "expect": {"status": 302, "location": "/post/1"}, "data": {"title": "Changed by ben"}},
          {"method": "GET", "path": "/post/1", "expect": {"status": 200, "contains": "Changed by ben"}}
        ]
      },
      error: `(no error: ben never sees an Edit link on ada's post, yet the log shows  POST /post/1/edit  →  302 FOUND , and the post now has ben's title)`,
      fix: `Check ownership **in the route**: \`if post.user_id != session["user_id"]: abort(403)\`. Now the POST gets \`403 FORBIDDEN\` and the title stays. Keep the \`{% if ... %}\` in the template as well, because it makes the page friendlier, but never rely on it. The rule is: **every protected action is checked on the server.**`,
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort, redirect, render_template_string, request, session, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "demo-only"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///hidden.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    ada = User(name="ada")
    ben = User(name="ben")
    db.session.add_all([ada, ben])
    db.session.add(Post(title="Ada's post", author=ada))
    db.session.commit()


@app.route("/demo-login/<name>", methods=["POST"])
def demo_login(name):
    # A shortcut for this example only: it logs you in with no password.
    query = db.select(User).where(User.name == name)
    session["user_id"] = db.session.execute(query).scalars().first().id
    return "Logged in"


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    page = """<h1>{{ post.title }}</h1>
{% if session.user_id == post.user_id %}<a href="/post/{{ post.id }}/edit">Edit</a>{% endif %}"""
    return render_template_string(page, post=post)


@app.route("/post/<int:post_id>/edit", methods=["POST"])
def edit_post(post_id):
    if "user_id" not in session:
        abort(401)
    post = db.get_or_404(Post, post_id)
    if post.user_id != session["user_id"]:
        abort(403)
    post.title = request.form["title"]
    db.session.commit()
    return redirect(url_for("show_post", post_id=post.id))`,
        requests: [
          {"method": "POST", "path": "/demo-login/ben", "expect": {"status": 200, "contains": "Logged in"}},
          {"method": "POST", "path": "/post/1/edit", "expect": {"status": 403}, "data": {"title": "Changed by ben"}},
          {"method": "GET", "path": "/post/1", "expect": {"status": 200, "contains": "Ada&#39;s post"}},
          {"method": "POST", "path": "/demo-login/ada", "expect": {"status": 200, "contains": "Logged in"}},
          {"method": "POST", "path": "/post/1/edit", "expect": {"status": 302, "location": "/post/1"}, "data": {"title": "Ada edits her own post"}},
          {"method": "GET", "path": "/post/1", "expect": {"status": 200, "contains": "Ada edits her own post"}}
        ]
      }
    },    {
      title: "Trusting a user id from a hidden form field (posting as someone else)",
      md: `The "new post" form carries a hidden box with the user's id, and the route trusts it: \`user_id=int(request.form["user_id"])\`. A hidden box is not secret and not protected. The browser lets anyone edit it (developer tools) or send a form without the page at all. Ben sends \`user_id=1\`, and the post is published under Ada's name. Everything looks normal: there is no error and no strange log line.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort, redirect, render_template_string, request, session, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "demo-only"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///trust.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    ada = User(name="ada")
    ben = User(name="ben")
    db.session.add_all([ada, ben])
    db.session.add(Post(title="Ada's post", author=ada))
    db.session.commit()


@app.route("/demo-login/<name>", methods=["POST"])
def demo_login(name):
    # A shortcut for this example only: it logs you in with no password.
    query = db.select(User).where(User.name == name)
    session["user_id"] = db.session.execute(query).scalars().first().id
    return "Logged in"


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    page = "<h1>{{ post.title }}</h1><p>by {{ post.author.name }}</p>"
    return render_template_string(page, post=post)


@app.route("/new", methods=["GET", "POST"])
def new_post():
    if "user_id" not in session:
        abort(401)
    if request.method == "POST":
        post = Post(title=request.form["title"], user_id=int(request.form["user_id"]))
        db.session.add(post)
        db.session.commit()
        return redirect(url_for("show_post", post_id=post.id))
    page = """<form method="post">
<input type="hidden" name="user_id" value="{{ session.user_id }}">
<input name="title"><button>Publish</button></form>"""
    return render_template_string(page)`,
        requests: [
          {"method": "POST", "path": "/demo-login/ben", "expect": {"status": 200, "contains": "Logged in"}},
          {"method": "GET", "path": "/new", "expect": {"status": 200, "contains": "type=\"hidden\""}},
          {"method": "POST", "path": "/new", "expect": {"status": 302, "location": "/post/2"}, "data": {"title": "Fake news", "user_id": "1"}},
          {"method": "GET", "path": "/post/2", "expect": {"status": 200, "contains": ["Fake news", "by ada"]}}
        ]
      },
      error: `(no error: the page looks normal, but the new post says "by ada", although ben, who is logged in, wrote it)`,
      fix: `Never take **who the user is** from the form. Take it from the session: \`user_id=session["user_id"]\` (in the lesson's app: \`author=current_user()\`), and delete the hidden box. Anything the browser sends can be faked. The session is signed, so it is the one place that can be trusted to say who is logged in.`,
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort, redirect, render_template_string, request, session, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "demo-only"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///trust.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    ada = User(name="ada")
    ben = User(name="ben")
    db.session.add_all([ada, ben])
    db.session.add(Post(title="Ada's post", author=ada))
    db.session.commit()


@app.route("/demo-login/<name>", methods=["POST"])
def demo_login(name):
    # A shortcut for this example only: it logs you in with no password.
    query = db.select(User).where(User.name == name)
    session["user_id"] = db.session.execute(query).scalars().first().id
    return "Logged in"


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    page = "<h1>{{ post.title }}</h1><p>by {{ post.author.name }}</p>"
    return render_template_string(page, post=post)


@app.route("/new", methods=["GET", "POST"])
def new_post():
    if "user_id" not in session:
        abort(401)
    if request.method == "POST":
        post = Post(title=request.form["title"], user_id=session["user_id"])
        db.session.add(post)
        db.session.commit()
        return redirect(url_for("show_post", post_id=post.id))
    page = """<form method="post">
<input name="title"><button>Publish</button></form>"""
    return render_template_string(page)`,
        requests: [
          {"method": "POST", "path": "/demo-login/ben", "expect": {"status": 200, "contains": "Logged in"}},
          {"method": "POST", "path": "/new", "expect": {"status": 302, "location": "/post/2"}, "data": {"title": "My own post", "user_id": "1"}},
          {"method": "GET", "path": "/post/2", "expect": {"status": 200, "contains": ["My own post", "by ben"]}}
        ]
      }
    },    {
      title: "The session names a user who no longer exists (AttributeError)",
      md: `The app keeps \`user_id\` in the session. Then a "delete my account" route removes the user from the database, but leaves the session alone. The cookie in the browser still says \`user_id\` is 2. The next page looks the user up, gets \`None\`, and tries \`user.name\` on it. The home page, and every page that calls this code, now crashes for that browser. The same happens when an administrator deletes a user who is still logged in elsewhere.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort, redirect, render_template_string, request, session, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "demo-only"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///ghost.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    ada = User(name="ada")
    ben = User(name="ben")
    db.session.add_all([ada, ben])
    db.session.add(Post(title="Ada's post", author=ada))
    db.session.commit()


@app.route("/demo-login/<name>", methods=["POST"])
def demo_login(name):
    # A shortcut for this example only: it logs you in with no password.
    query = db.select(User).where(User.name == name)
    session["user_id"] = db.session.execute(query).scalars().first().id
    return "Logged in"


@app.route("/")
def index():
    if "user_id" not in session:
        return "Hello, visitor"
    user = db.session.get(User, session["user_id"])
    return f"Hello, {user.name}"


@app.route("/delete-account", methods=["POST"])
def delete_account():
    user = db.session.get(User, session["user_id"])
    db.session.delete(user)
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          {"method": "POST", "path": "/demo-login/ben", "expect": {"status": 200, "contains": "Logged in"}},
          {"method": "GET", "path": "/", "expect": {"status": 200, "contains": "Hello, ben"}},
          {"method": "POST", "path": "/delete-account", "expect": {"status": 302, "location": "/"}},
          {"method": "GET", "path": "/"}
        ]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 45, in index
    return f"Hello, {user.name}"
                     ^^^^^^^^^
AttributeError: 'NoneType' object has no attribute 'name'`,
      fix: `Two changes. First, clear the session when the account is deleted. Second, never trust that the id in the session still names a real user: if the lookup gives \`None\`, treat the visitor as logged out. This is why the lesson's \`current_user()\` ends with \`db.session.get(User, user_id)\`, which returns \`None\` for a missing user. Read the error from the bottom: \`NoneType\` means "the thing before the dot is \`None\`", which points to the lookup.`,
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort, redirect, render_template_string, request, session, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "demo-only"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///ghost.db"
db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(30), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    ada = User(name="ada")
    ben = User(name="ben")
    db.session.add_all([ada, ben])
    db.session.add(Post(title="Ada's post", author=ada))
    db.session.commit()


@app.route("/demo-login/<name>", methods=["POST"])
def demo_login(name):
    # A shortcut for this example only: it logs you in with no password.
    query = db.select(User).where(User.name == name)
    session["user_id"] = db.session.execute(query).scalars().first().id
    return "Logged in"


@app.route("/")
def index():
    if "user_id" not in session:
        return "Hello, visitor"
    user = db.session.get(User, session["user_id"])
    if user is None:
        session.clear()
        return "Hello, visitor"
    return f"Hello, {user.name}"


@app.route("/delete-account", methods=["POST"])
def delete_account():
    user = db.session.get(User, session["user_id"])
    db.session.delete(user)
    db.session.commit()
    session.clear()
    return redirect(url_for("index"))`,
        requests: [
          {"method": "POST", "path": "/demo-login/ben", "expect": {"status": 200, "contains": "Logged in"}},
          {"method": "GET", "path": "/", "expect": {"status": 200, "contains": "Hello, ben"}},
          {"method": "POST", "path": "/delete-account", "expect": {"status": 302, "location": "/"}},
          {"method": "GET", "path": "/", "expect": {"status": 200, "contains": "Hello, visitor"}}
        ]
      }
    }
  ],
  project: {
    title: 'A private diary',
    md: `The blog separated **posts that everybody may read** from **actions only the author may do**. Now build the opposite: a **private diary**, where each user sees **only their own** entries. The login, register, hash, and session code is the same pattern. The new idea is **filtering by owner**: every query asks only for the logged-in user's rows.

**Plan.**

| Feature | Who may use it |
|---|---|
| the home page: a welcome text for visitors, your entries for a logged-in user | everyone (it shows different things) |
| register, log in, log out | everyone |
| write an entry | logged-in users |
| read or delete an entry | **only its owner** |

Two models (\`User\`, \`Entry\`) with a one-to-many link. \`Entry\` has a date (\`day\`), a title, the text, and \`user_id\`.

| Address | Methods | Who may use it |
|---|---|---|
| \`/\` | GET | everyone |
| \`/register\`, \`/login\` | GET, POST | everyone |
| \`/logout\` | POST | everyone |
| \`/new\` | GET, POST | logged-in users |
| \`/entry/<id>\` | GET | the owner |
| \`/entry/<id>/delete\` | POST | the owner |

Two choices to notice:

1. **404, not 403, for someone else's entry.** In the blog, post 1 is public, so "you may not edit it" (403) reveals nothing. A diary entry is private. If the answer were 403, a stranger could learn that entry 5 exists. The helper \`get_my_entry_or_404()\` answers \`404\` both when the entry does not exist and when it belongs to someone else, so the two cases look the same.
2. **The list is filtered in the query**: \`.where(Entry.user_id == user.id)\`. The page never loads other people's rows, so a template mistake cannot show them.

Also: \`default=date.today\` is a **function without parentheses**, so SQLAlchemy calls it each time an entry is saved. With \`date.today()\` the date would be worked out once, when the app starts, and every entry would get that same day.

:::warn "Private" has a limit
The app decides who may see an entry **through the website**. The entries are plain text in the database file. Whoever can read \`instance/diary.db\` can read every diary. Real private data needs more (encryption, and care about backups). Never write anything real in a practice app.
:::

\`\`\`text
diary/
├── app.py
├── templates/
│   ├── base.html
│   ├── home.html
│   ├── register.html
│   ├── login.html
│   ├── new.html
│   ├── entry.html
│   └── error.html
├── static/
│   └── style.css
└── instance/
    └── diary.db        <- created automatically
\`\`\`

**Try this.** Press **Run app**. (The practice area starts with an empty database and nobody logged in every time, so you register again after each run. On your own computer, the database stays.) Register \`ann\` with a password of at least 8 characters, log in, and write two entries. Delete one. Log out, register \`ben\`, log in, and look at the home page: it says "No entries yet." Then type \`/entry/1\` in the address bar: ben gets the 404 page, even though entry 1 exists. Try \`/new\` while logged out: you are sent to the login page.

Registration here is shorter than in the blog: no password-confirm box and fewer rules. In a real app you would keep the checks from the lesson.`,
    code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os
from datetime import date

from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///diary.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    entries = db.relationship("Entry", back_populates="owner")


class Entry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    day = db.Column(db.Date, nullable=False, default=date.today)
    title = db.Column(db.String(80), nullable=False)
    text = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    owner = db.relationship("User", back_populates="entries")


with app.app_context():
    db.create_all()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_current_user():
    return {"current_user": current_user()}


def need_login():
    if current_user() is None:
        flash("Please log in to open your diary.", "info")
        return redirect(url_for("login"))
    return None


def get_my_entry_or_404(entry_id, user):
    entry = db.get_or_404(Entry, entry_id)
    if entry.user_id != user.id:
        abort(404)
    return entry


@app.route("/")
def home():
    user = current_user()
    entries = []
    if user is not None:
        query = db.select(Entry).where(Entry.user_id == user.id).order_by(Entry.id.desc())
        entries = db.session.execute(query).scalars().all()
    return render_template("home.html", entries=entries)


@app.route("/register", methods=["GET", "POST"])
def register():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")

        if not 3 <= len(username) <= 30:
            errors.append("The username needs 3 to 30 characters.")
        elif db.session.execute(db.select(User).where(User.username == username)).first():
            errors.append("That username is already taken.")
        if len(password) < 8:
            errors.append("The password needs at least 8 characters.")

        if not errors:
            db.session.add(User(username=username, password_hash=generate_password_hash(password)))
            db.session.commit()
            flash("Your diary is ready. Please log in.", "success")
            return redirect(url_for("login"))

    return render_template("register.html", username=username, errors=errors)


@app.route("/login", methods=["GET", "POST"])
def login():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        query = db.select(User).where(User.username == username)
        user = db.session.execute(query).scalars().first()

        if user is None or not check_password_hash(user.password_hash, password):
            errors.append("Wrong username or password.")
        else:
            session.clear()
            session["user_id"] = user.id
            return redirect(url_for("home"))

    return render_template("login.html", username=username, errors=errors)


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You are logged out.", "info")
    return redirect(url_for("home"))


@app.route("/new", methods=["GET", "POST"])
def new_entry():
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    title = ""
    text = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        text = request.form.get("text", "").strip()
        if not title or len(title) > 80:
            errors.append("The title needs 1 to 80 characters.")
        if not text:
            errors.append("Please write something.")

        if not errors:
            db.session.add(Entry(title=title, text=text, owner=user))
            db.session.commit()
            flash("Saved in your diary.", "success")
            return redirect(url_for("home"))

    return render_template("new.html", title=title, text=text, errors=errors)


@app.route("/entry/<int:entry_id>")
def show_entry(entry_id):
    denied = need_login()
    if denied is not None:
        return denied
    entry = get_my_entry_or_404(entry_id, current_user())
    return render_template("entry.html", entry=entry)


@app.route("/entry/<int:entry_id>/delete", methods=["POST"])
def delete_entry(entry_id):
    denied = need_login()
    if denied is not None:
        return denied
    entry = get_my_entry_or_404(entry_id, current_user())
    db.session.delete(entry)
    db.session.commit()
    flash("Entry deleted.", "info")
    return redirect(url_for("home"))


@app.errorhandler(404)
def page_not_found(error):
    text = "There is no such page, or it is not in your diary."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}My Diary{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('home') }}">My Diary</a>
    <span class="spacer"></span>
    {% if current_user %}
    <a href="{{ url_for('new_entry') }}">New entry</a>
    <span>{{ current_user.username }}</span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/entry.html": `{% extends "base.html" %}
{% block title %}{{ entry.title }}{% endblock %}
{% block content %}
<p class="meta">{{ entry.day }}</p>
<h1>{{ entry.title }}</h1>

<div class="entry-text">{{ entry.text }}</div>

<form method="post" action="{{ url_for('delete_entry', entry_id=entry.id) }}">
  <button type="submit" class="danger">Delete this entry</button>
</form>

<p><a href="{{ url_for('home') }}">Back to my diary</a></p>
{% endblock %}
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('home') }}">Back to my diary</a></p>
{% endblock %}
`,
      "templates/home.html": `{% extends "base.html" %}
{% block content %}
{% if current_user %}
<h1>{{ current_user.username }}'s diary</h1>

{% for entry in entries %}
<article class="entry-card">
  <p class="meta">{{ entry.day }}</p>
  <h2><a href="{{ url_for('show_entry', entry_id=entry.id) }}">{{ entry.title }}</a></h2>
</article>
{% else %}
<p>No entries yet. <a href="{{ url_for('new_entry') }}">Write the first one.</a></p>
{% endfor %}
{% else %}
<h1>A diary only you can read</h1>
<p>Every person who registers gets a private diary. Nobody else can open your entries.</p>
<p><a href="{{ url_for('register') }}">Create your diary</a> or <a href="{{ url_for('login') }}">log in</a>.</p>
{% endif %}
{% endblock %}
`,
      "templates/login.html": `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>

<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">

  <button type="submit">Log in</button>
</form>
{% endblock %}
`,
      "templates/new.html": `{% extends "base.html" %}
{% block title %}New entry{% endblock %}
{% block content %}
<h1>New entry</h1>

<form method="post" action="{{ url_for('new_entry') }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="text">What happened today?</label>
  <textarea id="text" name="text" rows="8">{{ text }}</textarea>

  <button type="submit">Save entry</button>
</form>
{% endblock %}
`,
      "templates/register.html": `{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create your diary</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password (at least 8 characters)</label>
  <input type="password" id="password" name="password" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: Georgia, serif;
  max-width: 38rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #2b2118;
  background: #fbf6ee;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #a86a2c;
}

nav a {
  color: #7a4a17;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #7a4a17;
}

.entry-card {
  background: white;
  border: 1px solid #e6d7c0;
  border-radius: 0.4rem;
  padding: 0.6rem 1rem;
  margin: 1rem 0;
}

.entry-card h2 {
  margin: 0;
  font-size: 1.15rem;
}

.meta {
  margin: 0;
  color: #7c6b58;
  font-size: 0.9rem;
}

.entry-text {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 700;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #a86a2c;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 700;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["A diary only you can read", "Create your diary"]}},
      {"method": "GET", "path": "/new", "expect": {"status": 302, "location": "/login"}},
      {"method": "GET", "path": "/entry/1", "expect": {"status": 302, "location": "/login"}},
      {"method": "POST", "path": "/register", "expect": {"status": 302, "location": "/login"}, "data": {"username": "ann", "password": "ann-secret-1"}},
      {"method": "POST", "path": "/register", "expect": {"status": 200, "contains": "That username is already taken."}, "data": {"username": "ANN", "password": "another-pw-1"}},
      {"method": "POST", "path": "/login", "expect": {"status": 200, "contains": "Wrong username or password."}, "data": {"username": "ann", "password": "not-my-password"}},
      {"method": "POST", "path": "/login", "expect": {"status": 302, "location": "/"}, "data": {"username": "ann", "password": "ann-secret-1"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["ann's diary", "No entries yet."]}},
      {"method": "POST", "path": "/new", "expect": {"status": 200, "contains": ["The title needs 1 to 80 characters.", "Please write something."]}, "data": {"title": "", "text": ""}},
      {"method": "POST", "path": "/new", "expect": {"status": 302, "location": "/"}, "data": {"title": "A quiet day", "text": "Dear diary,\nnothing happened."}},
      {"method": "POST", "path": "/new", "expect": {"status": 302, "location": "/"}, "data": {"title": "A busy day", "text": "So much happened."}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Saved in your diary.", "A quiet day", "A busy day"]}},
      {"method": "GET", "path": "/entry/1", "expect": {"status": 200, "contains": ["A quiet day", "Dear diary,", "Delete this entry"]}},
      {"method": "POST", "path": "/entry/2/delete", "expect": {"status": 302, "location": "/"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Entry deleted.", "A quiet day"]}},
      {"method": "POST", "path": "/logout", "expect": {"status": 302, "location": "/"}},
      {"method": "GET", "path": "/entry/1", "expect": {"status": 302, "location": "/login"}},
      {"method": "POST", "path": "/register", "expect": {"status": 302, "location": "/login"}, "data": {"username": "ben", "password": "ben-secret-1"}},
      {"method": "POST", "path": "/login", "expect": {"status": 302, "location": "/"}, "data": {"username": "ben", "password": "ben-secret-1"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["ben's diary", "No entries yet."]}},
      {"method": "GET", "path": "/entry/1", "expect": {"status": 404, "contains": "Page not found"}},
      {"method": "POST", "path": "/entry/1/delete", "expect": {"status": 404, "contains": "Page not found"}},
      {"method": "GET", "path": "/entry/99", "expect": {"status": 404, "contains": "Page not found"}}
    ],
    notes: {
      1: ["Imports `os` for the environment variable.", "Same pattern as the blog."],
      2: ["Imports `date`.", "Each entry gets the day it was written."],
      4: ["Imports the Flask tools this app uses.", "One import line, one place to look for a `NameError`."],
      5: ["Imports the `SQLAlchemy` class.", "It becomes the `db` object."],
      6: ["Imports both password helpers.", "One to make a hash, one to check it."],
      8: ["Creates the app.", "Everything attaches to it."],
      9: ["Sets the secret key from the environment, with a placeholder.", "The login and the flash messages live in the signed session. A public site needs a real key."],
      10: ["Points the database at `diary.db` in the instance folder.", "A separate file from the blog."],
      12: ["Creates the `db` object.", "Models, queries and the session hang off it."],
      15: ["The model `User`.", "Same as in the blog."],
      16: ["The primary key.", "The session stores this number."],
      17: ["The username: required and unique.", "Names are stored in lowercase."],
      18: ["The password hash, never the password.", "255 characters leave room for a 162-character scrypt hash."],
      19: ["`user.entries` is the list of this user's entries.", "A Python-only link. It matches `owner` on `Entry`."],
      22: ["The model `Entry`: one diary entry.", "The \"many\" side."],
      23: ["The primary key.", "It goes into the address `/entry/<id>`."],
      24: ["The day of the entry, a date. `default=date.today` fills it in.", "No parentheses: SQLAlchemy calls the function each time an entry is saved."],
      25: ["A short title, required.", "`nullable=False`: the database refuses an empty title."],
      26: ["The text of the entry.", "`db.Text` has no length limit in the database."],
      27: ["The foreign key: who owns this entry.", "Every query for entries filters on this column."],
      28: ["`entry.owner` is the `User`.", "Matches `entries` on `User`."],
      31: ["Opens an application context for start-up code.", "Code outside a request needs one to use the database."],
      32: ["Creates the tables if they are missing.", "There is no sample data: every diary starts empty, so no sample hashes are made."],
      35: ["Answers \"who is logged in?\" with a `User` or `None`.", "The same helper as in the blog."],
      36: ["Reads the id from the session.", "`.get()` gives `None` when nobody logged in."],
      37: ["Nobody is logged in.", "A visitor who never logged in has no `user_id` in the cookie."],
      38: ["Answers \"nobody\".", "Callers test `if user is None`."],
      39: ["Loads the user, or `None` for a missing one.", "A cookie that names a deleted user counts as logged out."],
      42: ["Adds the answer to every template.", "One function instead of passing the user in every route."],
      43: ["The context processor.", "Its name is the endpoint for `url_for(\"add_current_user\")`."],
      44: ["Makes `current_user` available in every template.", "The navigation and the home page use it."],
      47: ["The login check for protected routes.", "It returns a redirect, or `None` when all is well."],
      48: ["Nobody is logged in.", "The visitor must log in first."],
      49: ["Stores a one-time message.", "The login page shows it."],
      50: ["Builds a redirect to the login page.", "The route has to return it."],
      51: ["No problem: carry on.", "Callers test `if user is None`."],
      54: ["Loads an entry that belongs to this user, or answers 404.", "Every route that opens one entry uses it, so the rule is written once."],
      55: ["Finds the entry, or answers 404.", "A missing entry answers 404."],
      56: ["Is it somebody else's entry?", "This is the authorization check."],
      57: ["Answer 404, not 403.", "A 403 would tell a stranger that the entry exists. With 404, \"not yours\" and \"not there\" look the same."],
      58: ["Hands back the entry.", "Only an entry that belongs to the user gets this far."],
      61: ["Registers the home page.", "It shows different things to visitors and to users."],
      62: ["Defines the view function `home()`.", "Its name is the endpoint for `url_for(\"home\")`."],
      63: ["Who is logged in, if anybody?", "Now the code can compare ids, or set the author."],
      64: ["Starts with no entries.", "A visitor sees none."],
      65: ["Only for a logged-in user...", "A visitor has no diary to show."],
      66: ["Builds the question: **this user's** entries, newest first.", "The `where` on `user_id` is what makes the diary private."],
      67: ["Runs it.", "`.all()` gives a real list."],
      68: ["Renders the home page.", "The template decides what to show."],
      71: ["Registers `/register` for GET and POST.", "Anyone may use it."],
      72: ["Defines the view function.", "Its name is the endpoint for `url_for(\"register\")`."],
      73: ["The form starts with an empty username.", "The form shows this variable, so it starts empty."],
      74: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      76: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      77: ["Reads the username, cleans it, makes it lowercase.", "The same cleaning as at registration, so the same name is found."],
      78: ["Reads the password as typed.", "No `.strip()`."],
      80: ["The username must have 3 to 30 characters.", "A chained comparison, as in mathematics."],
      81: ["Adds the message.", "A short, friendly message that says what to fix."],
      82: ["Is the name taken?", "A row means yes. `elif`, so it runs only when the length is fine."],
      83: ["Adds the message.", "A short, friendly message that says what to fix."],
      84: ["The password must have at least 8 characters.", "The blog's extra rules (maximum length, matching boxes) are left out to keep this short."],
      85: ["Adds the message.", "A short, friendly message that says what to fix."],
      87: ["If there are no problems...", "`not errors` is true only for an empty list: all is fine."],
      88: ["Makes the user with the **hash**, and adds it to the session.", "The password itself is never saved."],
      89: ["Commits: the `INSERT` runs.", "Without a commit nothing is saved."],
      90: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      91: ["Redirects to the login page.", "Post/Redirect/Get."],
      93: ["Shows the form again with the problems.", "Only the username is sent back. The password box stays empty."],
      96: ["Registers `/login` for GET and POST.", "Anyone may use it."],
      97: ["Defines the view function.", "Its name is the endpoint for `url_for(\"login\")`."],
      98: ["The form starts with an empty username.", "The form shows this variable, so it starts empty."],
      99: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      101: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      102: ["Reads the username, cleaned in the same way.", "The same cleaning as at registration, so the same name is found."],
      103: ["Reads the password as typed.", "Spaces may be part of a password."],
      104: ["Builds the question: the user with this name.", "The `where` keeps only the row with this username."],
      105: ["Runs it, and takes the first match or `None`.", "`.first()` is `None` when nobody has that name."],
      107: ["No such user, or the wrong password.", "The hash comes first in `check_password_hash`. One message covers both cases."],
      108: ["The same message for both problems.", "It does not reveal which names exist."],
      109: ["Right name and password.", "Only now is the login real."],
      110: ["Starts from an empty session.", "The session keeps nothing from before."],
      111: ["**The login:** the user's id goes into the session.", "A number only, never the password."],
      112: ["Redirects to the diary.", "Post/Redirect/Get (lesson 4.7): a refresh cannot repeat the action."],
      114: ["Shows the form (a GET, or a failed POST).", "The same template serves the first visit and a failed attempt."],
      117: ["Registers `/logout` for POST only.", "Changes are POST."],
      118: ["Defines the view function.", "Its name is the endpoint for `url_for(\"logout\")`."],
      119: ["Empties the session.", "The session keeps nothing from before."],
      120: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      121: ["Redirects to the home page.", "Post/Redirect/Get (lesson 4.7): a refresh cannot repeat the action."],
      124: ["Registers `/new` for GET and POST.", "Logged-in users only."],
      125: ["Defines the view function.", "Its name is the endpoint for `url_for(\"new_entry\")`."],
      126: ["The login check first.", "It gives back a redirect, or `None`."],
      127: ["If the helper gave back a redirect...", "Everything below this line runs only for a logged-in user."],
      128: ["...return it, and stop.", "A helper cannot stop the route. Only a `return` inside the route can."],
      130: ["Gets the logged-in user.", "Now the code can compare ids, or set the author."],
      131: ["The form starts empty...", "The form shows this variable, so it starts empty."],
      132: ["...also the text.", "The same idea."],
      133: ["An empty list of errors.", "An empty list at the end means there were no problems."],
      135: ["Runs the block only for a POST.", "A GET only shows the form. Only a POST carries data to check."],
      136: ["Reads the title.", "The key matches the `name` of the box in the template."],
      137: ["Reads the text.", "The key matches the `name` of the box in the template."],
      138: ["The title is required and short.", "The title must exist and must fit the 80-character column."],
      139: ["Adds the message.", "A short, friendly message that says what to fix."],
      140: ["The text is required.", "An entry without text would be an empty page."],
      141: ["Adds the message.", "A short, friendly message that says what to fix."],
      143: ["If there are no problems...", "`not errors` is true only for an empty list: all is fine."],
      144: ["Makes the entry and adds it. The owner is the logged-in user.", "The owner comes from the session, never from the form."],
      145: ["Commits.", "Without a commit nothing is saved."],
      146: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      147: ["Redirects to the list.", "Post/Redirect/Get (lesson 4.7): a refresh cannot repeat the action."],
      149: ["Shows the form.", "The same template serves the first visit and a failed attempt."],
      152: ["Registers the page for one entry.", "Owner only."],
      153: ["Defines the view function.", "Its name is the endpoint for `url_for(\"show_entry\")`."],
      154: ["Check 1: is anybody logged in?", "It gives back a redirect, or `None`."],
      155: ["If the helper gave back a redirect...", "Everything below this line runs only for a logged-in user."],
      156: ["...return it, and stop.", "A helper cannot stop the route. Only a `return` inside the route can."],
      157: ["Check 2 and 3: does it exist, and is it mine?", "A stranger gets the same 404 as for a missing entry."],
      158: ["Renders the entry.", "The template prints the date, the title, and the text."],
      161: ["Registers the delete route for POST only.", "Anyone may use it."],
      162: ["Defines the view function.", "Its name is the endpoint for `url_for(\"delete_entry\")`."],
      163: ["Check 1: is anybody logged in?", "It gives back a redirect, or `None`."],
      164: ["If the helper gave back a redirect...", "Everything below this line runs only for a logged-in user."],
      165: ["...return it, and stop.", "A helper cannot stop the route. Only a `return` inside the route can."],
      166: ["Check 2 and 3, as for reading.", "Nobody can delete another person's entry."],
      167: ["Marks the entry for removal.", "The row stays until the commit."],
      168: ["Commits: the `DELETE` runs.", "Without a commit nothing is saved."],
      169: ["Stores a one-time message.", "The next page shows it once (lesson 4.7)."],
      170: ["Redirects to the list.", "Post/Redirect/Get (lesson 4.7): a refresh cannot repeat the action."],
      173: ["Registers the 404 handler.", "It also runs for `get_or_404` failures."],
      174: ["Defines the handler.", "Its name is the endpoint for `url_for(\"page_not_found\")`."],
      175: ["Stores the message text.", "It covers both \"missing\" and \"not yours\"."],
      176: ["Renders the error page with status `404`.", "The `, 404` keeps the status honest (lesson 4.7)."],
      179: ["Runs only for `python app.py`.", "The usual guard."],
      180: ["Starts the development server with debug mode on.", "For your own computer only."]
    }
  },
    output: `Practice browser:
/ as a visitor: "A diary only you can read", with links to create a diary or log in
/new or /entry/1 with nobody logged in: the login page, with the blue message "Please log in to open your diary."
Register ann (password ann-secret-1): the login page with a green "Your diary is ready. Please log in."
Log in as ann: "ann's diary" with "No entries yet."
Saving an entry with an empty title and text: a red box with two problems
Saving "A quiet day" and "A busy day": the list, with a green "Saved in your diary." and both titles
Delete "A busy day": a blue "Entry deleted."
Log in as ben: "ben's diary" with "No entries yet."
/entry/1 as ben, and a hand-made delete of entry 1: the "Page not found" page

Server log:
GET /new  →  302 FOUND
  (redirect: the browser now visits /login)
POST /register  form: {"username":"ann","password":"ann-secret-1"}  →  302 FOUND
  (redirect: the browser now visits /login)
POST /login  form: {"username":"ann","password":"ann-secret-1"}  →  302 FOUND
  (redirect: the browser now visits /)
POST /new  form: {"title":"A quiet day","text":"Dear diary,\\nnothing happened."}  →  302 FOUND
  (redirect: the browser now visits /)
POST /entry/2/delete  →  302 FOUND
  (redirect: the browser now visits /)
GET /entry/1  →  404 NOT FOUND
POST /entry/1/delete  →  404 NOT FOUND`
  },
  exercise: {
    md: `Extend the blog with an **author page**: a page at \`/author/<username>\` that lists all the posts of one author, and links to it from the list and from each post.

The finished blog from this lesson is below, with the pieces for this task left out. Complete it by following the three \`TODO\` comments.

1. **TODO 1** (\`app.py\`, in \`author_page()\`). Find the user with the given username (\`db.select(User).where(User.username == username)\`, then \`db.session.execute(query).scalars().first()\`). If there is no such user, call \`abort(404)\`.
2. **TODO 2** (\`app.py\`, in \`author_page()\`). Load that user's posts, newest first (\`Post.user_id == author.id\`, ordered by \`Post.id.desc()\`), and return \`render_template("author.html", author=author, posts=posts)\`. Replace the \`return "Not built yet", 501\` line.
3. **TODO 3** (templates). In \`author.html\`, show a heading "Posts by ...", one \`post-card\` article with a link for each post, and a friendly line when the author has no posts. Then change the "by ..." line in \`index.html\` and \`post.html\` so that the author's name is a **link** to the author page (\`url_for('author_page', username=post.author.username)\`).

Press **Run app**. Open \`/author/ada\`, click on the names in the list, try \`/author/nobody\` (a 404), and register a new user and open their author page: it should say that they have not written anything yet.

The page is public, like the list of posts, so it needs **no** login check. Ask yourself for every new route: *who may use this?*`,
    starter: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    body = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
        db.session.add(ada)
        db.session.add_all([
            Post(title="Welcome to the blog",
                 body="This blog grows one small step at a time.\\n\\nThe first step is a list of posts.",
                 author=ada),
            Post(title="Why small steps work",
                 body="Build one thing. Test it. Then build the next thing.",
                 author=ada),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_current_user():
    return {"current_user": current_user()}


def need_login():
    if current_user() is None:
        flash("Please log in first.", "info")
        return redirect(url_for("login"))
    return None


def check_registration(username, password, confirm):
    errors = []
    if len(username) < 3 or len(username) > 30:
        errors.append("The username needs 3 to 30 characters.")
    elif not all(ch.isascii() and (ch.isalnum() or ch == "_") for ch in username):
        errors.append("Use only letters, digits, and underscores in the username.")
    else:
        query = db.select(User).where(User.username == username)
        if db.session.execute(query).first() is not None:
            errors.append("That username is already taken.")

    if len(password) < 8:
        errors.append("The password needs at least 8 characters.")
    elif len(password) > 128:
        errors.append("The password can have at most 128 characters.")
    elif password != confirm:
        errors.append("The two passwords do not match.")
    return errors


def check_post(title, body):
    errors = []
    if not title:
        errors.append("Please enter a title.")
    elif len(title) > 100:
        errors.append("The title can have at most 100 characters.")
    if not body:
        errors.append("Please write something in the post.")
    elif len(body) > 5000:
        errors.append("The post can have at most 5000 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Post).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("index.html", posts=posts)


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    return render_template("post.html", post=post)


@app.route("/author/<username>")
def author_page(username):
    # TODO 1: find the user with this username. If there is none, call abort(404).
    # TODO 2: load that user's posts, newest first, and render author.html
    return "Not built yet", 501


@app.route("/register", methods=["GET", "POST"])
def register():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        confirm = request.form.get("confirm", "")
        errors = check_registration(username, password, confirm)

        if not errors:
            user = User(username=username, password_hash=generate_password_hash(password))
            db.session.add(user)
            db.session.commit()
            flash("Your account is ready. Please log in.", "success")
            return redirect(url_for("login"))

    return render_template("register.html", username=username, errors=errors)


@app.route("/login", methods=["GET", "POST"])
def login():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        query = db.select(User).where(User.username == username)
        user = db.session.execute(query).scalars().first()

        if user is None or not check_password_hash(user.password_hash, password):
            errors.append("Wrong username or password.")
        else:
            session.clear()
            session["user_id"] = user.id
            flash(f"Welcome back, {user.username}!", "success")
            return redirect(url_for("index"))

    return render_template("login.html", username=username, errors=errors)


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You are logged out.", "info")
    return redirect(url_for("index"))


@app.route("/new", methods=["GET", "POST"])
def new_post():
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    title = ""
    body = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        errors = check_post(title, body)

        if not errors:
            post = Post(title=title, body=body, author=user)
            db.session.add(post)
            db.session.commit()
            flash("Your post is published.", "success")
            return redirect(url_for("show_post", post_id=post.id))

    return render_template("post_form.html", heading="Write a post", action=url_for("new_post"),
                           button="Publish", title=title, body=body, errors=errors)


@app.route("/post/<int:post_id>/edit", methods=["GET", "POST"])
def edit_post(post_id):
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    post = db.get_or_404(Post, post_id)
    if post.user_id != user.id:
        abort(403)

    title = post.title
    body = post.body
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        errors = check_post(title, body)

        if not errors:
            post.title = title
            post.body = body
            db.session.commit()
            flash("Your post is updated.", "success")
            return redirect(url_for("show_post", post_id=post.id))

    return render_template("post_form.html", heading="Edit post",
                           action=url_for("edit_post", post_id=post.id),
                           button="Save changes", title=title, body=body, errors=errors)


@app.route("/post/<int:post_id>/delete", methods=["POST"])
def delete_post(post_id):
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    post = db.get_or_404(Post, post_id)
    if post.user_id != user.id:
        abort(403)

    db.session.delete(post)
    db.session.commit()
    flash("Your post is deleted.", "info")
    return redirect(url_for("index"))


@app.errorhandler(403)
def forbidden(error):
    text = "You are not allowed to do that. Only the author can change or delete a post."
    return render_template("error.html", title="Not allowed", message=text), 403


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The post may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/author.html": `{% extends "base.html" %}
{% block title %}Posts by {{ author.username }}{% endblock %}
{% block content %}
{# TODO 2: show a heading "Posts by ..." and one card for each post in posts, with a link to the post.
   If there are no posts, say that the author has not written anything yet. #}
{% endblock %}
`,
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <span class="spacer"></span>
    {% if current_user %}
    <a href="{{ url_for('new_post') }}">Write a post</a>
    <span class="who">Signed in as <strong>{{ current_user.username }}</strong></span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/index.html": `{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by {{ post.author.username }}</p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
`,
      "templates/login.html": `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>

<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">

  <button type="submit">Log in</button>
</form>

<p>No account yet? <a href="{{ url_for('register') }}">Register</a>.</p>
{% endblock %}
`,
      "templates/post.html": `{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by {{ post.author.username }}</p>

<div class="post-body">{{ post.body }}</div>

{% if current_user and current_user.id == post.user_id %}
<div class="actions">
  <a class="button" href="{{ url_for('edit_post', post_id=post.id) }}">Edit</a>
  <form class="inline" method="post" action="{{ url_for('delete_post', post_id=post.id) }}">
    <button type="submit" class="danger">Delete</button>
  </form>
</div>
{% endif %}

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/post_form.html": `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

<form method="post" action="{{ action }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="body">Text</label>
  <textarea id="body" name="body" rows="8">{{ body }}</textarea>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
      "templates/register.html": `{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>

<p>Already registered? <a href="{{ url_for('login') }}">Log in</a>.</p>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.danger {
  background: #b3261e;
}

a.button {
  display: inline-block;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border-radius: 0.3rem;
  text-decoration: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 1.2rem 0;
}

.actions button {
  margin-top: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": ["Latest posts", "by ada"]}},
      {"method": "GET", "path": "/author/ada", "expect": {"status": 501, "contains": "Not built yet"}}
    ]
  },
    hints: ["TODO 1: copy the pattern from `login()`: `query = db.select(User).where(User.username == username)` and `author = db.session.execute(query).scalars().first()`. Then `if author is None:` and `abort(404)` on the next line. `abort` is already imported at the top.", "TODO 2: write a second query: `query = db.select(Post).where(Post.user_id == author.id).order_by(Post.id.desc())`, then `posts = db.session.execute(query).scalars().all()`, then `return render_template(\"author.html\", author=author, posts=posts)`.", "TODO 3: in `author.html`, loop with `{% for post in posts %}` ... `{% else %}` ... `{% endfor %}`. The `{% else %}` part of a loop runs when the list is empty. For the links, replace `{{ post.author.username }}` with `<a href=\"{{ url_for('author_page', username=post.author.username) }}\">{{ post.author.username }}</a>`.", "If the page shows nothing, check that `author_page()` returns the result of `render_template(...)`. If clicking a name gives a 404, check that the username in the link is lowercase: names are stored in lowercase."],
    solution: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    posts = db.relationship("Post", back_populates="author")


class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    body = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User", back_populates="posts")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("sample-password"))
        db.session.add(ada)
        db.session.add_all([
            Post(title="Welcome to the blog",
                 body="This blog grows one small step at a time.\\n\\nThe first step is a list of posts.",
                 author=ada),
            Post(title="Why small steps work",
                 body="Build one thing. Test it. Then build the next thing.",
                 author=ada),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_current_user():
    return {"current_user": current_user()}


def need_login():
    if current_user() is None:
        flash("Please log in first.", "info")
        return redirect(url_for("login"))
    return None


def check_registration(username, password, confirm):
    errors = []
    if len(username) < 3 or len(username) > 30:
        errors.append("The username needs 3 to 30 characters.")
    elif not all(ch.isascii() and (ch.isalnum() or ch == "_") for ch in username):
        errors.append("Use only letters, digits, and underscores in the username.")
    else:
        query = db.select(User).where(User.username == username)
        if db.session.execute(query).first() is not None:
            errors.append("That username is already taken.")

    if len(password) < 8:
        errors.append("The password needs at least 8 characters.")
    elif len(password) > 128:
        errors.append("The password can have at most 128 characters.")
    elif password != confirm:
        errors.append("The two passwords do not match.")
    return errors


def check_post(title, body):
    errors = []
    if not title:
        errors.append("Please enter a title.")
    elif len(title) > 100:
        errors.append("The title can have at most 100 characters.")
    if not body:
        errors.append("Please write something in the post.")
    elif len(body) > 5000:
        errors.append("The post can have at most 5000 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Post).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("index.html", posts=posts)


@app.route("/post/<int:post_id>")
def show_post(post_id):
    post = db.get_or_404(Post, post_id)
    return render_template("post.html", post=post)


@app.route("/author/<username>")
def author_page(username):
    query = db.select(User).where(User.username == username)
    author = db.session.execute(query).scalars().first()
    if author is None:
        abort(404)

    query = db.select(Post).where(Post.user_id == author.id).order_by(Post.id.desc())
    posts = db.session.execute(query).scalars().all()
    return render_template("author.html", author=author, posts=posts)


@app.route("/register", methods=["GET", "POST"])
def register():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        confirm = request.form.get("confirm", "")
        errors = check_registration(username, password, confirm)

        if not errors:
            user = User(username=username, password_hash=generate_password_hash(password))
            db.session.add(user)
            db.session.commit()
            flash("Your account is ready. Please log in.", "success")
            return redirect(url_for("login"))

    return render_template("register.html", username=username, errors=errors)


@app.route("/login", methods=["GET", "POST"])
def login():
    username = ""
    errors = []

    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        query = db.select(User).where(User.username == username)
        user = db.session.execute(query).scalars().first()

        if user is None or not check_password_hash(user.password_hash, password):
            errors.append("Wrong username or password.")
        else:
            session.clear()
            session["user_id"] = user.id
            flash(f"Welcome back, {user.username}!", "success")
            return redirect(url_for("index"))

    return render_template("login.html", username=username, errors=errors)


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You are logged out.", "info")
    return redirect(url_for("index"))


@app.route("/new", methods=["GET", "POST"])
def new_post():
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    title = ""
    body = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        errors = check_post(title, body)

        if not errors:
            post = Post(title=title, body=body, author=user)
            db.session.add(post)
            db.session.commit()
            flash("Your post is published.", "success")
            return redirect(url_for("show_post", post_id=post.id))

    return render_template("post_form.html", heading="Write a post", action=url_for("new_post"),
                           button="Publish", title=title, body=body, errors=errors)


@app.route("/post/<int:post_id>/edit", methods=["GET", "POST"])
def edit_post(post_id):
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    post = db.get_or_404(Post, post_id)
    if post.user_id != user.id:
        abort(403)

    title = post.title
    body = post.body
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        errors = check_post(title, body)

        if not errors:
            post.title = title
            post.body = body
            db.session.commit()
            flash("Your post is updated.", "success")
            return redirect(url_for("show_post", post_id=post.id))

    return render_template("post_form.html", heading="Edit post",
                           action=url_for("edit_post", post_id=post.id),
                           button="Save changes", title=title, body=body, errors=errors)


@app.route("/post/<int:post_id>/delete", methods=["POST"])
def delete_post(post_id):
    denied = need_login()
    if denied is not None:
        return denied

    user = current_user()
    post = db.get_or_404(Post, post_id)
    if post.user_id != user.id:
        abort(403)

    db.session.delete(post)
    db.session.commit()
    flash("Your post is deleted.", "info")
    return redirect(url_for("index"))


@app.errorhandler(403)
def forbidden(error):
    text = "You are not allowed to do that. Only the author can change or delete a post."
    return render_template("error.html", title="Not allowed", message=text), 403


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The post may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      "templates/author.html": `{% extends "base.html" %}
{% block title %}Posts by {{ author.username }}{% endblock %}
{% block content %}
<h1>Posts by {{ author.username }}</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
</article>
{% else %}
<p>{{ author.username }} has not written anything yet.</p>
{% endfor %}

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/base.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Small Steps Blog{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Small Steps Blog</a>
    <span class="spacer"></span>
    {% if current_user %}
    <a href="{{ url_for('new_post') }}">Write a post</a>
    <span class="who">Signed in as <strong>{{ current_user.username }}</strong></span>
    <form class="inline" method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('register') }}">Register</a>
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  {% if errors %}
  <div class="errors" role="alert">
    <ul>
      {% for error in errors %}
      <li>{{ error }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      "templates/error.html": `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/index.html": `{% extends "base.html" %}
{% block content %}
<h1>Latest posts</h1>

{% for post in posts %}
<article class="post-card">
  <h2><a href="{{ url_for('show_post', post_id=post.id) }}">{{ post.title }}</a></h2>
  <p class="meta">by <a href="{{ url_for('author_page', username=post.author.username) }}">{{ post.author.username }}</a></p>
</article>
{% else %}
<p>No posts yet.</p>
{% endfor %}
{% endblock %}
`,
      "templates/login.html": `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>

<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">

  <button type="submit">Log in</button>
</form>

<p>No account yet? <a href="{{ url_for('register') }}">Register</a>.</p>
{% endblock %}
`,
      "templates/post.html": `{% extends "base.html" %}
{% block title %}{{ post.title }}{% endblock %}
{% block content %}
<h1>{{ post.title }}</h1>
<p class="meta">by <a href="{{ url_for('author_page', username=post.author.username) }}">{{ post.author.username }}</a></p>

<div class="post-body">{{ post.body }}</div>

{% if current_user and current_user.id == post.user_id %}
<div class="actions">
  <a class="button" href="{{ url_for('edit_post', post_id=post.id) }}">Edit</a>
  <form class="inline" method="post" action="{{ url_for('delete_post', post_id=post.id) }}">
    <button type="submit" class="danger">Delete</button>
  </form>
</div>
{% endif %}

<p><a href="{{ url_for('index') }}">Back to all posts</a></p>
{% endblock %}
`,
      "templates/post_form.html": `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

<form method="post" action="{{ action }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="body">Text</label>
  <textarea id="body" name="body" rows="8">{{ body }}</textarea>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
      "templates/register.html": `{% extends "base.html" %}
{% block title %}Register{% endblock %}
{% block content %}
<h1>Create an account</h1>

<form method="post" action="{{ url_for('register') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" value="{{ username }}" autocomplete="username">
  <p class="hint">3 to 30 letters, digits, or underscores.</p>

  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="new-password">
  <p class="hint">At least 8 characters. Never use a real password in a practice app.</p>

  <label for="confirm">Password again</label>
  <input type="password" id="confirm" name="confirm" autocomplete="new-password">

  <button type="submit">Create account</button>
</form>

<p>Already registered? <a href="{{ url_for('login') }}">Log in</a>.</p>
{% endblock %}
`,
      "static/style.css": `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

nav a {
  color: #2f48b0;
  font-weight: 700;
  text-decoration: none;
}

.spacer {
  flex: 1;
}

form.inline {
  display: inline;
}

h1 {
  color: #2f48b0;
}

.post-card {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.8rem 1rem;
  margin: 1rem 0;
}

.post-card h2 {
  margin: 0 0 0.3rem;
  font-size: 1.2rem;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

.post-body {
  white-space: pre-wrap;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

.hint {
  margin: 0.2rem 0 0;
  color: #5b6280;
  font-size: 0.85rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.danger {
  background: #b3261e;
}

a.button {
  display: inline-block;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border-radius: 0.3rem;
  text-decoration: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 1.2rem 0;
}

.actions button {
  margin-top: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      {"method": "GET", "path": "/author/ada", "expect": {"status": 200, "contains": ["Posts by ada", "Welcome to the blog", "Why small steps work"]}},
      {"method": "GET", "path": "/author/nobody", "expect": {"status": 404, "contains": "Page not found"}},
      {"method": "GET", "path": "/", "expect": {"status": 200, "contains": "href=\"/author/ada\""}},
      {"method": "GET", "path": "/post/1", "expect": {"status": 200, "contains": "href=\"/author/ada\""}},
      {"method": "POST", "path": "/register", "expect": {"status": 302, "location": "/login"}, "data": {"username": "grace", "password": "correct-horse", "confirm": "correct-horse"}},
      {"method": "GET", "path": "/author/grace", "expect": {"status": 200, "contains": ["Posts by grace", "has not written anything yet."]}}
    ]
  },
    solutionMd: `The new route follows the same idea as the others. **Find** the author, and answer \`404\` if there is none (\`abort(404)\`). **Query** the posts with a \`where\` on \`user_id\`, so only that author's posts come back. **Render** a template. The \`{% for %}...{% else %}\` in the template covers the author who has no posts yet. The names in the other templates became links with \`url_for('author_page', username=...)\`.

The page is meant for everybody, so there is no \`need_login()\`. Compare this with \`edit_post()\`, which has three checks, and you can see how to decide: a route that **changes** things or shows **private** things needs checks. A public, read-only page does not.`,
    output: `Practice browser:
/author/ada : "Posts by ada" with "Why small steps work" and "Welcome to the blog"
/ and /post/1 : the "by ada" line is now a link to /author/ada
/author/nobody : "Page not found"
/author/grace for a new user without posts : "Posts by grace" and "grace has not written anything yet."

Server log:
GET /author/ada  →  200 OK
GET /author/nobody  →  404 NOT FOUND`
  },
  quiz: [
    {
      q: `A user is logged in. They type /post/7/edit for a post written by someone else. Which question does the server answer with 403?`,
      answer: 2,
      options: [
        [`Who are you? (authentication)`, `No. The user is already logged in, so the app knows who they are. That question was answered at login.`],
        [`Is the password strong enough?`, `No. The password was checked at registration. It has nothing to do with this request.`],
        [`Are you allowed to do this? (authorization)`, `Yes. The app knows who the user is, and the route compares the post's author with the logged-in user. They differ, so the answer is \`403 FORBIDDEN\`.`],
        [`Is the cookie signed?`, `The signature is checked on every request, but a valid signature only says the cookie was not changed. It does not say what the user may do.`]
      ]
    },
    {
      q: `Why does the User model have a \`password_hash\` column and no \`password\` column?`,
      answer: 0,
      options: [
        [`So that a copy of the database does not reveal anybody's password, not even to the developer`, `Yes. Only a salted, slow hash is stored. It can be checked against a typed password, but nobody can read the password out of it.`],
        [`Because a hash makes the database smaller`, `No. A scrypt hash is 162 characters long, longer than most passwords.`],
        [`Because Flask refuses to store a column named \`password\``, `No. Flask does not care about column names. The name \`password_hash\` is only a reminder for people.`],
        [`Because a hash is encrypted, and encrypted text can be turned back into the password`, `No. A hash is one-way: it cannot be turned back. (And that is the point.)`]
      ]
    },
    {
      q: `Which line correctly checks a login password?`,
      answer: 1,
      options: [
        [`\`if user.password_hash == generate_password_hash(typed):\``, `No. Every call to \`generate_password_hash\` uses a new random salt, so the two strings are never equal. Every login would fail.`],
        [`\`if check_password_hash(user.password_hash, typed):\``, `Yes. It takes the salt out of the stored hash, hashes the typed password with it, and compares. The stored hash is the first argument.`],
        [`\`if user.password_hash == typed:\``, `No. A hash and a password are different strings. They never match, even for the right password.`],
        [`\`if check_password_hash(typed, user.password_hash):\``, `No. The arguments are in the wrong order. The function does not crash, it quietly returns \`False\`, and every login fails.`]
      ]
    },
    {
      q: `What may you safely put in the session cookie of a login?`,
      answer: 3,
      options: [
        [`The user's password, because the cookie is encrypted`, `No. Flask's session cookie is signed, **not** encrypted. Anyone can read it.`],
        [`The password hash, because a hash cannot be reversed`, `No. Readable hashes can be attacked with guesses, and there is no reason to hand them out. Keep secrets out of cookies.`],
        [`Nothing: a cookie cannot hold a login`, `No. The session is exactly where Flask keeps who is logged in.`],
        [`The user's id: a number, which only identifies the user`, `Yes. The id is not a secret, and the signature stops anyone from changing it, as long as the secret key is private.`]
      ]
    },
    {
      q: `The post page shows the Edit button only to the author. Is the post now protected from other users?`,
      answer: 2,
      options: [
        [`Yes, because other users cannot click a button they do not see`, `No. Anyone can type the address or send a POST by hand. The browser does not need the button.`],
        [`Yes, as long as the button is hidden with CSS as well`, `No. Hiding things in the page, in any way, is only appearance. Visitors control their own browsers.`],
        [`No. The route must check on the server that the logged-in user is the author, and call \`abort(403)\` if not`, `Yes. The hidden button is a courtesy. The check in the route is the protection.`],
        [`No. Only a second hidden form field with the user's id would protect it`, `No. A hidden field can be changed by the visitor, so it protects nothing. Who is logged in must come from the session.`]
      ]
    }
  ],
  recap: ["**Authentication** asks \"who are you?\" (log in). **Authorization** asks \"are you allowed?\" (a check in every protected route). Being logged in answers only the first question.", "Never store passwords. Store a **password hash** in a long column (`db.String(255)`). `generate_password_hash(password)` adds a random **salt** and runs a slow recipe. `check_password_hash(stored_hash, typed)` checks a login. Never compare with `==`.", "A login is `session.clear()` and then `session[\"user_id\"] = user.id`. The session cookie is **signed, not encrypted**: readable, not changeable without the key. Put only the id in it, never a password.", "A forged login needs only the secret key. The placeholder key is for learning. A real site needs a private `SECRET_KEY` (lesson 7.5).", "`current_user()` returns the logged-in `User` or `None` (also for a deleted user). A **context processor** gives every template the variable `current_user`.", "A small helper such as `need_login()` at the top of each protected route returns a redirect or `None`. The route must `return` the redirect.", "Never trust the browser for who the user is. Take the author from the session, not from a form. **Hiding a button is not security**: check ownership on the server and answer `abort(403)`.", "Use one message for a wrong name and a wrong password. Log out with a POST. After a change, redirect.", "This is a learning project: it has no CSRF protection, no HTTPS, and no limit on login tries. Lesson 7.4 covers CSRF protection, and lesson 7.5 covers HTTPS and the real key. Real projects often use Flask-Login."]
};
