/* Module 7, lesson 4: Security basics. One small app with holes on purpose is hardened step by step. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m7-4'] = {
  id: 'm7-4',
  minutes: 100,
  goal: [
    'use one idea to find most holes: every place where outside text enters another language (HTML, SQL, a URL) needs its own protection',
    'show four attacks on **your own** practice app, explain why they work, and close each hole',
    'explain [[CSRF|csrf]], protect forms with a token that you wrote yourself, and name the package that real projects use',
    'say what [[SameSite|samesite]] cookies cover and what they do not',
    'explain what an [[environment variable]] is, set one in your terminal, and make the app refuse to start without a `SECRET_KEY`',
    'go through one checklist, **Doors, People, Secrets, Settings**, before any app goes public'
  ],
  analogy: {
    icon: '🏪',
    md: `Think of a small shop that you ran from your kitchen table. Only you came in, so you never locked anything. Now you rent a room **on a busy street**. The goods are the same, but strangers walk past all day. Before you open, you check four things:

- **The doors.** Everything that comes in goes through a door: the front door, the delivery hatch, the letter box. Each door needs **its own** lock. A good lock on the front door does nothing for the hatch.
- **The people.** A badge says *who* somebody is. It does not say that they may open *this* drawer. And if a stranger slips an order form into a customer's bag, the customer hands it to you without knowing. So you also ask: *did you mean to order this?*
- **The secrets.** The key to the safe is not taped to the wall, where everybody who sees a photo of the shop can copy it.
- **The settings.** The open toolbox and the notes on the wall were handy while you were building. They are put away before the first customer comes in.

**Doors, People, Secrets, Settings.** Those four words are the plan of this lesson, and they are the checklist you will use before you put any app on the internet.`
  },
  explain: `Until now, the only visitor of your apps was you. In lesson [7.5](#/lesson/m7-5) that changes: anybody in the world can send your app a request. Most visitors are friendly. Some are curious. A few are programs that try the same well-known tricks on every website they find, day and night. They do not know you, and they do not need to.

The good news: a small number of habits stops the common attacks. You already have half of them from earlier lessons. This lesson collects them, adds the missing ones, and shows you **why** each one works.

### Never trust input

Everything that arrives in a request was chosen by the person, or the program, that sent it: form fields, the address, the search text after \`?\`, JSON, hidden fields, even cookies. The page you made is only a suggestion. Lesson [4.6](#/lesson/m4-6) showed that anybody can send a \`POST\` without ever opening your form. So **the server checks everything, every time**. Checks in the browser are a comfort for the visitor, not a protection.

### One idea that explains most attacks

Text is harmless while it is only text. It becomes dangerous at the moment it is placed **inside another language**, because that language has characters with a special meaning:

| The text enters... | What has power there | What goes wrong | The protection |
|---|---|---|---|
| **HTML** | \`<\` starts a tag | typed text becomes part of the page and can run code ([[XSS|xss]]) | escaping: \`{{ ... }}\` in Jinja, \`textContent\` in JavaScript |
| **SQL** | \`'\` ends a text value | typed text becomes part of the query ([[SQL injection|sql injection]]) | [[placeholders|placeholder]], also called bound parameters |
| **a URL** in a link | the beginning, such as \`javascript:\` | a click runs code instead of opening a page | accept only \`http://\` and \`https://\` |

> **Every place where outside text enters another language needs its own protection.** Escaping for HTML does nothing for SQL. A placeholder does nothing for a link.

These places are the **doors** of your app. When you write a new line of code, ask: *is outside text going into another language here?* If so, use the lock that belongs to that door.

### How this lesson works

The whole lesson is one mini-project: **harden a small, complete app that has holes on purpose**. You try each attack on your own practice app, see what goes wrong, and then close the hole. At the end you have a safe version of the same app, and you know what each line is for.

:::warn Only on your own app
Every attack here is harmless: it changes a background color or shows a made-up message. Try them **only** in the practice area or on your own computer. Trying them on a website that belongs to somebody else is against the law in many countries, even if you only want to look.
:::`,
  sections: [
    {
      h: 'The practice app: a Study Wall with holes on purpose',
      md: `The **Study Wall** is a board for a study group. Members log in, pin messages, add a link if they like, and search. A message can be marked **private**, and then only its author should see it. There are two practice accounts, so this app needs no register page (lesson [6.2](#/lesson/m6-2) has one).

\`\`\`text
study-wall/
├── app.py                  <- the routes (this version has holes!)
├── templates/
│   ├── base.html           <- the page frame, the menu, and the flash messages
│   ├── index.html          <- the search box, the wall, and the form for a new message
│   └── login.html          <- the login form
└── static/
    ├── style.css           <- colors and spacing
    └── other-site.html     <- plays the part of a stranger's website (used later)
\`\`\`

\`templates/base.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Study Wall{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Study Wall</a>
    {% if current_user %}
    <span>Signed in as <strong>{{ current_user.username }}</strong></span>
    <form method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

\`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>Study Wall</h1>
{% if current_user %}

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search the wall</label>
  <input type="text" id="q" name="q" value="{{ word }}">
  <button type="submit">Search</button>
</form>

{% for message in messages %}
<article class="message">
  <p>{{ message.body|safe }}</p>
  {% if message.link %}
  <p><a href="{{ message.link }}">Open the link</a></p>
  {% endif %}
  <p class="meta">by {{ message.author.username }}{% if message.private %} (private){% endif %}</p>
  {% if message.user_id == current_user.id %}
  <form method="post" action="{{ url_for('delete', message_id=message.id) }}">
    <button type="submit" class="small">Delete</button>
  </form>
  {% endif %}
</article>
{% else %}
<p>No messages found.</p>
{% endfor %}

<h2>Pin a message</h2>
<form method="post" action="{{ url_for('add') }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <label for="link">Link (you may leave this empty)</label>
  <input type="text" id="link" name="link">
  <label><input type="checkbox" name="private" value="yes"> Private: only I can see it</label>
  <button type="submit">Pin it</button>
</form>

{% else %}
<p>Please <a href="{{ url_for('login') }}">log in</a> to see the wall.</p>
{% endif %}
{% endblock %}
\`\`\`

\`templates/login.html\`:

\`\`\`html
{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>
<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" autocomplete="username">
  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">
  <button type="submit">Log in</button>
</form>
<p class="meta">Practice accounts: ada / ada-practice and grace / grace-practice</p>
{% endblock %}
\`\`\`

\`static/other-site.html\` is **not** part of the app. It plays the website of a stranger. Ignore it until the section about CSRF:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Cute cats</title>
</head>
<body>
  <h1>Cute cats, free!</h1>
  <form method="post" action="http://127.0.0.1:5000/add">
    <input type="hidden" name="body" value="I love spam. Buy more spam!">
    <button type="submit">Show me the cats</button>
  </form>
</body>
</html>
\`\`\`

\`static/style.css\` holds only colors and spacing. You find it as a tab in the practice area below, where the button **Copy this file** copies it.

### Before you attack anything

Read \`app.py\` below. The notes point at the lines that matter in this lesson. Then open **Run this step here** and press **Run app**. This is the **first lab**, and the next three sections use it. First, be a normal member: click **Log in**, sign in as \`ada\` with the password \`ada-practice\`, and look at the wall. You see two messages. There is a third one, a private message by \`grace\`, and the app does not show it to you.

It looks finished, and every button works. **An app with holes looks exactly like an app without holes.** That is why you need to know where to look.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config["SECRET_KEY"] = "dev-only-change-me"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///wall.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)


class Message(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    body = db.Column(db.String(300), nullable=False)
    link = db.Column(db.String(300), nullable=False, default="")
    private = db.Column(db.Boolean, nullable=False, default=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("ada-practice"))
        grace = User(username="grace", password_hash=generate_password_hash("grace-practice"))
        db.session.add_all([
            Message(body="Who wants to study loops on Monday?", author=ada),
            Message(body="Me! I will bring snacks.", author=grace),
            Message(body="Surprise party for Ada on Friday.", private=True, author=grace),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_to_templates():
    return {"current_user": current_user()}


def check_message(body, link):
    if not body:
        return "Please write a message."
    if len(body) > 300 or len(link) > 300:
        return "The message and the link can have at most 300 characters each."
    return ""


@app.route("/")
def index():
    user = current_user()
    word = request.args.get("q", "").strip()
    messages = []

    if user is not None:
        query = db.select(Message).where(db.or_(Message.private.is_(False), Message.user_id == user.id))
        if word:
            query = query.where(db.text(f"message.body LIKE '%{word}%'"))
        messages = db.session.execute(query.order_by(Message.id)).scalars().all()

    return render_template("index.html", messages=messages, word=word)


@app.route("/add", methods=["POST"])
def add():
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    body = request.form.get("body", "").strip()
    link = request.form.get("link", "").strip()
    error = check_message(body, link)
    if error:
        flash(error, "error")
    else:
        private = request.form.get("private") == "yes"
        db.session.add(Message(body=body, link=link, private=private, author=user))
        db.session.commit()
        flash("Your message is on the wall.", "success")
    return redirect(url_for("index"))


@app.route("/message/<int:message_id>/delete", methods=["POST"])
def delete(message_id):
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    message = db.get_or_404(Message, message_id)
    db.session.delete(message)
    db.session.commit()
    flash("The message is deleted.", "success")
    return redirect(url_for("index"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        user = db.session.execute(db.select(User).where(User.username == username)).scalars().first()
        if user is not None and check_password_hash(user.password_hash, password):
            session.clear()
            session["user_id"] = user.id
            return redirect(url_for("index"))
        flash("Wrong username or password.", "error")
    return render_template("login.html")


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)
`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Study Wall{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Study Wall</a>
    {% if current_user %}
    <span>Signed in as <strong>{{ current_user.username }}</strong></span>
    <form method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Study Wall</h1>
{% if current_user %}

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search the wall</label>
  <input type="text" id="q" name="q" value="{{ word }}">
  <button type="submit">Search</button>
</form>

{% for message in messages %}
<article class="message">
  <p>{{ message.body|safe }}</p>
  {% if message.link %}
  <p><a href="{{ message.link }}">Open the link</a></p>
  {% endif %}
  <p class="meta">by {{ message.author.username }}{% if message.private %} (private){% endif %}</p>
  {% if message.user_id == current_user.id %}
  <form method="post" action="{{ url_for('delete', message_id=message.id) }}">
    <button type="submit" class="small">Delete</button>
  </form>
  {% endif %}
</article>
{% else %}
<p>No messages found.</p>
{% endfor %}

<h2>Pin a message</h2>
<form method="post" action="{{ url_for('add') }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <label for="link">Link (you may leave this empty)</label>
  <input type="text" id="link" name="link">
  <label><input type="checkbox" name="private" value="yes"> Private: only I can see it</label>
  <button type="submit">Pin it</button>
</form>

{% else %}
<p>Please <a href="{{ url_for('login') }}">log in</a> to see the wall.</p>
{% endif %}
{% endblock %}
`,
          'templates/login.html': `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>
<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" autocomplete="username">
  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">
  <button type="submit">Log in</button>
</form>
<p class="meta">Practice accounts: ada / ada-practice and grace / grace-practice</p>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

.message {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.4rem 1rem;
  margin: 0.8rem 0;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

label {
  display: block;
  margin-top: 0.6rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin: 0.6rem 0;
  padding: 0.4rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
}

.flash.error {
  background: #fde8e4;
}
`,
          'static/other-site.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Cute cats</title>
</head>
<body>
  <h1>Cute cats, free!</h1>
  <form method="post" action="http://127.0.0.1:5000/add">
    <input type="hidden" name="body" value="I love spam. Buy more spam!">
    <button type="submit">Show me the cats</button>
  </form>
</body>
</html>
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'to see the wall' } },
          { method: 'POST', path: '/login', data: { username: 'ada', password: 'nope' }, expect: { status: 200, contains: 'Wrong username or password.' } },
          { method: 'POST', path: '/login', data: { username: 'ada', password: 'ada-practice' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['Who wants to study loops', 'Me! I will bring snacks.'] } },
          { method: 'GET', path: '/?q=%25\'%20OR%201%3D1%20--', expect: { status: 200, contains: 'Surprise party for Ada' } },
          {
            method: 'POST',
            path: '/add',
            data: { body: '<img src="x" onerror="document.body.style.background=\'gold\'">', link: 'javascript:void(document.body.style.background=\'gold\')' },
            expect: { status: 302 }
          },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['<p><img src="x" onerror=', 'href="javascript:void('] } },
          { method: 'GET', path: '/static/other-site.html', expect: { status: 200, contains: 'Cute cats' } },
          { method: 'POST', path: '/add', data: { body: 'I love spam. Buy more spam!' }, expect: { status: 302 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'I love spam. Buy more spam!' } },
          { method: 'POST', path: '/message/2/delete', expect: { status: 302 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'The message is deleted.' } }
        ],
        notes: {
          6: [
            '**Hole:** the key that signs the login cookie is written in the code.',
            'Everybody who can read this file can be any user. You fix it in the part about secrets.'
          ],
          18: ['Each message has an author (`user_id`) and can be private.', 'The app must respect both, everywhere.'],
          35: ['A private message by grace, with the number 3.', 'Only grace should ever see it.'],
          67: ['Public messages, or the user\'s own.', 'This part is right.'],
          69: ['**Hole:** an f-string puts the visitor\'s text into SQL.', 'Door 2.'],
          82: ['Reads the link that the visitor typed.', '**Hole:** `check_message()` does not look at how it starts. Door 3.'],
          94: ['The address for deleting a message.', 'The number is input: anybody can type any number.'],
          100: ['Loads the message with this number.', '**Hole:** nobody asks whether it belongs to this user.'],
          128: ['**Hole:** debug mode is switched on in the code.', 'If this file runs on a public computer, so does the debugger.']
        }
      }
    },
    {
      h: 'Door 1: text that goes into HTML',
      md: `### Try it

Scroll up to the first lab. Logged in as \`ada\`, pin this message:

\`\`\`text
<img src="x" onerror="document.body.style.background='gold'">
\`\`\`

The page turns gold, and the wall does not show your text. The browser read it as **HTML**: it built an \`<img>\` element, could not find a picture called \`x\`, and ran the code in \`onerror\`. This is cross-site scripting, [[XSS|xss]], which you met in lesson [6.3](#/lesson/m6-3).

Gold is harmless. But the message is stored on the wall, so the code runs in the browser of **every member** who opens the page. It could press buttons in their name, or show a false login form.

### The cause

One word in \`index.html\`:

\`\`\`html
<p>{{ message.body|safe }}</p>
\`\`\`

Jinja [[escapes|escaping]] every \`{{ ... }}\` by itself: \`<\` becomes \`&lt;\`, and the browser shows the character instead of obeying it (lesson [4.4](#/lesson/m4-4)). The filter \`|safe\` switches that off. It does not *make* text safe. It *claims* that the text is already safe. People add it because they want bold text in messages, and it opens the door.

### The fix

\`\`\`html
<p>{{ message.body }}</p>
\`\`\`

Open the tab \`templates/index.html\` in the lab, remove \`|safe\`, press **Run app**, log in again, and pin the same message. (Each press of **Run app** starts with a fresh database and logs you out.) Now the wall shows the characters exactly as you typed them.

### The same door in JavaScript

Jinja protects only what Jinja writes. In a page that builds its list with JavaScript, **you** hold the lock:

| Code | It treats the text as | With a visitor's text |
|---|---|---|
| Jinja: \`{{ text }}\` | plain text (escaped) | safe |
| Jinja: \`{{ text|safe }}\` | HTML | dangerous |
| JavaScript: \`element.textContent = text\` | plain text | safe |
| JavaScript: \`element.innerHTML = text\` | HTML | dangerous |

The server cannot solve this for your JavaScript: a JSON answer correctly contains the text as it was typed. The protection belongs **at the door**, in the line that puts the text on the page.`
    },
    {
      h: 'Door 2: text that goes into SQL',
      md: `### A clue first

In the first lab, log in and search the wall for this text:

\`\`\`text
o'clock
\`\`\`

The app crashes with a \`500\`, and the server log says:

\`\`\`text
sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) near "clock": syntax error
\`\`\`

Errors are clues, not failures, and this one is a loud clue. A visitor typed an ordinary word, and the database complained about **syntax**. So the typed text was read as part of the SQL.

### Try it

Go back to the wall: type \`/\` in the address bar, choose \`GET\`, and press **Go**. Now search for this. Type it exactly, with the two dashes at the end:

\`\`\`text
%' OR 1=1 --
\`\`\`

The wall shows **"Surprise party for Ada on Friday."**, the private message by \`grace\`. You are logged in as \`ada\`. Here is the end of the query that the database received (\`?\` stands for ada's user number):

\`\`\`sql
WHERE (message.private IS 0 OR message.user_id = ?) AND message.body LIKE '%%' OR 1=1 --%' ORDER BY message.id
\`\`\`

- The typed \`'\` ended the text value too early.
- \`OR 1=1\` became part of the condition. It is always true, so every message fits, private ones included.
- \`--\` starts a comment in SQL, so the rest of the line is ignored.

### The cause

\`\`\`python
query = query.where(db.text(f"message.body LIKE '%{word}%'"))
\`\`\`

You met [[SQL injection|sql injection]] in lesson [5.3](#/lesson/m5-3) with plain \`sqlite3\`. Many people believe that an [[ORM|orm]] such as Flask-SQLAlchemy makes it impossible. It does not. \`db.text(...)\` means "here is a piece of raw SQL that I wrote myself", and the f-string glues the visitor's text into it.

### The fix

Let SQLAlchemy build the condition. It sends the word **separately** from the SQL, as a bound parameter, so the database never reads it as SQL:

\`\`\`python
query = query.where(Message.body.contains(word, autoescape=True))
\`\`\`

\`contains()\` means "the text appears somewhere in this column". \`autoescape=True\` handles one more detail: in a \`LIKE\` search, \`%\` and \`_\` stand for "anything", and now they are treated as ordinary characters.

If you really need raw SQL one day, write a named placeholder (a colon and a name) and hand over the value next to it:

\`\`\`python
query = query.where(db.text("message.body LIKE :pattern").bindparams(pattern=f"%{word}%"))
\`\`\`

The f-string here is fine: it builds a **value**, not SQL.

Change the line in \`app.py\` in the lab, press **Run app**, log in, and repeat both searches. \`o'clock\` gives "No messages found.", and so does the attack.`
    },
    {
      h: 'Door 3: text that goes into a link',
      md: `### Look at it

In the first lab, pin any message, and put this in the **Link** field:

\`\`\`text
javascript:void(document.body.style.background='gold')
\`\`\`

Then open **Show the raw HTTP response** and look for your link:

\`\`\`html
<a href="javascript:void(document.body.style.background=&#39;gold&#39;)">Open the link</a>
\`\`\`

Jinja did its work: even the quote marks are escaped. But the danger does not need any special HTML character. An address starts with a [[scheme]], such as \`https\`. The scheme \`javascript\` tells the browser: "do not open a page, **run this code**". In a real browser, a click on that link turns the page gold. (We tested it in Microsoft Edge. The practice browser sends every click to your own app instead, so there you get a "Not Found" page.)

Lesson [5.5](#/lesson/m5-5) promised to explain this case. It shows why each door needs its own lock: escaping is the right protection for HTML, and it does **nothing** about the meaning of an address.

### The fix

Check the beginning on the server, **before** the link is stored:

\`\`\`python
if link and not link.lower().startswith(("http://", "https://")):
    return "The link must start with http:// or https://."
\`\`\`

Notice the direction. The code does not search for the bad word \`javascript\`. It names the two beginnings that are **allowed** and refuses everything else. That is an [[allow list]]. A list of bad things is never complete: capital letters, a line break hidden in the word, or a scheme you have never heard of would slip through.

Add the check to \`check_message()\` in the lab, above its last line \`return ""\`, and try the link again. You see a red message, and nothing is stored.`
    },
    {
      h: 'Checkpoint 1: the three doors are closed',
      md: `Here is the complete \`app.py\` after the three fixes. If your own version in the lab does not work, compare it with this one. In \`templates/index.html\`, the only change is that \`|safe\` is gone:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>Study Wall</h1>
{% if current_user %}

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search the wall</label>
  <input type="text" id="q" name="q" value="{{ word }}">
  <button type="submit">Search</button>
</form>

{% for message in messages %}
<article class="message">
  <p>{{ message.body }}</p>
  {% if message.link %}
  <p><a href="{{ message.link }}">Open the link</a></p>
  {% endif %}
  <p class="meta">by {{ message.author.username }}{% if message.private %} (private){% endif %}</p>
  {% if message.user_id == current_user.id %}
  <form method="post" action="{{ url_for('delete', message_id=message.id) }}">
    <button type="submit" class="small">Delete</button>
  </form>
  {% endif %}
</article>
{% else %}
<p>No messages found.</p>
{% endfor %}

<h2>Pin a message</h2>
<form method="post" action="{{ url_for('add') }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <label for="link">Link (you may leave this empty)</label>
  <input type="text" id="link" name="link">
  <label><input type="checkbox" name="private" value="yes"> Private: only I can see it</label>
  <button type="submit">Pin it</button>
</form>

{% else %}
<p>Please <a href="{{ url_for('login') }}">log in</a> to see the wall.</p>
{% endif %}
{% endblock %}
\`\`\`

The other files did not change. Run this step (it is the **second lab**) and repeat all three attacks. Each one now ends as plain text, as an empty search, or as a polite refusal.

Two holes remain, and they have nothing to do with special characters. They are about **people**.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config["SECRET_KEY"] = "dev-only-change-me"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///wall.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)


class Message(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    body = db.Column(db.String(300), nullable=False)
    link = db.Column(db.String(300), nullable=False, default="")
    private = db.Column(db.Boolean, nullable=False, default=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("ada-practice"))
        grace = User(username="grace", password_hash=generate_password_hash("grace-practice"))
        db.session.add_all([
            Message(body="Who wants to study loops on Monday?", author=ada),
            Message(body="Me! I will bring snacks.", author=grace),
            Message(body="Surprise party for Ada on Friday.", private=True, author=grace),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


@app.context_processor
def add_to_templates():
    return {"current_user": current_user()}


def check_message(body, link):
    if not body:
        return "Please write a message."
    if len(body) > 300 or len(link) > 300:
        return "The message and the link can have at most 300 characters each."
    if link and not link.lower().startswith(("http://", "https://")):
        return "The link must start with http:// or https://."
    return ""


@app.route("/")
def index():
    user = current_user()
    word = request.args.get("q", "").strip()
    messages = []

    if user is not None:
        query = db.select(Message).where(db.or_(Message.private.is_(False), Message.user_id == user.id))
        if word:
            query = query.where(Message.body.contains(word, autoescape=True))
        messages = db.session.execute(query.order_by(Message.id)).scalars().all()

    return render_template("index.html", messages=messages, word=word)


@app.route("/add", methods=["POST"])
def add():
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    body = request.form.get("body", "").strip()
    link = request.form.get("link", "").strip()
    error = check_message(body, link)
    if error:
        flash(error, "error")
    else:
        private = request.form.get("private") == "yes"
        db.session.add(Message(body=body, link=link, private=private, author=user))
        db.session.commit()
        flash("Your message is on the wall.", "success")
    return redirect(url_for("index"))


@app.route("/message/<int:message_id>/delete", methods=["POST"])
def delete(message_id):
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    message = db.get_or_404(Message, message_id)
    db.session.delete(message)
    db.session.commit()
    flash("The message is deleted.", "success")
    return redirect(url_for("index"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        user = db.session.execute(db.select(User).where(User.username == username)).scalars().first()
        if user is not None and check_password_hash(user.password_hash, password):
            session.clear()
            session["user_id"] = user.id
            return redirect(url_for("index"))
        flash("Wrong username or password.", "error")
    return render_template("login.html")


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)
`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Study Wall{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Study Wall</a>
    {% if current_user %}
    <span>Signed in as <strong>{{ current_user.username }}</strong></span>
    <form method="post" action="{{ url_for('logout') }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Study Wall</h1>
{% if current_user %}

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search the wall</label>
  <input type="text" id="q" name="q" value="{{ word }}">
  <button type="submit">Search</button>
</form>

{% for message in messages %}
<article class="message">
  <p>{{ message.body }}</p>
  {% if message.link %}
  <p><a href="{{ message.link }}">Open the link</a></p>
  {% endif %}
  <p class="meta">by {{ message.author.username }}{% if message.private %} (private){% endif %}</p>
  {% if message.user_id == current_user.id %}
  <form method="post" action="{{ url_for('delete', message_id=message.id) }}">
    <button type="submit" class="small">Delete</button>
  </form>
  {% endif %}
</article>
{% else %}
<p>No messages found.</p>
{% endfor %}

<h2>Pin a message</h2>
<form method="post" action="{{ url_for('add') }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <label for="link">Link (you may leave this empty)</label>
  <input type="text" id="link" name="link">
  <label><input type="checkbox" name="private" value="yes"> Private: only I can see it</label>
  <button type="submit">Pin it</button>
</form>

{% else %}
<p>Please <a href="{{ url_for('login') }}">log in</a> to see the wall.</p>
{% endif %}
{% endblock %}
`,
          'templates/login.html': `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>
<form method="post" action="{{ url_for('login') }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" autocomplete="username">
  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">
  <button type="submit">Log in</button>
</form>
<p class="meta">Practice accounts: ada / ada-practice and grace / grace-practice</p>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

.message {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.4rem 1rem;
  margin: 0.8rem 0;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

label {
  display: block;
  margin-top: 0.6rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin: 0.6rem 0;
  padding: 0.4rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
}

.flash.error {
  background: #fde8e4;
}
`,
          'static/other-site.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Cute cats</title>
</head>
<body>
  <h1>Cute cats, free!</h1>
  <form method="post" action="http://127.0.0.1:5000/add">
    <input type="hidden" name="body" value="I love spam. Buy more spam!">
    <button type="submit">Show me the cats</button>
  </form>
</body>
</html>
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'to see the wall' } },
          { method: 'POST', path: '/login', data: { username: 'ada', password: 'ada-practice' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/?q=o%27clock', expect: { status: 200, contains: 'No messages found.' } },
          { method: 'GET', path: '/?q=%25\'%20OR%201%3D1%20--', expect: { status: 200, contains: 'No messages found.' } },
          { method: 'GET', path: '/?q=snacks', expect: { status: 200, contains: 'I will bring snacks.' } },
          { method: 'POST', path: '/add', data: { body: '<img src="x" onerror="document.body.style.background=\'gold\'">' }, expect: { status: 302 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: '&lt;img src=' } },
          { method: 'POST', path: '/add', data: { body: 'A link', link: 'javascript:void(document.body.style.background=\'gold\')' }, expect: { status: 302 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'The link must start with http:// or https://.' } },
          { method: 'POST', path: '/add', data: { body: 'Good link', link: 'https://example.com/' }, expect: { status: 302 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'href="https://example.com/"' } },
          { method: 'POST', path: '/add', data: { body: 'I love spam. Buy more spam!' }, expect: { status: 302 } },
          { method: 'POST', path: '/message/2/delete', expect: { status: 302 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'The message is deleted.' } }
        ],
        notes: {
          57: ['**New.** If there is a link, it must begin with one of these two texts.', 'Door 3: an allow list for addresses.'],
          58: ['**New.** The message for a refused link.', 'It says what is allowed.'],
          71: ['**Changed.** SQLAlchemy builds the condition and sends the word separately.', 'Door 2: a bound parameter is never read as SQL.'],
          102: ['Unchanged: still nobody asks whose message it is.', 'The next section closes this hole.']
        }
      }
    },
    {
      h: 'People: who are you, and is this yours?',
      md: `Lesson [6.2](#/lesson/m6-2) separated two questions:

- **[[Authentication|authentication]]:** who are you? The login answers it.
- **[[Authorization|authorization]]:** may *you* do *this* to *that thing*? Every single route has to answer it.

### Try it

In the second lab, log in as \`ada\`. Grace's message has no **Delete** button, so all looks well. Now use the address bar of the practice browser: choose the method \`POST\`, type \`/message/2/delete\`, and press **Go**.

Grace's message is gone. The app asked "are you logged in?" and forgot to ask "is this message yours?". **Hiding a button is not a protection.** The number in an address is input like any other, and anybody can count: 1, 2, 3.

### The fix

\`\`\`python
message = db.get_or_404(Message, message_id)
if message.user_id != user.id:
    abort(404)
\`\`\`

The last two lines are new. They stand after the message is loaded and **before** anything is changed. You need this check in every route that shows, edits, or deletes something that belongs to a person.

Add the two lines to \`delete()\` in the second lab, and add \`abort\` to the names in the first line, \`from flask import ...\`. Press **Run app**, log in, and send the same \`POST\` again. The answer is "Not Found", and grace's message is still on the wall. Your own messages can still be deleted with their buttons.

Why \`404\` here, when lesson 6.2 answered \`403\`? The blog's posts were public, so there was nothing to hide. Here, a \`403\` ("not allowed") would tell a stranger that private message 3 **exists**. A \`404\` gives away nothing. Both stop the attack.

### What about an API?

In lesson [6.3](#/lesson/m6-3) you built an API, and the lesson said honestly: there is no login, so everybody who can reach it can delete every book. The rules for an API are the same as for pages. Only the answers look different:

1. **Is somebody logged in?** If not, answer \`401\` with a short JSON message. (A page redirects to the login instead.)
2. **Is this item theirs?** If not, answer \`404\` or \`403\`.
3. **Is the data acceptable?** If not, answer \`400\`.

"Only my page knows the address" is no protection. Everybody can open the browser's developer tools and read which addresses a page calls. In the exercise at the end of this lesson, you close exactly this hole in an API.`
    },
    {
      h: 'People: did you mean to do that? (CSRF)',
      md: `This is the attack that lessons 4.6, 5.5 and 6.2 promised to explain. It is the hardest one in this lesson, so take it slowly.

### Try it

In the second lab, log in as \`ada\`. Then choose \`GET\`, type \`/static/other-site.html\` in the address bar, and press **Go**. Imagine that this page lives on a **different website**, and that somebody sent you the link. Press **Show me the cats**.

You are back on the Study Wall, and there is a new message, "I love spam. Buy more spam!", **signed by ada**. You never wrote it.

### What happened

\`\`\`text
1. You log in to the Study Wall.
      Your browser keeps the session cookie.

2. You visit the stranger's page. It contains a form with a hidden field:
      <form method="post" action="http://127.0.0.1:5000/add">

3. You press its button. (A real attack page presses it for you, with a line of JavaScript.)

4. Your browser sends  POST /add  to the Study Wall,
      and adds your cookie, because the cookie belongs to that address.

5. The Study Wall sees a valid cookie and believes that ada pressed "Pin it".
\`\`\`

This is **[[CSRF|csrf]]**, cross-site request forgery. *Cross-site* means that the request starts on another website. *Forgery* means a fake: the request pretends to be your wish.

The stranger never learned your password and never saw your cookie. They did not need to, because the browser added the cookie for them. The cookie answers "**who** is asking?". It does not answer "**did they mean it**, and did it come from *our* form?".

### The idea of the defense: a secret in the form

Your own form must prove that it came from your own page. So the server puts a random secret into it, called a [[CSRF token|csrf token]]:

1. When the server makes a page with a form, it creates a long random text and remembers it in the visitor's [[session]].
2. It writes the same text into the form, in a **hidden field**.
3. When a \`POST\` arrives, the server compares the two. Equal: the form came from our page. Missing or different: refuse.

Why can the stranger not copy the token? Their page can make your browser **send** a request to your app, but the browser does not let it **read** your app's pages. (It is the same rule that you met with [[CORS|cors]] in lesson 6.3.) They cannot guess it either: it has 64 random characters.

### The code, by hand

First, a function that makes the token once and then keeps it:

\`\`\`python
def csrf_token():
    if "csrf_token" not in session:
        session["csrf_token"] = secrets.token_hex(32)
    return session["csrf_token"]
\`\`\`

Next, the function is given to every template, next to \`current_user\` (with the [[context processor]] from lesson 6.2), and each \`POST\` form gets one hidden line:

\`\`\`html
<input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
\`\`\`

Finally, the check. A function with [[@app.before_request|before_request]] runs **before every view function**, so no route can be forgotten:

\`\`\`python
@app.before_request
def check_csrf():
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        expected = session.get("csrf_token", "")
        sent = request.form.get("csrf_token", "")
        if not expected or not hmac.compare_digest(expected.encode(), sent.encode()):
            abort(400)
\`\`\`

- Only the methods that **change** something are checked. A \`GET\` must stay free, because links, search engines and bookmarks use it. So the rule from lesson 5.5 matters even more now: **a \`GET\` never changes data**, because no token guards it.
- \`not expected\` refuses a visitor who has no token yet. Without this part, an empty token would match an empty field.
- \`hmac.compare_digest(a, b)\` asks "are these equal?", like \`==\`. The difference: \`==\` may stop at the first character that differs, so its speed can give away how much of a guess was right. \`compare_digest\` is made to avoid that. Use it whenever you compare secrets.
- \`.encode()\` turns both texts into bytes. With plain text, \`compare_digest\` accepts only simple English characters, and a visitor who sends an \`é\` would cause a crash.

### A second lock: SameSite cookies

A cookie can carry a rule about requests that start on another site, called [[SameSite|samesite]]. With \`SameSite=Lax\`, the browser **does not add the cookie** to a \`POST\` from another website. The forged request arrives, but without a badge. In Flask it is one line: \`app.config["SESSION_COOKIE_SAMESITE"] = "Lax"\`. Without that line, Flask does not send a rule.

| \`SameSite=Lax\`... | What exactly |
|---|---|
| **covers** | forms and background requests that other websites send to your app with \`POST\` |
| **does not cover** | a \`GET\` address that changes data: a click on a link from another site still brings the cookie |
| **does not cover** | a page on the *same site*. \`shop.example.com\` and \`blog.example.com\` count as one site, even if different people run them |
| **does not cover** | old browsers that do not know the rule |

What happens without the line depends on the browser. Chrome and Edge treat such a cookie *almost* like \`Lax\`, with a gap: for about two minutes after the cookie was set, a \`POST\` from another site still brings it. Firefox and Safari have no such default. We tried the cats button from a real second address in Edge (December 2026): 110 seconds after the login it still worked, after 130 seconds it failed, and with \`Lax\` set it failed at once.

So \`SameSite\` is a good second lock, and not a replacement. **Use both.** The [OWASP cheat sheet on CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) recommends the same for most apps. (OWASP is a well-known non-profit group for web security.)`
    },
    {
      h: 'Checkpoint 2: ownership and tokens',
      md: `The complete app after the two "people" fixes. New in \`app.py\`: \`csrf_token()\`, \`check_csrf()\`, the ownership check in \`delete()\`, and two [[error handlers|error handler]] that give a refused visitor a friendly page.

Every form with \`method="post"\` got the hidden line. The search form did not: it uses \`GET\` and changes nothing.

\`templates/base.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Study Wall{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Study Wall</a>
    {% if current_user %}
    <span>Signed in as <strong>{{ current_user.username }}</strong></span>
    <form method="post" action="{{ url_for('logout') }}">
      <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

\`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>Study Wall</h1>
{% if current_user %}

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search the wall</label>
  <input type="text" id="q" name="q" value="{{ word }}">
  <button type="submit">Search</button>
</form>

{% for message in messages %}
<article class="message">
  <p>{{ message.body }}</p>
  {% if message.link %}
  <p><a href="{{ message.link }}">Open the link</a></p>
  {% endif %}
  <p class="meta">by {{ message.author.username }}{% if message.private %} (private){% endif %}</p>
  {% if message.user_id == current_user.id %}
  <form method="post" action="{{ url_for('delete', message_id=message.id) }}">
    <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
    <button type="submit" class="small">Delete</button>
  </form>
  {% endif %}
</article>
{% else %}
<p>No messages found.</p>
{% endfor %}

<h2>Pin a message</h2>
<form method="post" action="{{ url_for('add') }}">
  <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <label for="link">Link (you may leave this empty)</label>
  <input type="text" id="link" name="link">
  <label><input type="checkbox" name="private" value="yes"> Private: only I can see it</label>
  <button type="submit">Pin it</button>
</form>

{% else %}
<p>Please <a href="{{ url_for('login') }}">log in</a> to see the wall.</p>
{% endif %}
{% endblock %}
\`\`\`

\`templates/login.html\`:

\`\`\`html
{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>
<form method="post" action="{{ url_for('login') }}">
  <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" autocomplete="username">
  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">
  <button type="submit">Log in</button>
</form>
<p class="meta">Practice accounts: ada / ada-practice and grace / grace-practice</p>
{% endblock %}
\`\`\`

\`templates/error.html\` (new):

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to the wall</a></p>
{% endblock %}
\`\`\`

Run this step (the **third lab**) and log in. Look at the raw HTTP response and find the hidden field with its 64 characters. Then repeat both attacks:

- \`POST\` to \`/message/2/delete\` with **Go**: "Form not accepted". The address bar sends no token.
- \`/static/other-site.html\` and the cats button: "Form not accepted". The stranger's form has no token either.

The token check runs first, so in this lab it answers before the ownership check gets its turn. You still need both. Ada has a valid token of her own, and without the ownership check she could use it to delete grace's message.

Your own forms still work, because your own pages carry the token.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import hmac
import secrets

from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config["SECRET_KEY"] = "dev-only-change-me"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///wall.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)


class Message(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    body = db.Column(db.String(300), nullable=False)
    link = db.Column(db.String(300), nullable=False, default="")
    private = db.Column(db.Boolean, nullable=False, default=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("ada-practice"))
        grace = User(username="grace", password_hash=generate_password_hash("grace-practice"))
        db.session.add_all([
            Message(body="Who wants to study loops on Monday?", author=ada),
            Message(body="Me! I will bring snacks.", author=grace),
            Message(body="Surprise party for Ada on Friday.", private=True, author=grace),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


def csrf_token():
    if "csrf_token" not in session:
        session["csrf_token"] = secrets.token_hex(32)
    return session["csrf_token"]


@app.before_request
def check_csrf():
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        expected = session.get("csrf_token", "")
        sent = request.form.get("csrf_token", "")
        if not expected or not hmac.compare_digest(expected.encode(), sent.encode()):
            abort(400)


@app.context_processor
def add_to_templates():
    return {"current_user": current_user(), "csrf_token": csrf_token}


def check_message(body, link):
    if not body:
        return "Please write a message."
    if len(body) > 300 or len(link) > 300:
        return "The message and the link can have at most 300 characters each."
    if link and not link.lower().startswith(("http://", "https://")):
        return "The link must start with http:// or https://."
    return ""


@app.route("/")
def index():
    user = current_user()
    word = request.args.get("q", "").strip()
    messages = []

    if user is not None:
        query = db.select(Message).where(db.or_(Message.private.is_(False), Message.user_id == user.id))
        if word:
            query = query.where(Message.body.contains(word, autoescape=True))
        messages = db.session.execute(query.order_by(Message.id)).scalars().all()

    return render_template("index.html", messages=messages, word=word)


@app.route("/add", methods=["POST"])
def add():
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    body = request.form.get("body", "").strip()
    link = request.form.get("link", "").strip()
    error = check_message(body, link)
    if error:
        flash(error, "error")
    else:
        private = request.form.get("private") == "yes"
        db.session.add(Message(body=body, link=link, private=private, author=user))
        db.session.commit()
        flash("Your message is on the wall.", "success")
    return redirect(url_for("index"))


@app.route("/message/<int:message_id>/delete", methods=["POST"])
def delete(message_id):
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    message = db.get_or_404(Message, message_id)
    if message.user_id != user.id:
        abort(404)

    db.session.delete(message)
    db.session.commit()
    flash("The message is deleted.", "success")
    return redirect(url_for("index"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        user = db.session.execute(db.select(User).where(User.username == username)).scalars().first()
        if user is not None and check_password_hash(user.password_hash, password):
            session.clear()
            session["user_id"] = user.id
            return redirect(url_for("index"))
        flash("Wrong username or password.", "error")
    return render_template("login.html")


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect(url_for("index"))


@app.errorhandler(400)
def bad_request(error):
    text = "We could not accept that form. Go back, reload the page, and try again."
    return render_template("error.html", title="Form not accepted", message=text), 400


@app.errorhandler(404)
def page_not_found(error):
    text = "That page or message does not exist."
    return render_template("error.html", title="Not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)
`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Study Wall{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Study Wall</a>
    {% if current_user %}
    <span>Signed in as <strong>{{ current_user.username }}</strong></span>
    <form method="post" action="{{ url_for('logout') }}">
      <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Study Wall</h1>
{% if current_user %}

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search the wall</label>
  <input type="text" id="q" name="q" value="{{ word }}">
  <button type="submit">Search</button>
</form>

{% for message in messages %}
<article class="message">
  <p>{{ message.body }}</p>
  {% if message.link %}
  <p><a href="{{ message.link }}">Open the link</a></p>
  {% endif %}
  <p class="meta">by {{ message.author.username }}{% if message.private %} (private){% endif %}</p>
  {% if message.user_id == current_user.id %}
  <form method="post" action="{{ url_for('delete', message_id=message.id) }}">
    <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
    <button type="submit" class="small">Delete</button>
  </form>
  {% endif %}
</article>
{% else %}
<p>No messages found.</p>
{% endfor %}

<h2>Pin a message</h2>
<form method="post" action="{{ url_for('add') }}">
  <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <label for="link">Link (you may leave this empty)</label>
  <input type="text" id="link" name="link">
  <label><input type="checkbox" name="private" value="yes"> Private: only I can see it</label>
  <button type="submit">Pin it</button>
</form>

{% else %}
<p>Please <a href="{{ url_for('login') }}">log in</a> to see the wall.</p>
{% endif %}
{% endblock %}
`,
          'templates/login.html': `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>
<form method="post" action="{{ url_for('login') }}">
  <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" autocomplete="username">
  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">
  <button type="submit">Log in</button>
</form>
<p class="meta">Practice accounts: ada / ada-practice and grace / grace-practice</p>
{% endblock %}
`,
          'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to the wall</a></p>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

.message {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.4rem 1rem;
  margin: 0.8rem 0;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

label {
  display: block;
  margin-top: 0.6rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin: 0.6rem 0;
  padding: 0.4rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
}

.flash.error {
  background: #fde8e4;
}
`,
          'static/other-site.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Cute cats</title>
</head>
<body>
  <h1>Cute cats, free!</h1>
  <form method="post" action="http://127.0.0.1:5000/add">
    <input type="hidden" name="body" value="I love spam. Buy more spam!">
    <button type="submit">Show me the cats</button>
  </form>
</body>
</html>
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'to see the wall' } },
          { method: 'GET', path: '/login', expect: { status: 200, contains: 'name="csrf_token"' } },
          { method: 'POST', path: '/login', data: { username: 'ada', password: 'ada-practice' }, expect: { status: 400, contains: 'Form not accepted' } },
          { method: 'POST', path: '/message/2/delete', expect: { status: 400 } },
          { method: 'POST', path: '/add', data: { body: 'I love spam. Buy more spam!' }, expect: { status: 400 } },
          { method: 'POST', path: '/add', data: { body: 'I love spam. Buy more spam!', csrf_token: 'é' }, expect: { status: 400 } },
          { method: 'POST', path: '/logout', expect: { status: 400 } },
          { method: 'GET', path: '/static/other-site.html', expect: { status: 200 } },
          { method: 'GET', path: '/nope', expect: { status: 404, contains: 'Not found' } }
        ],
        notes: {
          1: ['**New.** The module with `compare_digest()`.', 'It compares secrets.'],
          2: ['**New.** The module for unpredictable random values.', 'It makes the token.'],
          50: ['**New.** Makes the token once per session and returns it.', 'Templates call it in each `POST` form.'],
          56: ['**New.** The next function runs before every view function.', 'No route can be forgotten.'],
          58: ['Checks only the methods that change data.', '`GET` stays free.'],
          59: ['The token that the session remembers.', 'Empty if there is none.'],
          60: ['The token that came with the form.', 'Empty if the form had none.'],
          61: ['Refuses a missing token and a wrong one.', '`.encode()` makes bytes, which `compare_digest` always accepts.'],
          67: ['**Changed.** Templates now also get the function `csrf_token`.', 'Without parentheses: the template calls it.'],
          121: ['**New.** Is it this user\'s message?', 'Authorization, before anything is deleted.'],
          122: ['**New.** Answers as if the message did not exist.', 'It does not reveal that somebody else has one.'],
          150: ['**New.** A friendly page for refused forms.', 'A real member with an old tab may see it.'],
          156: ['**New.** A friendly page for "not found".', 'It gives away nothing.']
        }
      }
    },
    {
      h: 'What real projects use: Flask-WTF',
      md: `You wrote the token by hand so that you know what it does. In a real project, most people use a tested package: **Flask-WTF**. Its \`CSRFProtect\` does the same job. (Checked in December 2026 with Flask-WTF 1.3.0. Look at the [official page on CSRF protection](https://flask-wtf.readthedocs.io/en/latest/csrf/) for changes.)

It is not installed in the practice area, so run this one on your own computer, in the virtual environment of a project:

\`\`\`terminal
(.venv) $ python -m pip install Flask-WTF
\`\`\`

Here is a complete tiny app, in a new folder:

\`\`\`text
token-demo/
├── app.py
└── templates/
    └── home.html
\`\`\`

\`app.py\`:

\`\`\`python
import os

from flask import Flask, redirect, render_template, request, url_for
from flask_wtf.csrf import CSRFProtect

app = Flask(__name__)

secret_key = os.environ.get("SECRET_KEY")
if not secret_key:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
app.config["SECRET_KEY"] = secret_key

csrf = CSRFProtect(app)

NAMES = []


@app.route("/", methods=["GET", "POST"])
def home():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        if name and len(name) <= 30:
            NAMES.append(name)
        return redirect(url_for("home"))
    return render_template("home.html", names=NAMES)
\`\`\`

\`templates/home.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Guest list</title>
</head>
<body>
  <h1>Guest list</h1>
  <form method="post">
    <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
    <label for="name">Your name</label>
    <input type="text" id="name" name="name">
    <button type="submit">Add me</button>
  </form>
  <ul>
    {% for name in names %}
    <li>{{ name }}</li>
    {% endfor %}
  </ul>
</body>
</html>
\`\`\`

To start it, set a \`SECRET_KEY\` first. The next two sections show how.

- \`CSRFProtect(app)\` installs the check for every \`POST\`, \`PUT\`, \`PATCH\` and \`DELETE\`, in one line.
- It also gives every template a function called \`csrf_token()\`. **The hidden line is exactly the one you already know.**
- A form without the token gets the answer \`400\` with the words "The CSRF token is missing.", and a wrong one gets "The CSRF token is invalid."
- Its tokens are valid for one hour by default. A form that stayed open longer has to be loaded again.

### Changing the Study Wall to Flask-WTF

Because we chose the same names, the swap in \`app.py\` is small, and **no template changes**:

1. Delete the functions \`csrf_token()\` and \`check_csrf()\` (with its \`@app.before_request\` line), and delete \`import hmac\` and \`import secrets\`.
2. In \`add_to_templates()\`, return only \`{"current_user": current_user()}\`.
3. Add \`from flask_wtf.csrf import CSRFProtect\` at the top, and \`csrf = CSRFProtect(app)\` below \`db = SQLAlchemy(app)\`.

We made this change to the finished app of this lesson and repeated every test: the same attacks are refused, and the same forms work.

:::note Pages that use fetch()
A page like the one in lesson 6.3 may have no form to hide the token in. There, JavaScript sends it in a [[header]]. Flask-WTF reads the header \`X-CSRFToken\`, and its documentation shows how to put the token on the page for your script.
:::`
    },
    {
      h: 'People: too many tries, and passwords',
      md: `### A limit on login tries

Your login form answers "wrong" as often as somebody asks. A person tries three times. A program can try thousands of common passwords. The defense is called [[rate limiting]]: count the tries, and after a few, make the visitor wait. The usual answer is the status \`429 TOO MANY REQUESTS\`.

Writing this yourself is harder than it looks. (Where do you count, when the app restarts, or when two copies of it run?) Use a package: [Flask-Limiter](https://flask-limiter.readthedocs.io/en/stable/). This is the shape of it, tested with version 4.1.1:

\`\`\`python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(get_remote_address, app=app)


@app.route("/login", methods=["GET", "POST"])
@limiter.limit("5 per minute", methods=["POST"])
def login():
    ...
\`\`\`

(The three dots stand for the code you already have.) \`get_remote_address\` means "count per network address". In our test, the first five \`POST\` requests were answered, and the sixth got \`429\`.

Read its documentation before you use it on a public site, for two reasons. Without further settings it counts in the computer's memory, and its documentation says that this is only for testing and development. And on many hosts, all visitors seem to come from **one** address, the host's own front door. Then one attacker would lock out everybody, until you set that up.

### Passwords: only hashed

You know this rule from lesson 6.2: store the result of \`generate_password_hash()\`, check with \`check_password_hash()\`, and never write a password into a database, a log, or an error message. If your database is ever copied, the [[hashes|password hash]] are the last wall between the thief and your users, many of whom use the same password elsewhere.

The two practice accounts of the Study Wall break another rule: their passwords are printed in this lesson. **Remove practice accounts before an app goes public.**`
    },
    {
      h: 'Secrets: environment variables from zero',
      md: `The Study Wall still has this line, like your apps so far:

\`\`\`python
app.config["SECRET_KEY"] = "dev-only-change-me"
\`\`\`

The [[secret key|secret key]] signs the session cookie. Whoever knows it can sign a cookie that says \`"user_id": 2\`, and **be grace, without a password** (lesson [6.2](#/lesson/m6-2)). They can also choose their own CSRF token. And this key is known to everybody who reads this course, or your code on GitHub (lesson [7.3](#/lesson/m7-3)).

So the key must not be in the code. Where else can it be?

### What an environment variable is

Your operating system hands every program that it starts a list of **named values**. The list is called the *environment*, and one entry is an [[environment variable]]. You have used one already: \`PATH\`, the list of folders where the terminal looks for programs (lesson [1.2](#/lesson/m1-2)).

Think of a note that you hand to a program at the moment you start it. The program can read it. The note is not part of the program's code, so it does not travel to GitHub with the code. And you can hand over a different note on a different computer: a practice key at home, the real key on the host.

### Make a key, then set it

First, let Python make a random key. The command is the same on every system. Your key will be different:

\`\`\`terminal
(.venv) $ python -c "import secrets; print(secrets.token_hex(32))"
147c0d356d5bfea08b4ed523c0e2c323096bf45527568b2fb409c5581cae0997
\`\`\`

(\`-c\` means "run the code between the quotes". \`token_hex(32)\` makes 32 random bytes, written as 64 characters.)

Then set the variable in the **same terminal window** in which you will start the app:`,
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
PS C:\\Users\\sam\\study-wall> $env:SECRET_KEY = "paste-your-own-key-here"
PS C:\\Users\\sam\\study-wall> $env:SECRET_KEY
paste-your-own-key-here
PS C:\\Users\\sam\\study-wall> flask --app app run --debug
\`\`\`

- \`$env:\` is PowerShell's way to say "the environment". The first line **sets** the variable.
- The second line, the name alone, **shows** it, so that you can check it. An empty answer means that it is not set.
- The third line starts the app, which gets a copy of the variable.
- To remove the variable again: \`Remove-Item Env:SECRET_KEY\`.`
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
$ export SECRET_KEY="paste-your-own-key-here"
$ echo "$SECRET_KEY"
paste-your-own-key-here
$ flask --app app run --debug
\`\`\`

- \`export\` **sets** the variable and passes it on to the programs you start from here. There are no spaces around the \`=\`.
- \`echo "$SECRET_KEY"\` **shows** it, so that you can check it. An empty line means that it is not set.
- The third command starts the app, which gets a copy of the variable.
- To remove the variable again: \`unset SECRET_KEY\`.`
        }
      ]
    },
    {
      h: 'Secrets: refuse to start, and the .env file',
      md: `### It lasts for that window only

A variable that you set this way belongs to **that terminal window** and to the programs you start from it. Close the window, or open a second one, and it is not there. This surprises everybody once.

### Refuse to start without a key

In lesson [4.7](#/lesson/m4-7) you wrote \`os.environ.get("SECRET_KEY", "dev-only-change-me")\`. The second value is a spare key. It is friendly, and it has a danger: if you forget the variable on the real site, the app starts anyway, with a key that everybody knows, and **nothing looks wrong**. So the safe version has no spare key:

\`\`\`python
secret_key = os.environ.get("SECRET_KEY")
if not secret_key:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
app.config["SECRET_KEY"] = secret_key
\`\`\`

\`os.environ.get("SECRET_KEY")\` gives \`None\` when the variable is missing. \`not secret_key\` is true for \`None\` and also for an empty text. Then [[raise]] stops the program with a message that says what to do. A loud stop on your screen is far better than a quiet hole on the internet. You will use the same four lines in lesson [7.5](#/lesson/m7-5).

### Optional: a .env file, so you do not type it every day

A [[.env file]] is a small text file in your project folder that holds variables, one per line. Make it in VS Code, next to \`app.py\`, with the exact name \`.env\`:

\`\`\`text
SECRET_KEY=paste-your-own-key-here
\`\`\`

Then install the package that reads it:

\`\`\`terminal
(.venv) $ python -m pip install python-dotenv
\`\`\`

That is all. When \`python-dotenv\` is installed, the \`flask\` command loads \`.env\` **by itself** before it starts your app. (Checked with Flask 3.1.3 and python-dotenv 1.2.4, and described in [Flask's documentation](https://flask.palletsprojects.com/en/stable/cli/#environment-variables-from-dotenv).) Three details:

- A variable that you set in the terminal wins over the one in the file.
- It works for the \`flask\` command. If you start the app with \`python app.py\`, the file is read too late for our check, and the app stops. So use \`flask --app app run --debug\`.
- On a host you normally do not use a \`.env\` file. You set the variable on the host's settings page or in a file that belongs to the host (lesson 7.5).

:::warn Never commit .env
The file exists to keep the key **out** of Git. Your \`.gitignore\` must contain the line \`.env\` **before** your first commit (lesson [7.3](#/lesson/m7-3)). If a key was ever committed and pushed, treat it as known to strangers, and make a new key. Deleting the file later is not enough, because Git keeps the old versions.
:::

### The key in the practice area

The practice area has no terminal and no settings page, so you cannot set a variable there. The finished app below therefore has one extra file, \`practice_env.py\`, that **stands in for your terminal**: it puts a fresh random key into the environment. \`app.py\` itself is the real thing. On your own computer, leave out that file **and** the line in \`app.py\` that imports it.

\`\`\`python
"""For the practice area only. It has no terminal, so this file sets the variable instead."""
import os
import secrets

os.environ["SECRET_KEY"] = secrets.token_hex(32)
\`\`\``
    },
    {
      h: 'Settings: cookies, debug mode, errors, updates',
      md: `The last group is about switches that you set.

### Three switches for the session cookie

\`\`\`python
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = not app.debug
\`\`\`

| Setting | What the browser does | Flask's default |
|---|---|---|
| \`HTTPONLY\` | JavaScript on the page cannot read the cookie. If an XSS hole slips in, the script cannot carry the cookie away. (It can still press buttons, so you must close the hole anyway.) | on |
| \`SAMESITE\` | does not send the cookie with a \`POST\` from another site | not set |
| \`SECURE\` | sends the cookie only over **HTTPS**, the encrypted form of HTTP, so nobody on the same Wi-Fi can copy it | off |

Why \`not app.debug\`? On your own computer you use plain \`http://127.0.0.1:5000\`. When you start with \`--debug\`, \`app.debug\` is \`True\`, so \`Secure\` is off. On the real site debug mode is off, so \`Secure\` is on. Nobody has to remember to switch it.

:::note If the login "does not stick"
You log in, and the next page says "Please log in" again. One possible cause: the cookie is \`Secure\`, but you opened the app over plain \`http://\`. Many browsers make an exception for your own computer, but not every browser does, so do not rely on it. Start with \`--debug\` while you develop, and use \`https://\` on the real site.
:::

### Debug mode: never in public

Debug mode shows every error with pieces of your code, and its error page can **run Python code on the computer where the app runs**. Only a PIN protects that. It is a wonderful tool on your desk (lesson [7.1](#/lesson/m7-1)) and a wide open door on the internet.

The last lines of the old app, with \`app.run(debug=True)\`, switch it on inside the code. The finished app does not have them. You type \`--debug\` yourself when you start the app at home, so it is not in the code that goes to the public site.

### Say little when something goes wrong

- The login says **"Wrong username or password."** for both mistakes. "Unknown user" would tell a stranger which names exist.
- The \`500\` page says "Our app made a mistake", and nothing about Python. File names, queries and versions help an attacker and confuse a visitor. **You** find the details in the server log.

### Keep your packages up to date

Now and then somebody finds a hole in Flask or in another package, and the authors publish a repaired version. It protects you only after you install it. Look once a month, and before every release:

\`\`\`terminal
(.venv) $ python -m pip list --outdated
(.venv) $ python -m pip install --upgrade Flask
\`\`\`

The first command lists the packages that have a newer version. The second one upgrades one package (\`--upgrade\` means "replace the installed version with the newest"). Then run your tests (lesson [7.2](#/lesson/m7-2)) and update \`requirements.txt\`. A tool called [pip-audit](https://pypi.org/project/pip-audit/) goes one step further: it tells you which installed packages have **known** security problems.`
    },
    {
      h: 'Before you go public: the checklist',
      md: `**Doors, People, Secrets, Settings.** Go through this list for every app before it goes on the internet. You will do exactly that in lesson [7.5](#/lesson/m7-5).

| Group | Check | How to look |
|---|---|---|
| **DOORS** | 1. **HTML:** no \`|safe\` and no \`innerHTML\` on visitors' text | search your project for \`safe\` and \`innerHTML\` |
| **DOORS** | 2. **SQL:** no f-string and no \`+\` that builds SQL | search for \`text(\` and \`execute(\` |
| **DOORS** | 3. **URLs:** links from visitors must start with \`http://\` or \`https://\` | search your templates for \`href="{{\` |
| **DOORS** | 4. **Input:** the server checks every field: present, length, type | send an empty form and a very long text |
| **PEOPLE** | 5. **Is it yours?** Each route that shows or changes a person's data checks the login **and** the owner | log in as a second user and type the first user's addresses |
| **PEOPLE** | 6. **Did you mean it?** Each \`POST\` form has a CSRF token, and no \`GET\` changes data | search for \`method="post"\` |
| **PEOPLE** | 7. **Passwords** are only hashed, login tries are limited, practice accounts are gone | look into your users table |
| **SECRETS** | 8. \`SECRET_KEY\` comes from the environment, the app refuses to start without it, and \`.env\` is in \`.gitignore\` | start the app in a new terminal window without the key |
| **SETTINGS** | 9. Debug mode is off, and error pages say little | open an address that does not exist |
| **SETTINGS** | 10. The cookie is \`Secure\`, \`HttpOnly\` and \`SameSite=Lax\`, and the packages are up to date | read the \`Set-Cookie\` header, and run \`python -m pip list --outdated\` |

An app without accounts has less to check: point 7 falls away, and 5 often does too. Doors, secrets and settings always matter.

No list makes an app perfectly safe, and big companies make mistakes too. But the programs that try every website look for well-known holes like these first, and move on when they find none. To read further, use [Flask's own security page](https://flask.palletsprojects.com/en/stable/web-security/) and the [OWASP Top Ten](https://owasp.org/projects/top-ten).

**Your mini-project is now complete.** The finished, safe \`app.py\` follows, with a note for every line. The templates and the \`static\` folder are those of checkpoint 2.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import hmac
import os
import secrets

from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

import practice_env  # practice area only: delete this line on your own computer

app = Flask(__name__)

secret_key = os.environ.get("SECRET_KEY")
if not secret_key:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
app.config["SECRET_KEY"] = secret_key

app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = not app.debug
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///wall.db"

db = SQLAlchemy(app)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(30), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)


class Message(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    body = db.Column(db.String(300), nullable=False)
    link = db.Column(db.String(300), nullable=False, default="")
    private = db.Column(db.Boolean, nullable=False, default=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    author = db.relationship("User")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(User)).first() is None:
        ada = User(username="ada", password_hash=generate_password_hash("ada-practice"))
        grace = User(username="grace", password_hash=generate_password_hash("grace-practice"))
        db.session.add_all([
            Message(body="Who wants to study loops on Monday?", author=ada),
            Message(body="Me! I will bring snacks.", author=grace),
            Message(body="Surprise party for Ada on Friday.", private=True, author=grace),
        ])
        db.session.commit()


def current_user():
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return db.session.get(User, user_id)


def csrf_token():
    if "csrf_token" not in session:
        session["csrf_token"] = secrets.token_hex(32)
    return session["csrf_token"]


@app.before_request
def check_csrf():
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        expected = session.get("csrf_token", "")
        sent = request.form.get("csrf_token", "")
        if not expected or not hmac.compare_digest(expected.encode(), sent.encode()):
            abort(400)


@app.context_processor
def add_to_templates():
    return {"current_user": current_user(), "csrf_token": csrf_token}


def check_message(body, link):
    if not body:
        return "Please write a message."
    if len(body) > 300 or len(link) > 300:
        return "The message and the link can have at most 300 characters each."
    if link and not link.lower().startswith(("http://", "https://")):
        return "The link must start with http:// or https://."
    return ""


@app.route("/")
def index():
    user = current_user()
    word = request.args.get("q", "").strip()
    messages = []

    if user is not None:
        query = db.select(Message).where(db.or_(Message.private.is_(False), Message.user_id == user.id))
        if word:
            query = query.where(Message.body.contains(word, autoescape=True))
        messages = db.session.execute(query.order_by(Message.id)).scalars().all()

    return render_template("index.html", messages=messages, word=word)


@app.route("/add", methods=["POST"])
def add():
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    body = request.form.get("body", "").strip()
    link = request.form.get("link", "").strip()
    error = check_message(body, link)
    if error:
        flash(error, "error")
    else:
        private = request.form.get("private") == "yes"
        db.session.add(Message(body=body, link=link, private=private, author=user))
        db.session.commit()
        flash("Your message is on the wall.", "success")
    return redirect(url_for("index"))


@app.route("/message/<int:message_id>/delete", methods=["POST"])
def delete(message_id):
    user = current_user()
    if user is None:
        return redirect(url_for("login"))

    message = db.get_or_404(Message, message_id)
    if message.user_id != user.id:
        abort(404)

    db.session.delete(message)
    db.session.commit()
    flash("The message is deleted.", "success")
    return redirect(url_for("index"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        user = db.session.execute(db.select(User).where(User.username == username)).scalars().first()
        if user is not None and check_password_hash(user.password_hash, password):
            session.clear()
            session["user_id"] = user.id
            return redirect(url_for("index"))
        flash("Wrong username or password.", "error")
    return render_template("login.html")


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect(url_for("index"))


@app.errorhandler(400)
def bad_request(error):
    text = "We could not accept that form. Go back, reload the page, and try again."
    return render_template("error.html", title="Form not accepted", message=text), 400


@app.errorhandler(404)
def page_not_found(error):
    text = "That page or message does not exist."
    return render_template("error.html", title="Not found", message=text), 404


@app.errorhandler(500)
def server_error(error):
    text = "Our app made a mistake. It is not your fault. Please try again later."
    return render_template("error.html", title="Something went wrong", message=text), 500
`,
    files: {
      'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Study Wall{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a class="brand" href="{{ url_for('index') }}">Study Wall</a>
    {% if current_user %}
    <span>Signed in as <strong>{{ current_user.username }}</strong></span>
    <form method="post" action="{{ url_for('logout') }}">
      <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
      <button type="submit" class="small">Log out</button>
    </form>
    {% else %}
    <a href="{{ url_for('login') }}">Log in</a>
    {% endif %}
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Study Wall</h1>
{% if current_user %}

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search the wall</label>
  <input type="text" id="q" name="q" value="{{ word }}">
  <button type="submit">Search</button>
</form>

{% for message in messages %}
<article class="message">
  <p>{{ message.body }}</p>
  {% if message.link %}
  <p><a href="{{ message.link }}">Open the link</a></p>
  {% endif %}
  <p class="meta">by {{ message.author.username }}{% if message.private %} (private){% endif %}</p>
  {% if message.user_id == current_user.id %}
  <form method="post" action="{{ url_for('delete', message_id=message.id) }}">
    <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
    <button type="submit" class="small">Delete</button>
  </form>
  {% endif %}
</article>
{% else %}
<p>No messages found.</p>
{% endfor %}

<h2>Pin a message</h2>
<form method="post" action="{{ url_for('add') }}">
  <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <label for="link">Link (you may leave this empty)</label>
  <input type="text" id="link" name="link">
  <label><input type="checkbox" name="private" value="yes"> Private: only I can see it</label>
  <button type="submit">Pin it</button>
</form>

{% else %}
<p>Please <a href="{{ url_for('login') }}">log in</a> to see the wall.</p>
{% endif %}
{% endblock %}
`,
      'templates/login.html': `{% extends "base.html" %}
{% block title %}Log in{% endblock %}
{% block content %}
<h1>Log in</h1>
<form method="post" action="{{ url_for('login') }}">
  <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
  <label for="username">Username</label>
  <input type="text" id="username" name="username" autocomplete="username">
  <label for="password">Password</label>
  <input type="password" id="password" name="password" autocomplete="current-password">
  <button type="submit">Log in</button>
</form>
<p class="meta">Practice accounts: ada / ada-practice and grace / grace-practice</p>
{% endblock %}
`,
      'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to the wall</a></p>
{% endblock %}
`,
      'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b5bdb;
}

.message {
  background: white;
  border: 1px solid #d9deef;
  border-radius: 0.4rem;
  padding: 0.4rem 1rem;
  margin: 0.8rem 0;
}

.meta {
  color: #5b6280;
  font-size: 0.9rem;
}

label {
  display: block;
  margin-top: 0.6rem;
  font-weight: 600;
}

input[type="text"],
input[type="password"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin: 0.6rem 0;
  padding: 0.4rem 1rem;
  font-size: 1rem;
  background: #3b5bdb;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin: 0;
  padding: 0.2rem 0.7rem;
  font-size: 0.9rem;
}

.flash {
  padding: 0.6rem 1rem;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
}

.flash.error {
  background: #fde8e4;
}
`,
      'static/other-site.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Cute cats</title>
</head>
<body>
  <h1>Cute cats, free!</h1>
  <form method="post" action="http://127.0.0.1:5000/add">
    <input type="hidden" name="body" value="I love spam. Buy more spam!">
    <button type="submit">Show me the cats</button>
  </form>
</body>
</html>
`,
      'practice_env.py': `"""For the practice area only. It has no terminal, so this file sets the variable instead."""
import os
import secrets

os.environ["SECRET_KEY"] = secrets.token_hex(32)
`
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: 'to see the wall' } },
      { method: 'GET', path: '/login', expect: { status: 200, contains: 'name="csrf_token"' } },
      { method: 'POST', path: '/login', data: { username: 'ada', password: 'ada-practice' }, expect: { status: 400, contains: 'Form not accepted' } },
      { method: 'POST', path: '/message/2/delete', expect: { status: 400 } },
      { method: 'POST', path: '/add', data: { body: 'I love spam. Buy more spam!' }, expect: { status: 400 } },
      { method: 'POST', path: '/add', data: { body: 'I love spam. Buy more spam!', csrf_token: 'é' }, expect: { status: 400 } },
      { method: 'POST', path: '/logout', expect: { status: 400 } },
      { method: 'GET', path: '/static/other-site.html', expect: { status: 200 } },
      { method: 'GET', path: '/nope', expect: { status: 404, contains: 'Not found' } }
    ],
    notes: {
      1: ['Brings in the module with `compare_digest()`.', 'It compares two secrets without giving away hints through its speed.'],
      2: ['Brings in the module that can read the environment.', 'The secret key comes from there.'],
      3: ['Brings in the module for unpredictable random values.', 'The CSRF token must be impossible to guess. The `random` module is not made for that.'],
      5: ['The Flask tools for this app.', '`abort` stops a request with an error status. `session` holds the login and the token.'],
      6: ['The database tool from Module 5.', 'It builds SQL with bound parameters for you.'],
      7: ['The two password functions from lesson 6.2.', 'The app stores only hashes.'],
      9: [
        'Runs `practice_env.py`, which puts a random key into the environment.',
        'It stands in for your terminal, because the practice area has none. **Delete this line on your own computer.**'
      ],
      11: ['Creates the app.', 'Everything below belongs to it.'],
      13: [
        'Reads `SECRET_KEY` from the environment. Gives `None` if it is missing.',
        'There is no spare value on purpose. A spare key in the code is a key that everybody knows.'
      ],
      14: ['True for `None` and for an empty text.', 'Both mean: nobody has set a key.'],
      15: ['Stops the program with a clear message.', 'A loud stop on your screen is better than a quiet hole on the internet.'],
      16: ['Gives the key to Flask.', 'Flask signs the session cookie with it, so nobody can change the user number in the cookie.'],
      18: ['JavaScript cannot read the session cookie.', 'It is Flask\'s default. Writing it down shows that it is on purpose.'],
      19: ['The browser does not add the cookie to a `POST` that starts on another website.', 'The second lock against CSRF. The token is the first.'],
      20: ['Outside debug mode, the cookie travels only over HTTPS.', 'On your own computer you have no HTTPS, so `--debug` switches this off there.'],
      21: ['The database is the file `wall.db` in the `instance` folder.', '`.gitignore` keeps it out of Git, because it holds people\'s data.'],
      23: ['Connects SQLAlchemy to the app.', 'The two models below use it.'],
      26: ['The table for the accounts.', 'Each member is one row.'],
      27: ['A number for each row.', 'The session remembers this number after a login.'],
      28: ['The name, at most 30 characters, and no two the same.', 'The login looks for it.'],
      29: ['The **hash** of the password, never the password.', 'If somebody copies the database, they still do not have the passwords.'],
      32: ['The table for the messages.', 'Each message is one row.'],
      33: ['A number for each message.', 'It appears in addresses, so everybody can guess it. The app must not rely on it being secret.'],
      34: ['The text of the message.', 'It is stored exactly as typed. The template escapes it when it shows it.'],
      35: ['The link, or an empty text.', '`check_message()` has checked its beginning before it gets here.'],
      36: ['`True` if only the author may see the message.', 'The query in `index()` enforces it.'],
      37: ['The number of the author.', 'The ownership check compares it with the logged-in user.'],
      38: ['Gives you the whole `User` as `message.author`.', 'The template shows the name.'],
      41: ['Opens the application context for the start-up code.', 'The database needs it outside a request.'],
      42: ['Creates the tables if they are missing.', 'Existing tables stay as they are.'],
      43: ['True only when there is no user yet.', 'So the practice data is added once.'],
      44: ['Makes the practice account `ada`.', 'Its password is printed in this lesson: fine for practice, forbidden on a public site.'],
      45: ['Makes the practice account `grace`.', 'You need two users to test who may see and delete what.'],
      46: ['Starts a list of three messages to save.', 'They give you something to look at.'],
      47: ['A public message by ada.', 'It is message 1.'],
      48: ['A public message by grace.', 'It is message 2. Ada may read it, but not delete it.'],
      49: ['A private message by grace.', 'It is message 3. If ada ever sees it, there is a hole.'],
      50: ['Ends the list.', 'The authors are saved together with their messages.'],
      51: ['Writes everything to the database.', 'Without it, nothing is saved.'],
      54: ['Finds out who is asking.', '**Authentication** in one place, used by all routes.'],
      55: ['Reads the user number from the signed session.', 'The visitor cannot change it without the secret key.'],
      56: ['No number: nobody is logged in.', '`.get()` gives `None` instead of an error.'],
      57: ['Says "nobody".', 'Every route must handle this answer.'],
      58: ['Loads the user from the database.', 'It gives `None` if the account was deleted meanwhile.'],
      61: ['Gives the visitor\'s CSRF token.', 'Templates call it inside each `POST` form.'],
      62: ['Only when there is no token yet...', 'One token per session is enough, so several open tabs keep working.'],
      63: ['...makes 64 random characters and remembers them.', 'The visitor\'s own signed cookie holds the server\'s copy.'],
      64: ['Returns the token.', 'The form gets the same text that the session holds.'],
      67: ['Runs the next function before **every** view function.', 'New routes are protected without anybody thinking of it.'],
      68: ['The guard at the door.', 'If it returns nothing, the request goes on to its route.'],
      69: ['Checks only the methods that change something.', 'Reading with `GET` must stay free. That is safe only because no `GET` here changes data.'],
      70: ['The token that the server remembers.', 'An empty text if the visitor has none.'],
      71: ['The token that came with the form.', 'An empty text if the form had none, as on the stranger\'s page.'],
      72: ['Refuses if there is no token, or if the two differ.', '`.encode()` makes bytes, so an unusual letter such as `é` cannot cause a crash.'],
      73: ['Stops with `400 Bad Request`.', 'The view function never runs, so nothing is changed.'],
      76: ['The next function adds names to **every** template.', 'You met it in lesson 6.2.'],
      77: ['The function that adds them.', 'Its name is free.'],
      78: ['Gives templates the user, and the **function** `csrf_token`.', 'No parentheses after `csrf_token` here: the template calls it when it needs it.'],
      81: ['Validates what a member typed.', 'Never trust input: the server decides.'],
      82: ['Is the message empty?', 'The browser may have been skipped, so the server checks.'],
      83: ['Returns the error message.', 'The caller shows it.'],
      84: ['Is one of the texts too long?', 'SQLite does not enforce the 300 of `db.String(300)`, so this line does.'],
      85: ['Returns the error message.', 'It says what is allowed.'],
      86: ['If there is a link, it must begin with one of two texts.', 'An **allow list**. Everything else, such as `javascript:`, is refused.'],
      87: ['Returns the error message.', 'The bad link is never stored.'],
      88: ['An empty text means: no error.', 'The caller tests it with `if error`.'],
      91: ['The address of the wall.', 'It only reads, so it is a `GET`.'],
      92: ['Shows the wall.', 'The search uses the same page.'],
      93: ['Who is asking?', 'The next lines depend on it.'],
      94: ['The search word from the address, after `?q=`.', 'Outside text. It is about to enter SQL, so watch how.'],
      95: ['Starts with an empty list.', 'A visitor who is not logged in gets nothing.'],
      97: ['Only members load messages.', 'The check is on the server, not only in the template.'],
      98: ['Asks for public messages **or** the user\'s own.', '**Authorization** inside the query: private messages of others never leave the database.'],
      99: ['Only if there is a search word.', 'Without one, the whole wall is shown.'],
      100: ['Adds the search. The word travels as a bound parameter.', 'The database never reads it as SQL, whatever it contains.'],
      101: ['Runs the query and makes a list.', 'Oldest first.'],
      103: ['Fills in the page.', 'Jinja escapes `messages` and `word` where the template prints them.'],
      106: ['The address for a new message, `POST` only.', 'It changes data, so it is never a `GET`.'],
      107: ['Saves a new message.', '`check_csrf()` has already run when this starts.'],
      108: ['Who is asking?', 'The message needs an author.'],
      109: ['Nobody is logged in?', 'Each route asks this for itself.'],
      110: ['Sends the visitor to the login page.', 'Nothing below runs.'],
      112: ['Reads the message and removes spaces at the ends.', 'The empty text is the value if the field is missing.'],
      113: ['Reads the link in the same way.', 'A space in front would hide the beginning from the check.'],
      114: ['Runs all the checks.', 'One function, so no route forgets a rule.'],
      115: ['Something is wrong?', 'An empty text counts as false.'],
      116: ['Remembers the message for the next page.', 'The member sees what to change.'],
      117: ['Everything is fine.', 'Only now is anything saved.'],
      118: ['`True` if the box was ticked.', 'Any other value counts as "not private".'],
      119: [
        'Prepares the new row, with the logged-in user as author.',
        'The author comes from the **session**, never from the form. Otherwise anybody could write as somebody else.'
      ],
      120: ['Saves it.', 'Now it is in the database.'],
      121: ['Remembers a success message.', 'It appears after the redirect.'],
      122: ['Back to the wall with a redirect.', 'Post/Redirect/Get, from lesson 4.7.'],
      125: ['The address for deleting one message, `POST` only.', 'The number in it is input: anybody can type any number.'],
      126: ['Deletes a message.', 'It needs all three "people" checks.'],
      127: ['Check 1: who is asking?', 'Authentication.'],
      128: ['Nobody is logged in?', 'Then there is nothing to decide.'],
      129: ['Sends the visitor to the login page.', 'Nothing is deleted.'],
      131: ['Loads the message, or answers `404`.', 'A number that does not exist is no reason to crash.'],
      132: ['Check 2: is it theirs?', 'Authorization. Without this line, every member could delete everything.'],
      133: ['Answers as if the message did not exist.', 'A `403` would tell a stranger that a private message has this number.'],
      135: ['Marks the message for deletion.', 'We get here only if every check has passed.'],
      136: ['Carries it out.', 'Now it is gone.'],
      137: ['Remembers a message for the next page.', 'The member sees that it worked.'],
      138: ['Back to the wall.', 'A refresh does not delete again.'],
      141: ['The login page: `GET` shows it, `POST` checks it.', 'The login form carries a token too.'],
      142: ['Shows and checks the login.', 'It does not limit the number of tries yet: see Flask-Limiter above.'],
      143: ['Only when the form was sent.', 'A `GET` goes to the last line and shows the page.'],
      144: ['Reads the name, in lowercase.', 'So `Ada` and `ada` are the same account.'],
      145: ['Reads the password as it is.', 'It is used once and never stored or printed.'],
      146: ['Looks for the account.', 'A comparison with `==` on a column becomes a bound parameter.'],
      147: ['Is there such a user, **and** does the password fit the hash?', 'Both mistakes lead to the same line below.'],
      148: ['Empties the old session.', 'The login starts clean, and a new CSRF token is made on the next page.'],
      149: ['Remembers who is logged in.', 'Only the number, no other data.'],
      150: ['Goes to the wall.', 'The login is done.'],
      151: ['One message for both mistakes.', 'It does not tell a stranger which names exist.'],
      152: ['Shows the login page.', 'Also after a wrong try.'],
      155: ['The address for logging out, `POST` only.', 'As a `GET`, a stranger\'s page could log you out with a hidden picture.'],
      156: ['Logs the member out.', 'It works even if nobody is logged in.'],
      157: ['Empties the session.', 'The user number and the token are gone.'],
      158: ['Back to the start page.', 'It shows the link to the login.'],
      161: ['The next function builds the page for `400`.', 'This is what a request without a valid token gets.'],
      162: ['Receives the error.', 'We do not show its details.'],
      163: ['A friendly explanation.', 'A real member may see it too, for example with a form from yesterday. So it says what to do.'],
      164: ['The page **and** the status `400`.', 'Without the number, Flask would send `200 OK`.'],
      167: ['The page for `404`.', 'Also for messages that belong to others.'],
      168: ['Receives the error.', 'The same shape as above.'],
      169: ['A short explanation.', 'It does not say *why* there is nothing to see.'],
      170: ['The page and the status `404`.', 'All errors share one template.'],
      173: ['The page for a crash.', 'Used only when debug mode is off, so on the public site.'],
      174: ['Receives the error.', 'The details go to the server log, for you.'],
      175: ['A calm sentence.', 'Least information: no file names, no SQL, no Python.'],
      176: ['The page and the status `500`.', 'The file ends here. There is no `app.run(debug=True)`.']
    }
  },
  walkthrough: `Press **Run app**. When the app starts, \`practice_env.py\` sets a random \`SECRET_KEY\`, \`app.py\` reads it, and the start-up check is satisfied. Log in as \`ada\` with \`ada-practice\`. Here is what happens for the two requests that matter most.

**A real form.** Ada pins the message "See you on Monday":

1. Before that, she opened the wall with \`GET /\`. While Jinja filled in the forms, it called \`csrf_token()\`. The function made a token, put it into the session, and the same text went into the hidden field.
2. She presses **Pin it**. The browser sends \`POST /add\` with \`csrf_token\`, \`body\` and \`link\`, and adds the session cookie.
3. Flask checks the signature of the cookie with the secret key. It fits, so the session can be trusted.
4. Before any route runs, Flask calls \`check_csrf()\`. The method is \`POST\`. The token of the session and the token of the form are equal, so the function ends without returning anything, and the request goes on.
5. \`add()\` asks \`current_user()\`: it is ada. \`check_message()\` finds no error.
6. The message is saved with ada as its author, and Flask answers \`302\` to \`/\`.
7. The browser asks for \`GET /\`, and the new message is on the wall.

**The stranger's form.** Ada visits \`/static/other-site.html\` and presses **Show me the cats**:

1. The browser sends \`POST /add\` with only one field, \`body\`. (In the practice browser, the cookie travels along, as in a browser without the SameSite rule.)
2. The cookie is valid, so the session is ada's.
3. \`check_csrf()\` finds the token in the session, but the form has none. It calls \`abort(400)\`.
4. \`add()\` **never runs**. Flask calls \`bad_request()\`, and the visitor sees "Form not accepted".

Now repeat the other attacks from this lesson: the gold image, the two searches, the \`javascript:\` link, and \`POST /message/2/delete\`. Also open **Show the raw HTTP response** after the login, and look at the \`Set-Cookie\` line: it now ends with \`Secure; HttpOnly; Path=/; SameSite=Lax\`.`,
  output: `Practice browser, in order:

/ : "Please log in to see the wall."
Log in as ada: two messages, "Who wants to study loops on Monday?" and "Me! I will bring snacks."
Pin <img src="x" onerror="...">: the message appears as plain text, and the page stays light
Search for o'clock : "No messages found."
Search for %' OR 1=1 -- : "No messages found."
Pin a message with the link javascript:... : a red note "The link must start with http:// or https://."
POST /message/2/delete with Go : "Form not accepted"
/static/other-site.html, then "Show me the cats" : "Form not accepted"

Server log (practice area), the last request:
POST /add  form: {"body":"I love spam. Buy more spam!"}  →  400 BAD REQUEST`,
  mistakes: [
    {
      title: 'The key is not set in this terminal window (RuntimeError)',
      md: 'You start the app, and it stops at once. This is the check doing its job. It happens most often after you opened a **new** terminal window: the variable lived in the old one. (The example removes the key first, so that you can see the error in the practice area too.)',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import os

from flask import Flask

os.environ.pop("SECRET_KEY", None)  # practice area only: makes sure that no key is set

app = Flask(__name__)

secret_key = os.environ.get("SECRET_KEY")
if not secret_key:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
app.config["SECRET_KEY"] = secret_key


@app.route("/")
def home():
    return "The app started."
`,
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 11, in <module>
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
RuntimeError: Set the SECRET_KEY environment variable before starting the app.`,
      fix: 'The last line tells you what to do. Set the variable in the **same window**, look at it, and start the app again. PowerShell: `$env:SECRET_KEY = "your-key"`, then `$env:SECRET_KEY` to see it. macOS and Linux: `export SECRET_KEY="your-key"`, then `echo "$SECRET_KEY"`. If you use a `.env` file, check three things: it is next to `app.py`, its name is exactly `.env` (not `.env.txt`), and `python-dotenv` is installed in the active virtual environment. (If the package is missing, Flask gives you a clue: `Tip: There are .env files present. Install python-dotenv to use them.`) Do **not** "fix" it by writing a key into the code.'
    },
    {
      title: 'Setting the variable without $env: in PowerShell (not recognized)',
      md: 'Many instructions on the internet are written for macOS and Linux. PowerShell has its own way to set a variable. Without `$env:`, it thinks that you typed the name of a program.',
      code: { lang: 'terminal', src: 'PS C:\\Users\\sam\\study-wall> SECRET_KEY="abc"' },
      error: `SECRET_KEY=abc : The term 'SECRET_KEY=abc' is not recognized as the name of a cmdlet, function, script file, or
operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try
again.`,
      fix: 'In PowerShell, write `$env:` in front of the name, and spaces around `=` are fine.',
      fixed: {
        lang: 'terminal',
        src: `PS C:\\Users\\sam\\study-wall> $env:SECRET_KEY = "abc"
PS C:\\Users\\sam\\study-wall> $env:SECRET_KEY
abc`
      }
    },
    {
      title: 'A form without the hidden field ("Form not accepted")',
      md: 'You added a new form to a template, everything looks right, and pressing its button always gives `400`. The form does not send a token. The same happens if you write `{{ csrf_token }}` without parentheses: then the field holds a description of the function, not a token.',
      code: {
        lang: 'html',
        src: `<form method="post" action="{{ url_for('add') }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <button type="submit">Pin it</button>
</form>`
      },
      error: '(no Python error: the page says "Form not accepted", and the server log shows  POST /add  →  400 BAD REQUEST)',
      fix: 'Look at the server log of the practice area: `form: {...}` lists the fields that arrived. If `csrf_token` is missing, add the hidden line to the form. **Never** turn the check off to make the message go away.',
      fixed: {
        lang: 'html',
        src: `<form method="post" action="{{ url_for('add') }}">
  <input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
  <label for="body">Message</label>
  <input type="text" id="body" name="body">
  <button type="submit">Pin it</button>
</form>`
      }
    },
    {
      title: 'Comparing a token that is not there (TypeError)',
      md: 'Here `.get()` has no second value, so a missing token is `None`, and `compare_digest` cannot compare `None`. The attacker is stopped, but by a crash: every such request gives a `500` and fills your log. Press **Send** in the practice browser to see it.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import hmac
import secrets

from flask import Flask, abort, request, session

app = Flask(__name__)
app.config["SECRET_KEY"] = "only-for-this-small-example"


@app.before_request
def check_csrf():
    if request.method == "POST":
        if not hmac.compare_digest(session.get("csrf_token"), request.form.get("csrf_token")):
            abort(400)


@app.route("/", methods=["GET", "POST"])
def home():
    if "csrf_token" not in session:
        session["csrf_token"] = secrets.token_hex(32)
    return '<form method="post"><button>Send</button></form>'
`,
        requests: [{ method: 'GET', path: '/' }, { method: 'POST', path: '/' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 13, in check_csrf
    if not hmac.compare_digest(session.get("csrf_token"), request.form.get("csrf_token")):
           ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: unsupported operand types(s) or combination of types: 'str' and 'NoneType'`,
      fix: 'Give both `.get()` calls an empty text as the second value, refuse an empty `expected`, and compare bytes with `.encode()`. The form also needs its hidden field. Note the wrong idea to avoid: do not write `if sent and ...`, because then a request **without** a token would pass.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import hmac
import secrets

from flask import Flask, abort, request, session

app = Flask(__name__)
app.config["SECRET_KEY"] = "only-for-this-small-example"


@app.before_request
def check_csrf():
    if request.method == "POST":
        expected = session.get("csrf_token", "")
        sent = request.form.get("csrf_token", "")
        if not expected or not hmac.compare_digest(expected.encode(), sent.encode()):
            abort(400)


@app.route("/", methods=["GET", "POST"])
def home():
    if "csrf_token" not in session:
        session["csrf_token"] = secrets.token_hex(32)
    token = session["csrf_token"]
    return f'<form method="post"><input type="hidden" name="csrf_token" value="{token}"><button>Send</button></form>'
`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'name="csrf_token"' } },
          { method: 'POST', path: '/', expect: { status: 400 } },
          { method: 'POST', path: '/', data: { csrf_token: 'é' }, expect: { status: 400 } }
        ]
      }
    },
    {
      title: 'Adding .env to .gitignore after it was committed',
      md: '`.gitignore` only affects files that Git does not know yet. If `.env` is already in a commit, Git goes on watching it. Here the line `.env` is in `.gitignore`, and Git still reports a change in the file (`M` means "modified"):',
      code: {
        lang: 'terminal',
        src: `(.venv) $ git status --short
 M .env`
      },
      error: '(no error message: Git goes on saving your secret)',
      fix: '`git rm --cached .env` takes the file out of Git and leaves it on your disk. Then commit. **But the old key is still in the history**, where anybody with a copy of the repository can read it. So also make a new key and use that one from now on.',
      fixed: {
        lang: 'terminal',
        src: `(.venv) $ git rm --cached .env
rm '.env'
(.venv) $ git add .gitignore
(.venv) $ git commit -m "Stop tracking .env"`
      }
    }
  ],
  exercise: {
    md: `**Close the holes in an API.** This small API keeps the tasks of two users. It has a login, but the other two routes never look at it. (The tasks live in a dictionary, so you can concentrate on the checks.)

First, see the problem. Press **Run app**: \`GET /api/tasks\` answers with **everybody's** tasks, and you never logged in. Then choose \`DELETE\`, type \`/api/tasks/2\`, and press **Go**: grace's task is gone.

Now change the two routes:

1. \`GET /api/tasks\`: if nobody is logged in, answer \`{"error": "Please log in first."}\` with the status \`401\`. Otherwise return only the tasks that belong to this user.
2. \`DELETE /api/tasks/<id>\`: the same \`401\` if nobody is logged in. If the task does not exist **or belongs to somebody else**, answer \`{"error": "Not found."}\` with \`404\`. Otherwise delete it.

To log in, choose \`POST\`, type \`/api/login\`, put \`{"username": "ada", "password": "ada-practice"}\` into the JSON box, and press **Go**. The practice browser keeps the cookie. Empty the JSON box before the next request.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request, session
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config["SECRET_KEY"] = "only-for-this-exercise"

USERS = {
    "ada": generate_password_hash("ada-practice"),
    "grace": generate_password_hash("grace-practice"),
}

TASKS = {
    1: {"id": 1, "title": "Buy milk", "owner": "ada"},
    2: {"id": 2, "title": "Plan the surprise party for Ada", "owner": "grace"},
}


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {"error": "Send a JSON object."}, 400
    username = str(data.get("username", ""))
    password = str(data.get("password", ""))
    if username in USERS and check_password_hash(USERS[username], password):
        session.clear()
        session["username"] = username
        return {"message": "Welcome, " + username + "."}
    return {"error": "Wrong username or password."}, 401


@app.route("/api/tasks")
def list_tasks():
    # Hole: everybody gets every task.
    return list(TASKS.values())


@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    # Hole: everybody can delete every task.
    if task_id not in TASKS:
        return {"error": "Not found."}, 404
    del TASKS[task_id]
    return {"message": "Deleted."}


if __name__ == "__main__":
    app.run()
`,
      requests: [
        { method: 'GET', path: '/api/tasks' },
        { method: 'POST', path: '/api/login', json: { username: 'ada', password: 'ada-practice' } },
        { method: 'DELETE', path: '/api/tasks/2' }
      ]
    },
    hints: [
      'The login stores the name in the session. `username = session.get("username")` gives the name, or `None` if nobody is logged in.',
      'A route can return a dictionary and a status, separated by a comma: `return {"error": "Please log in first."}, 401`.',
      'For the list, use a list comprehension with a condition: `[task for task in TASKS.values() if task["owner"] == username]`.',
      'For deleting, load the task with `TASKS.get(task_id)`. Then one `if` can cover both cases: `if task is None or task["owner"] != username:`. The order matters, because `None["owner"]` would crash.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request, session
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config["SECRET_KEY"] = "only-for-this-exercise"

USERS = {
    "ada": generate_password_hash("ada-practice"),
    "grace": generate_password_hash("grace-practice"),
}

TASKS = {
    1: {"id": 1, "title": "Buy milk", "owner": "ada"},
    2: {"id": 2, "title": "Plan the surprise party for Ada", "owner": "grace"},
}


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {"error": "Send a JSON object."}, 400
    username = str(data.get("username", ""))
    password = str(data.get("password", ""))
    if username in USERS and check_password_hash(USERS[username], password):
        session.clear()
        session["username"] = username
        return {"message": "Welcome, " + username + "."}
    return {"error": "Wrong username or password."}, 401


@app.route("/api/tasks")
def list_tasks():
    username = session.get("username")
    if username is None:
        return {"error": "Please log in first."}, 401
    return [task for task in TASKS.values() if task["owner"] == username]


@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    username = session.get("username")
    if username is None:
        return {"error": "Please log in first."}, 401

    task = TASKS.get(task_id)
    if task is None or task["owner"] != username:
        return {"error": "Not found."}, 404
    del TASKS[task_id]
    return {"message": "Deleted."}


if __name__ == "__main__":
    app.run()
`,
      requests: [
        { method: 'GET', path: '/api/tasks', expect: { status: 401, json: { error: 'Please log in first.' } } },
        { method: 'DELETE', path: '/api/tasks/1', expect: { status: 401, json: { error: 'Please log in first.' } } },
        {
          method: 'POST',
          path: '/api/login',
          json: { username: 'ada', password: 'wrong' },
          expect: { status: 401, json: { error: 'Wrong username or password.' } }
        },
        { method: 'POST', path: '/api/login', body: '[1', expect: { status: 400, json: { error: 'Send a JSON object.' } } },
        {
          method: 'POST',
          path: '/api/login',
          json: { username: 'ada', password: 'ada-practice' },
          expect: { status: 200, json: { message: 'Welcome, ada.' } }
        },
        { method: 'GET', path: '/api/tasks', expect: { status: 200, json: [{ id: 1, title: 'Buy milk', owner: 'ada' }] } },
        { method: 'DELETE', path: '/api/tasks/2', expect: { status: 404, json: { error: 'Not found.' } } },
        { method: 'DELETE', path: '/api/tasks/99', expect: { status: 404, json: { error: 'Not found.' } } },
        { method: 'DELETE', path: '/api/tasks/1', expect: { status: 200, json: { message: 'Deleted.' } } },
        { method: 'GET', path: '/api/tasks', expect: { status: 200, json: [] } }
      ]
    },
    solutionMd: `Both routes now ask the two questions in order: **who are you?** (\`401\` if nobody) and **is it yours?** (\`404\` if not). The list is filtered on the server, so other people's tasks are never sent. Hiding them with JavaScript would not help, because the whole answer is visible in the developer tools.

One answer for "does not exist" and "is not yours" keeps the secret that task 2 exists.

To keep the exercise short, two things from the lesson are missing, and a public version would need both: the secret key belongs in the environment, and the \`POST\` and \`DELETE\` requests should carry a CSRF token in a header. (A stranger's page has a harder time here than with a form, because browsers ask the server for permission before they send a cross-site \`DELETE\` or JSON request. A token does not depend on that.)`
  },
  quiz: [
    {
      q: 'A member types `javascript:...` as a link. The template shows it with `<a href="{{ message.link }}">`. Why is Jinja\'s escaping not enough?',
      answer: 2,
      options: [
        ['Jinja does not escape text inside attributes', 'No. It does escape there: quote marks become `&#39;` and `&#34;`.'],
        ['Because the template should use `|safe`', 'No. That would switch the escaping off and open a second door.'],
        [
          'The danger is in the meaning of the address, and the text needs no special HTML character',
          'Yes. HTML and URLs are two languages, so they need two protections. For the link, accept only `http://` and `https://`.'
        ],
        ['Because links must be stored in a separate table', 'No. Where the link is stored makes no difference.']
      ]
    },
    {
      q: 'Which line is safe when `word` comes from a visitor?',
      answer: 0,
      options: [
        ['`query.where(Message.body.contains(word))`', 'Yes. SQLAlchemy sends `word` as a bound parameter, separate from the SQL.'],
        [
          '`query.where(db.text(f"body LIKE \'%{word}%\'"))`',
          'No. The f-string glues the word into raw SQL. An ORM does not protect text that you glue yourself.'
        ],
        ['`query.where(db.text("body LIKE \'%" + word + "%\'"))`', 'No. Joining with `+` is the same mistake as an f-string.'],
        ['All three, because Flask-SQLAlchemy checks every query', 'No. `db.text()` trusts you to have written the SQL yourself.']
      ]
    },
    {
      q: 'Why does a hidden CSRF token stop the form on the stranger\'s website?',
      answer: 3,
      options: [
        ['The token encrypts the cookie', 'No. The cookie does not change. The token is an extra secret in the form.'],
        ['The browser refuses to open the stranger\'s page', 'No. The page opens, and its form is sent. Your server refuses it.'],
        [
          'The stranger does not know the member\'s password',
          'True, but that is not the reason. The attack works without a password, because the browser adds the cookie.'
        ],
        [
          'The stranger\'s page cannot read the token from your page, and cannot guess it',
          'Yes. It can make the browser send a request, but it cannot read your pages, so the right token is missing.'
        ]
      ]
    },
    {
      q: 'Why does the finished app stop with a `RuntimeError` when `SECRET_KEY` is missing, instead of using a spare key?',
      answer: 1,
      options: [
        ['Because Flask cannot start without a secret key', 'No. Flask starts without one, and complains only when the session is used. The check is ours.'],
        [
          'With a spare key from the code, the public site would seem fine while everybody could forge a login',
          'Yes. A loud stop is noticed at once. A quiet hole may stay for years.'
        ],
        ['Because a spare key would make the app slower', 'No. The speed is the same.'],
        ['Because environment variables cannot have a default value', 'No. `os.environ.get("SECRET_KEY", "spare")` works. That is exactly the danger.']
      ]
    },
    {
      q: 'Ada is logged in and sends `POST /message/2/delete` with a **valid** CSRF token. Message 2 belongs to grace. What stops her?',
      answer: 2,
      options: [
        ['The CSRF token', 'No. It is her own valid token. It proves that she meant it, not that she may do it.'],
        ['The missing Delete button', 'No. She does not need the button to send a request.'],
        ['The line `if message.user_id != user.id: abort(404)`', 'Yes. That is authorization: the server compares the owner with the logged-in user.'],
        ['Nothing, because logged-in users are trusted', 'No. Being logged in answers "who are you?", not "is this yours?".']
      ]
    }
  ],
  recap: [
    '**Never trust input.** Every place where outside text enters another language needs its own protection: `{{ }}` or `textContent` for HTML, bound parameters for SQL, an allow list (`http://`, `https://`) for links.',
    '`|safe`, `innerHTML`, and `db.text(f"...")` are the usual ways to open a door by accident. An ORM does not protect SQL that you glue together yourself.',
    '**Authentication** asks who you are. **Authorization** asks whether this item is yours. Check both on the server, in every route, pages and APIs alike. Hiding a button protects nothing.',
    '**CSRF:** another website can make your browser send a form with your cookie. A random token in the session **and** in each `POST` form stops it. `SameSite=Lax` is a second lock. Real projects use Flask-WTF.',
    'The `SECRET_KEY` comes from an **environment variable**, and the app refuses to start without it. `$env:SECRET_KEY = "..."` in PowerShell, `export SECRET_KEY="..."` on macOS and Linux, or a `.env` file that is never committed.',
    'In public: debug mode off, cookies `Secure`, `HttpOnly` and `SameSite`, error pages that say little, login tries limited, packages up to date.',
    'Before you publish an app, go through the checklist: **Doors, People, Secrets, Settings.**'
  ]
};
