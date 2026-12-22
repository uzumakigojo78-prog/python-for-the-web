/* Module 7, lesson 5: Deploying for free (WSGI servers, a free host, HTTPS, updates). */
window.LESSONS = window.LESSONS || {};

// The diagram of this lesson. js/diagrams.js is loaded before the lessons (tools/check.py loads no diagrams).
if (window.Diagrams) {
  window.Diagrams['deploy-path'] = () => {
    const box = (x, y, w, h, cls = 'dg-box') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="${cls}"/>`;
    const text = (x, y, s, cls = 'dg-text') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${s}</text>`;
    const arrows = (x1, x2, y) => `<path d="M${x1} ${y} L${x2} ${y}" class="dg-line" marker-end="url(#dp-a)"/><path d="M${x2} ${y + 24} L${x1} ${y + 24}" class="dg-line" marker-end="url(#dp-a)"/>`;
    return {
      alt: 'Diagram with two rows. At home: your browser talks to the development server, which runs app.py, all on one computer. On a host: the browser of any visitor sends a request over the internet, protected by HTTPS. It passes the front door of the host, then the WSGI server, then reaches app.py. The answer goes back the same way.',
      caption: 'Top: at home, everything is on one computer. Bottom: on a host, the request crosses the internet inside HTTPS and passes the front door and a WSGI server before it reaches the same `app.py`.',
      svg: `<svg viewBox="0 0 760 330" role="img" aria-label="From the visitor to your code"><defs><marker id="dp-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-head"/></marker></defs>
      <rect x="8" y="28" width="744" height="106" rx="12" class="dg-dash" fill="none"/>${text(380, 18, 'At home: one computer', 'dg-small')}
      ${box(22, 46, 135, 70)}${text(89, 78, 'Browser')}${text(89, 99, 'only you', 'dg-small')}
      ${arrows(162, 265, 69)}
      ${box(270, 46, 220, 70)}${text(380, 78, 'Development server')}${text(380, 99, '127.0.0.1:5000', 'dg-code')}
      ${arrows(495, 598, 69)}
      ${box(603, 46, 135, 70, 'dg-hl')}${text(670, 78, 'app.py')}${text(670, 99, 'your code', 'dg-small')}
      <rect x="262" y="190" width="490" height="106" rx="12" class="dg-dash" fill="none"/>${text(507, 180, 'The host: always on', 'dg-small')}
      ${box(22, 208, 120, 70)}${text(82, 240, 'Browser')}${text(82, 261, 'anybody', 'dg-small')}
      ${arrows(147, 269, 231)}${text(204, 220, 'HTTPS', 'dg-small')}${text(204, 276, 'internet', 'dg-small')}
      ${box(274, 208, 120, 70)}${text(334, 240, 'Front door')}${text(334, 261, 'of the host', 'dg-small')}
      ${arrows(399, 435, 231)}
      ${box(440, 208, 140, 70)}${text(510, 240, 'WSGI server')}${text(510, 261, 'runs your app', 'dg-small')}
      ${arrows(585, 621, 231)}
      ${box(626, 208, 112, 70, 'dg-hl')}${text(682, 240, 'app.py')}${text(682, 261, 'same code', 'dg-small')}
      ${text(380, 320, 'The answer travels back the same way.', 'dg-small')}
      </svg>`
    };
  };
}

window.LESSONS['m7-5'] = {
  id: 'm7-5',
  minutes: 100,
  goal: [
    `explain what [[deploying|deploy]] means, and which parts stand between a visitor's browser and your code`,
    'get an app ready for the internet: packages, secret key, debug mode, database, and tests',
    'run your app with [[Waitress|waitress]], a real [[WSGI server|wsgi server]], on your own computer',
    'put the app on a free host, open it, read its [[error log|error log]], update it, and take it down again',
    'say what [[HTTPS|https]] protects, what it does not protect, and who provides it',
    'explain why a SQLite file survives on one host and disappears on another'
  ],
  analogy: {
    icon: '🎪',
    md: `Picture a **food stall that you run at home**, and then a **stall in a market hall**.

- **At home**, you cook in your own kitchen. It works, but only people in your house can taste the food. When you go to bed, the kitchen closes. (That is your app on \`127.0.0.1\`.)
- **In the market hall**, you rent a small stand. The hall is open day and night, and it has a street address, so anybody can find it. (That is a **host**: a company whose computers are always on.)
- **The guard at the hall's front door** hands every visitor a sealed envelope for their order, so nobody in the crowd can read it. (That is **HTTPS**.)
- **The professional waiter** takes many orders at once and never gets tired. At home, a friend carried the plates one by one. (That is a **WSGI server**, in place of Flask's development server.)
- **You** still cook exactly the same food. (That is your Flask app. The code barely changes.)
- You do **not** leave the key to your house on the counter. (That is the **secret key**: it never travels with the recipe.)

Today you carry your recipe to the market hall and open the stand.`
  },
  explain: `Until now, every app you built had one visitor: you. The address \`127.0.0.1\` always means "this computer" (lesson [4.2](#/lesson/m4-2)), so nobody else could open it. In this lesson you [[deploy]] an app: you put it on a computer that is **always on** and has a **public address**. A friend on the other side of the world can then type that address and see your work.

You do not need to buy a computer. A **[[hosting company|web host]]** (a "host" for short) owns large rooms full of computers and lets you use a small piece of one. Some hosts have a free plan, and you will use one of those.

### Your computer and a server, side by side

| | Your computer | A server at a host |
|---|---|---|
| Who can reach your app? | only you | everybody |
| When does it run? | while your terminal is open | day and night |
| Who starts the app? | you type a command | the host starts it for you |
| Who runs your code? | Flask's [[development server]] | a **WSGI server** |
| What does a visitor see after a crash? | in debug mode: your code | a short, plain error page |
| How is the traffic protected? | it never leaves your computer | with **[[HTTPS|https]]** |

When an app runs for real visitors, programmers say it is **[[in production]]**.

### The parts between a visitor and your code

On your computer, the browser talks almost directly to your app. On a server there are more parts. Each has one job:

1. **The host's front door.** It receives the request from the internet. The traffic arrives scrambled ([[HTTPS|https]]), and the front door unscrambles it. The host looks after this part.
2. **A [[WSGI server|wsgi server]].** It takes each request, hands it to your Flask app, and sends the answer back. It can work on several requests at the same time and keeps going for months. **[[Gunicorn|gunicorn]]** and **[[Waitress|waitress]]** are two well-known ones.
3. **Your app.** The same \`app.py\` as always. It finds the route, calls your view function, and returns a page.

### WSGI in two sentences

**[[WSGI|wsgi]]** (Web Server Gateway Interface, often said "whiskey") is an agreement about how a web server passes a request to a Python app and gets the answer back. Flask follows the agreement, so **any** WSGI server can run **any** Flask app.

That is why you can use one server at home and another one at the host without changing your code. A WSGI server needs to know two things: which **file** to import, and which **object** in it is the app. You will write that as \`app:app\`, which means "in the file \`app.py\`, use the object called \`app\`".

### Why not the development server?

You have seen this warning many times:

\`\`\`text
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
\`\`\`

Now is the moment to obey it. The [Flask documentation](https://flask.palletsprojects.com/en/stable/deploying/) says that the development server is not designed to be particularly secure, stable, or efficient. And in debug mode it is dangerous: a stranger who finds one error page can read parts of your code and may be able to run their own code on the server.

:::note How this lesson was checked
Everything that runs on your own computer was run for real, and the output shown is real. The steps on the hosts' websites were written from the hosts' own documentation, checked on **22 December 2026**. Websites and free plans change often. If a button has another name, look for a word with the same meaning, and open the official page linked next to the step. The **order** of the steps stays the same.
:::`,
  diagram: 'deploy-path',
  sections: [
    {
      h: 'The app you will publish',
      md: `The app is called **Daily Quote**. It is set up in the same way as the \`km-converter\` from lesson [7.3](#/lesson/m7-3): \`app.py\`, \`requirements.txt\`, \`.gitignore\`, and the code on GitHub. It adds two things that many real apps have: a **secret key** and a **database**. (\`km-converter\` goes online too, later in this lesson.)

Daily Quote shows one sentence a day and has a button that sends a heart. A small database counts the hearts.

It was chosen with care. It has **no accounts, no passwords, and no box where visitors can type**. So it stores nothing private, and nobody can write something nasty on your page. That makes it a good first public app.

Make a new folder called \`daily-quote\` with these files:

\`\`\`text
daily-quote/
├── .venv/                  <- your virtual environment (never shared)
├── .gitignore              <- what Git must not save
├── app.py                  <- the Flask app
├── quotes.py               <- the list of sentences
├── requirements.txt        <- the packages the host must install
├── test_app.py             <- two small tests
├── templates/
│   ├── base.html
│   ├── home.html
│   └── not_found.html
├── static/
│   └── style.css
└── instance/
    └── quotes.db           <- created automatically (never shared)
\`\`\`

The code of \`app.py\` is at the end of this section. These are the other files.

**\`quotes.py\`**

\`\`\`python
QUOTES = [
    "Errors are clues, not failures.",
    "Small steps are still steps.",
    "Read the last line of the traceback first.",
    "Build one thing. Test it. Then build the next thing.",
    "Every expert was once stuck on a missing bracket.",
    "Clear code is a gift to the person who reads it next.",
    "Save, commit, push. Then take a break.",
]
\`\`\`

A Python file that holds one list. \`app.py\` imports the list from here. To change the sentences later, you edit only this file.

**\`requirements.txt\`**

\`\`\`text
Flask==3.1.3
Flask-SQLAlchemy==3.1.1
waitress==3.0.2
\`\`\`

The host has an empty Python. This file is its shopping list (lesson [1.6](#/lesson/m1-6)). There is one package per line, and \`==\` fixes the version, so the host installs the same versions you tested. Each package also brings along what it needs itself. These were the newest versions on 22 December 2026.

**\`.gitignore\`**

\`\`\`text
.venv/
__pycache__/
instance/
*.db
.env
\`\`\`

These never go to GitHub: your virtual environment, Python's cache, the database, and a file with secrets if you ever make one.

**\`templates/base.html\`**

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Daily Quote{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

**\`templates/home.html\`**

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>Quote of the day</h1>
<p class="date">{{ today.isoformat() }}</p>
<blockquote>{{ quote }}</blockquote>

<form method="post" action="{{ url_for('add_heart') }}">
  <button type="submit">Send a heart</button>
</form>
<p>Hearts so far: <strong>{{ hearts }}</strong></p>
{% endblock %}
\`\`\`

**\`templates/not_found.html\`**

\`\`\`html
{% extends "base.html" %}
{% block title %}Page not found{% endblock %}
{% block content %}
<h1>Page not found</h1>
<p>There is no page at this address.</p>
<p><a href="{{ url_for('home') }}">Go to the quote of the day</a></p>
{% endblock %}
\`\`\`

**\`static/style.css\`**

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 2rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

h1 {
  color: #2f48b0;
}

.date {
  color: #5b6280;
}

blockquote {
  margin: 1.5rem 0;
  padding: 1rem 1.2rem;
  font-size: 1.3rem;
  background: white;
  border-left: 6px solid #3b5bdb;
}

button {
  padding: 0.5rem 1.2rem;
  font-size: 1rem;
  color: white;
  background: #3b5bdb;
  border: 0;
  border-radius: 0.3rem;
}

.flash {
  padding: 0.6rem 1rem;
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}
\`\`\`

**\`test_app.py\`**

\`\`\`python
import os

os.environ.setdefault("SECRET_KEY", "only-for-tests")

from app import app


def test_home_page_shows_a_quote():
    response = app.test_client().get("/")
    assert response.status_code == 200
    assert "Quote of the day" in response.text


def test_unknown_page_gives_404():
    response = app.test_client().get("/nope")
    assert response.status_code == 404
\`\`\`

The tests work as in lesson [7.2](#/lesson/m7-2). One line is new. The app refuses to start without a key, so \`os.environ.setdefault(...)\` sets a throw-away key for the tests, **before** \`app\` is imported.

### Four decisions that make it ready for the internet

Most of \`app.py\` is familiar. Look for these:

- **The secret key comes from the environment**, and the app stops when it is missing (lesson [7.4](#/lesson/m7-4)). A public app with a known key is worse than an app that does not start.
- **The three cookie switches** are those of lesson 7.4. \`SESSION_COOKIE_SECURE\` is on whenever debug mode is off, so it is on at the host. The HTTPS section below shows what it does.
- **\`app.run()\` has no \`debug=True\`.** For debug mode at home, you type \`--debug\` in the terminal. Then debug mode is something you ask for, and it can never travel to the server inside your code.
- **\`app.run()\` is under the [[main guard|main guard]].** On a host, the WSGI server imports your file. Without the guard, your app would start a second server of its own at that moment.

:::note One difference in the practice area
There is no terminal in the practice area, so you cannot set a \`SECRET_KEY\` there. For that reason, its copy of \`quotes.py\` starts with three extra lines that make a random key. Your own \`quotes.py\`, shown above, does not have them.
:::

Run the app in the fold-out below the code. Send a heart, then open \`/nope\` to see the friendly 404 page.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import os
from datetime import date

from flask import Flask, flash, redirect, render_template, url_for
from flask_sqlalchemy import SQLAlchemy

from quotes import QUOTES

app = Flask(__name__)

secret_key = os.environ.get("SECRET_KEY")
if not secret_key:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
app.config["SECRET_KEY"] = secret_key
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = not app.debug
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///quotes.db"

db = SQLAlchemy(app)


class Counter(db.Model):
    name = db.Column(db.String(20), primary_key=True)
    total = db.Column(db.Integer, nullable=False)


with app.app_context():
    db.create_all()
    if db.session.get(Counter, "hearts") is None:
        db.session.add(Counter(name="hearts", total=0))
        db.session.commit()


@app.route("/")
def home():
    today = date.today()
    quote = QUOTES[today.toordinal() % len(QUOTES)]
    hearts = db.session.get(Counter, "hearts").total
    return render_template("home.html", quote=quote, today=today, hearts=hearts)


@app.route("/heart", methods=["POST"])
def add_heart():
    counter = db.session.get(Counter, "hearts")
    counter.total = Counter.total + 1
    db.session.commit()
    flash("Thank you for the heart!", "success")
    return redirect(url_for("home"))


@app.errorhandler(404)
def page_not_found(error):
    return render_template("not_found.html"), 404


if __name__ == "__main__":
    app.run()`,
        files: {
          'quotes.py': `# Practice area only: there is no terminal here, so these lines make a random key.
# Do not copy them. Your own file starts at the list.
import os, secrets
os.environ.setdefault("SECRET_KEY", secrets.token_hex(32))

QUOTES = [
    "Errors are clues, not failures.",
    "Small steps are still steps.",
    "Read the last line of the traceback first.",
    "Build one thing. Test it. Then build the next thing.",
    "Every expert was once stuck on a missing bracket.",
    "Clear code is a gift to the person who reads it next.",
    "Save, commit, push. Then take a break.",
]
`,
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Daily Quote{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/home.html': `{% extends "base.html" %}
{% block content %}
<h1>Quote of the day</h1>
<p class="date">{{ today.isoformat() }}</p>
<blockquote>{{ quote }}</blockquote>

<form method="post" action="{{ url_for('add_heart') }}">
  <button type="submit">Send a heart</button>
</form>
<p>Hearts so far: <strong>{{ hearts }}</strong></p>
{% endblock %}
`,
          'templates/not_found.html': `{% extends "base.html" %}
{% block title %}Page not found{% endblock %}
{% block content %}
<h1>Page not found</h1>
<p>There is no page at this address.</p>
<p><a href="{{ url_for('home') }}">Go to the quote of the day</a></p>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 2rem auto;
  padding: 0 1rem;
  color: #1f2433;
  background: #f7f8fc;
}

h1 {
  color: #2f48b0;
}

.date {
  color: #5b6280;
}

blockquote {
  margin: 1.5rem 0;
  padding: 1rem 1.2rem;
  font-size: 1.3rem;
  background: white;
  border-left: 6px solid #3b5bdb;
}

button {
  padding: 0.5rem 1.2rem;
  font-size: 1rem;
  color: white;
  background: #3b5bdb;
  border: 0;
  border-radius: 0.3rem;
}

.flash {
  padding: 0.6rem 1rem;
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}
`,
          'requirements.txt': `Flask==3.1.3
Flask-SQLAlchemy==3.1.1
waitress==3.0.2
`
        },
        requests: [
          {method: "GET", path: "/", expect: {status: 200, contains: ["Quote of the day","Hearts so far: <strong>0</strong>"]}},
          {method: "POST", path: "/heart", expect: {status: 302, location: "/"}},
          {method: "GET", path: "/", expect: {status: 200, contains: ["Thank you for the heart!","Hearts so far: <strong>1</strong>"]}},
          {method: "GET", path: "/", expect: {status: 200, contains: "Hearts so far: <strong>1</strong>"}},
          {method: "GET", path: "/heart", expect: {status: 405}},
          {method: "GET", path: "/nope", expect: {status: 404, contains: "Page not found"}}
        ],
        notes: {
          1: ['Imports Python\'s `os` module.', 'Needed for `os.environ`, which holds the environment variables.'],
          2: ['Imports `date` from the standard library.', '`date.today()` gives the current day, which decides the quote.'],
          4: ['Imports the Flask tools.', 'One line for everything this file uses from Flask.'],
          5: ['Imports Flask-SQLAlchemy.', 'It is a separate package, so it must be listed in `requirements.txt`, or the server stops at this line.'],
          7: ['Imports the list from your own file `quotes.py`.', 'Python looks for it next to `app.py`. On the server, the WSGI configuration file makes sure that this folder is searched.'],
          9: ['Creates the app. The object is called `app`.', 'The second half of `app:app` is this name.'],
          11: ['Reads the key from the environment. The result is `None` when it is not set.', 'The code is public on GitHub, so the key must come from somewhere else.'],
          12: ['Is the key missing or empty?', 'An empty text is as bad as no key.'],
          13: ['Stops the app with a clear message.', 'It is better to fail at once than to run with a key that everybody knows.'],
          14: ['Gives the key to Flask.', 'Flask signs the session cookie with it. The flash message after a heart travels in that cookie.'],
          15: ['JavaScript on the page cannot read the cookie.', 'The first of the three cookie switches from lesson 7.4. Flask does this by itself, and writing it down makes the decision visible.'],
          16: ['The browser does not send the cookie with a `POST` that starts on another website.', 'The second switch from lesson 7.4.'],
          17: ['`True` when debug mode is off, and `False` when it is on.', 'The third switch. On the server, debug mode is off, so the cookie travels only over HTTPS. Nobody has to remember it.'],
          18: ['Puts the database in `instance/quotes.db`.', 'The folder is in `.gitignore`, so the server gets its own database.'],
          20: ['Creates the `db` object.', 'It needs the setting in the line above.'],
          23: ['The model `Counter`, in the table `counter`.', 'A variable in Python would start at 0 again after every reload. A table does not.'],
          24: ['The name of the counter, which is also its primary key.', 'With names, you could add a second counter later without changing the table.'],
          25: ['The number itself.', '`nullable=False` means that it can never be empty.'],
          28: ['Opens an application context.', 'Start-up code needs one before it may use the database.'],
          29: ['Creates the table if it is missing.', 'It must be outside the main guard. On a server, the code inside the guard never runs.'],
          30: ['Is there no counter called `hearts` yet?', 'That is true only at the very first start.'],
          31: ['Prepares the counter with 0 hearts.', 'Now `home()` always finds one.'],
          32: ['Saves it.', 'Without the commit, the row would be lost.'],
          35: ['Registers the home page.', 'The only page a visitor needs.'],
          36: ['Defines the view function.', 'Its name is used in `url_for("home")`.'],
          37: ['Asks the server\'s clock for today\'s date.', 'It is inside the function, so it is asked again for every visit. Outside, it would stay on the day the app started.'],
          38: ['Turns the date into a number that grows by 1 each day, and takes the remainder (`%`) after dividing by the length of the list.', 'The remainder is always a valid position in the list, so the quotes take turns, and everybody sees the same one.'],
          39: ['Reads the number of hearts.', 'It comes from the database, so it is right even after a reload.'],
          40: ['Renders the page with the three values.', 'The template shows them.'],
          43: ['Registers `/heart` for POST only.', 'It changes data, so it must not be a GET. Robots that follow links cannot press it by accident.'],
          44: ['Defines the view function.', 'The form in `home.html` sends its POST here.'],
          45: ['Loads the counter.', 'The next line changes it.'],
          46: ['Tells the **database** to add 1. `Counter.total` (capital C) is the column, so SQLAlchemy writes `SET total = total + 1` in SQL.', 'With `counter.total + 1` (small c), Python would do the sum. Then two visitors at the same moment could both turn 7 into 8, and one heart would be lost.'],
          47: ['Saves the change.', 'The SQL runs here.'],
          48: ['Stores a message for the next page.', 'This uses the session, and so it uses the secret key.'],
          49: ['Redirects to the home page.', 'Post/Redirect/Get (lesson 4.7): a refresh does not send a second heart.'],
          52: ['Registers a page for the 404 error.', 'On a public site, visitors do type wrong addresses.'],
          53: ['Defines the handler.', 'Flask passes it the error.'],
          54: ['Shows the friendly page with the status `404`.', 'The number keeps the answer honest.'],
          57: ['Is this file started directly, with `python app.py`?', 'A WSGI server **imports** the file, so on the server the answer is no.'],
          58: ['Starts the development server, with debug mode off.', 'For your own computer only. For debug mode at home, use `flask --app app run --debug`.']
        }
      }
    },
    {
      h: 'Get ready: the checklist',
      md: `Do this on your own computer, before you open any host's website. Most failed deployments fail because one of these is missing.

| Check | Why the server cares | Lesson |
|---|---|---|
| \`requirements.txt\` lists every package you import | the host installs only what is in this file | [1.6](#/lesson/m1-6) |
| no \`debug=True\` anywhere | the debug page shows your code to strangers | [4.2](#/lesson/m4-2) |
| \`SECRET_KEY\` comes from the environment | a key on GitHub is not a secret | [7.4](#/lesson/m7-4) |
| \`app.run()\` only under \`if __name__ == "__main__":\` | the host starts the server, not your file | [2.11](#/lesson/m2-11) |
| you know where the database file is | some hosts throw files away (see below) | [5.4](#/lesson/m5-4) |
| \`.gitignore\` is in place | keeps \`.venv\`, data, and secrets out of GitHub | [7.3](#/lesson/m7-3) |
| the tests pass | it is easier to fix a bug at home | [7.2](#/lesson/m7-2) |
| the security checklist is done (see below) | everybody can now try to break it | [7.4](#/lesson/m7-4) |
| the code is on GitHub | the host copies it from there | [7.3](#/lesson/m7-3) |

### The security checklist, for Daily Quote

Lesson [7.4](#/lesson/m7-4) ended with **Doors, People, Secrets, Settings**. This is the result for this app:

- **Doors:** the templates have no \`|safe\`, there is no hand-written SQL, and visitors cannot type anything.
- **People:** there are no accounts, so there is nobody's data to guard. **One point is different on purpose:** the heart form has no [[CSRF token|csrf token]]. A CSRF attack misuses **who you are** on a site. Here nobody is anybody, and every visitor may press the button anyway. The day you add a login, add the token too.
- **Secrets:** the key comes from the environment, the app refuses to start without it, and \`.env\` is in \`.gitignore\`.
- **Settings:** no debug mode in the code, a short 404 page, and the three cookie switches.

Go through the list like this for every app. An exception is fine when you can say **why**.

### Install and test

Open a terminal in the \`daily-quote\` folder and pick your tab:`,
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
PS C:\\Users\\sam\\daily-quote> python -m venv .venv
PS C:\\Users\\sam\\daily-quote> .venv\\Scripts\\Activate.ps1
(.venv) PS C:\\Users\\sam\\daily-quote> python -m pip install -r requirements.txt
(.venv) PS C:\\Users\\sam\\daily-quote> python -m pip install pytest
(.venv) PS C:\\Users\\sam\\daily-quote> python -m pytest
\`\`\`

- The first two lines make a [[virtual environment|virtual environment]] and switch it on (lesson [1.5](#/lesson/m1-5)).
- \`-r requirements.txt\` means "read the package names from this file".
- \`pytest\` is installed on its own and is not in \`requirements.txt\`, because the server never runs your tests.
- The last line runs the tests. The end of the output should say \`2 passed\`.`
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install -r requirements.txt
(.venv) $ python -m pip install pytest
(.venv) $ python -m pytest
\`\`\`

- The first two lines make a [[virtual environment|virtual environment]] and switch it on (lesson [1.5](#/lesson/m1-5)).
- \`-r requirements.txt\` means "read the package names from this file".
- \`pytest\` is installed on its own and is not in \`requirements.txt\`, because the server never runs your tests.
- The last line runs the tests. The end of the output should say \`2 passed\`.`
        }
      ]
    },
    {
      h: 'Try a production server at home first',
      md: `Do not meet the WSGI server for the first time on somebody else's computer. Try one at home, where you can see everything.

**[[Waitress|waitress]]** runs on Windows, macOS, and Linux, so everybody can use it. It is already in your \`requirements.txt\`. **[[Gunicorn|gunicorn]]** is very popular on servers, but it does not run on Windows. If you try, it stops with a \`ModuleNotFoundError\` about \`fcntl\`, a part of Python that Windows does not have. Nothing is wrong with your computer.

First make a key and put it in the environment. Then start the server:`,
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
(.venv) PS C:\\Users\\sam\\daily-quote> $env:SECRET_KEY = python -c "import secrets; print(secrets.token_hex(32))"
(.venv) PS C:\\Users\\sam\\daily-quote> waitress-serve --host 127.0.0.1 --port 5100 app:app
INFO:waitress:Serving on http://127.0.0.1:5100
\`\`\`

- The first line runs the short Python program that prints a random key, and stores what it prints in the environment variable \`SECRET_KEY\`. The key lasts until you close this window.
- \`waitress-serve\` is the command that came with Waitress.
- \`--host 127.0.0.1\` means "answer only this computer". Do not leave it out: without it, Waitress answers every device on your network.
- \`--port 5100\` is the door number (lesson [4.2](#/lesson/m4-2)). A number other than 5000 avoids a mix-up with the development server.
- \`app:app\` means "the file \`app.py\`, and in it the object \`app\`". Write no \`.py\`.`
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
(.venv) $ export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"
(.venv) $ waitress-serve --host 127.0.0.1 --port 5100 app:app
INFO:waitress:Serving on http://127.0.0.1:5100
\`\`\`

- The first line runs the short Python program that prints a random key. \`$( ... )\` means "use what this command prints". \`export\` stores it in the environment variable \`SECRET_KEY\` until you close this window.
- \`waitress-serve\` is the command that came with Waitress.
- \`--host 127.0.0.1\` means "answer only this computer". Do not leave it out: without it, Waitress answers every device on your network.
- \`--port 5100\` is the door number (lesson [4.2](#/lesson/m4-2)). A number other than 5000 avoids a mix-up with the development server.
- \`app:app\` means "the file \`app.py\`, and in it the object \`app\`". Write no \`.py\`.`
        }
      ]
    },
    {
      h: 'What you should see at home',
      md: `Open \`http://127.0.0.1:5100\` in your browser. The page looks the same as with the development server. Three things are different:

- **The warning is gone.** This server is made for real use.
- **The terminal stays quiet.** Waitress does not print a line for each request. It prints only errors. Silence is good news.
- **Your changes do not show up by themselves.** There is no auto-reload. Press **Ctrl+C** and start the server again after each change. Hosts behave the same way.

Send a heart. Press **Ctrl+C**, start the server again, and refresh the page: the number is still there. It lives in \`instance/quotes.db\`, not in the running program.

:::note No "Thank you" message?
Debug mode is off now, so the cookie that carries the message is \`Secure\`: it wants HTTPS, and your own computer has none. Many browsers make an exception for \`127.0.0.1\` (Microsoft Edge showed the message in our test), but not every browser does. If the message is missing and the heart is counted, all is well. On the real site, with HTTPS, it appears.
:::

### Put the code on GitHub

Create a new, empty, **public** [[repository]] called \`daily-quote\` on GitHub. Then send your project to it, as in lesson [7.3](#/lesson/m7-3):

\`\`\`terminal
$ git init
$ git add .
$ git status
$ git commit -m "First version of Daily Quote"
$ git branch -M main
$ git remote add origin https://github.com/YOUR-GITHUB-NAME/daily-quote.git
$ git push -u origin main
\`\`\`

- \`git init\` starts a history in this folder. \`git add .\` stages every file that \`.gitignore\` allows.
- **Read what \`git status\` prints before you commit.** You should see nine files. You must **not** see \`.venv\`, \`instance\`, or any \`.db\` file.
- \`git commit\` saves the snapshot, and \`git branch -M main\` names the branch \`main\`.
- \`git remote add origin ...\` tells Git where the GitHub copy lives. Put your own GitHub name in the address.
- \`git push -u origin main\` sends it. \`-u\` makes Git remember the place, so next time \`git push\` is enough.

"Public" means that everybody can read the code. That is fine here, because there is no secret in it. It also makes the next part easier: the host can copy a public repository without a password. A **private** repository works too, but then the host needs a key of its own to read it. PythonAnywhere explains that under [External VCS](https://help.pythonanywhere.com/pages/ExternalVCS/).`
    },
    {
      h: 'Which free host?',
      md: `"Free" comes with rules, and each host has different ones. This table was made from the hosts' own pages on **22 December 2026**. Follow the links before you decide, because these rules change often.

| Host | What is free | Card needed? | Does it sleep or expire? | Does a SQLite file survive? |
|---|---|---|---|---|
| [PythonAnywhere](https://help.pythonanywhere.com/pages/FreeAccountsFeatures/) | 1 web app, 512 MiB of disk space | no: the sign-up form asks for a username, email, and password | the web app stops after 1 month, unless you press a button to extend it | **yes** |
| [Render](https://render.com/docs/free) | web services, 750 hours a month | no: the guide says "No payment is required" | sleeps after 15 minutes without visitors, and needs about a minute to wake up | **no**, it is lost at every sleep, restart, and update |
| [Railway](https://docs.railway.com/pricing/free-plan) | $5 of usage each month, after a 30-day trial | no | sleeps after 5 to 10 minutes without outgoing traffic, and stops when the $5 is used up | only on a "volume", an extra you set up |
| [Fly.io](https://docs.fly.io/about/free-plan) | without a card: $1, for 7 days. With a card: $5 of usage each month | **yes**, after the first week | without a card, the app stops after every 5 minutes of running | only on a volume, an extra you set up |

:::warn "Free" with a card is a different kind of free
Read what happens when the free part is used up. PythonAnywhere, Render, and Railway **pause** your app if they have no card from you. Fly.io's page says that with a card, going over the $5 moves you to a paid plan, and **the whole month** is billed. That is not a trick, it is written there. But you must read it before you type a card number.
:::

### The choice for this lesson: PythonAnywhere

These are the reasons:

- You need no card, so a mistake cannot cost you money.
- **Your database file stays.** Almost everything you built in Modules 5 and 6 uses SQLite.
- It was made for Python. You work in a browser, with a Bash terminal like the ones you know.
- You do each step by hand, so you see all the parts from the explanation above.

These are the honest disadvantages:

- There are more steps than on Render, and an update does not happen by itself.
- **Once a month** you must log in and press a button to keep the site running.
- The newest Python there is **3.13** ([list of versions](https://help.pythonanywhere.com/pages/PythonVersions/)). The Python on your computer may be newer. The code in this course needs 3.12 or later, so 3.13 is fine.
- A free account has **one** web app, and its code can contact only [websites on an approved list](https://help.pythonanywhere.com/pages/RequestingAllowlistAdditions/). GitHub is on it.
- Free accounts get help from the community forum, not from the staff.

A shorter path, with Render and your \`km-converter\`, comes after the walkthrough.`
    },
    {
      h: 'Deploy, part 1: bring the code to the host',
      md: `Plan about 30 minutes for the three parts. You do these steps **once**. Later updates take a minute.

Wherever you see \`YOUR-USERNAME\`, type your own PythonAnywhere username. Official guide for these steps: [Setting up Flask applications on PythonAnywhere](https://help.pythonanywhere.com/pages/Flask/).

### Step 1: make an account

1. Open [pythonanywhere.com](https://www.pythonanywhere.com/) and go to **Pricing & signup**.
2. Choose **Create a Beginner account**. That is the free one.
3. Pick a username **carefully**: it becomes part of your public address, \`YOUR-USERNAME.pythonanywhere.com\`. Do not use your full name if you do not want it there.
4. Use a new password that you use nowhere else, and confirm your email address if the site asks you to.

You must be at least 13 years old, and the terms ask for the legal age to make a contract. If you are not an adult yet, ask a parent or guardian first. Other hosts have rules like this, too. There is also a European version of the site, \`eu.pythonanywhere.com\`. If you use it, your address ends in \`.eu.pythonanywhere.com\`.

### Step 2: open a terminal on the server

Go to the **Consoles** page and start a **Bash** console. A terminal opens **inside your browser**. It looks like the one on your computer, but these commands run on PythonAnywhere's computer, which uses Linux. So you type Linux commands here, even if you have Windows at home.

### Step 3: copy the code from GitHub

\`\`\`terminal
$ git clone https://github.com/YOUR-GITHUB-NAME/daily-quote.git
$ cd daily-quote
$ pwd
\`\`\`

- \`git clone\` downloads the whole [[repository]] into a new folder, \`daily-quote\`.
- \`cd daily-quote\` goes into that folder.
- \`pwd\` ("print working directory") shows the full path: \`/home/YOUR-USERNAME/daily-quote\`. **Write this path down.** You need it twice.

### Step 4: make a virtual environment and install the packages

\`\`\`terminal
$ mkvirtualenv daily-quote-env --python=python3.13
(daily-quote-env) $ pip install -r requirements.txt
\`\`\`

- \`mkvirtualenv\` is a helper on PythonAnywhere. It makes a [[virtual environment|virtual environment]] **and** switches it on.
- \`daily-quote-env\` is the name of the environment.
- \`--python=python3.13\` chooses the Python version. Remember it: you must choose the same version again in part 2. ([Official page about virtual environments](https://help.pythonanywhere.com/pages/VirtualenvsExplained/))
- \`pip install -r requirements.txt\` installs your packages, exactly as at home. It can take a few minutes. Wait until the prompt comes back.

If you come back another day, \`workon daily-quote-env\` switches the environment on again.

### Step 5: make a secret key for the server

\`\`\`terminal
(daily-quote-env) $ python -c "import secrets; print(secrets.token_hex(32))"
\`\`\`

It prints 64 random characters. Copy them. You paste them in the next part. This is a **new** key, only for the server. Do not reuse the one from home, do not put it in your project folder, and do not send it to anyone.`
    },
    {
      h: 'Deploy, part 2: connect the host to your app',
      md: `The code is on the server now, but nobody has told the host which app to run.

### Step 6: create the web app

1. Go to the **Web** page and click **Add a new web app**. A small wizard opens.
2. Accept the address \`YOUR-USERNAME.pythonanywhere.com\`.
3. When it asks for a framework, choose **Manual configuration**. Do **not** choose "Flask": that option is for starting a new app from scratch, and you already have one.
4. Choose **Python 3.13**, the same version as in step 4.

You are back on the **Web** page, which now shows the settings of your web app.

### Step 7: tell it about the virtual environment

Find the **Virtualenv** section on the Web page. Type \`daily-quote-env\` and confirm. The page replaces it with the full path. Without this step, the host does not find your packages.

### Step 8: edit the WSGI configuration file

Near the top of the Web page there is a link to the **WSGI configuration file**. It is a Python file that PythonAnywhere's WSGI server reads when it starts. (The host runs that server for you, so you do not need Waitress here.) It is not part of your project, so it never goes to GitHub. That makes it a good place for the key. Many hosts have a settings page for environment variables. On PythonAnywhere, a web app [gets them in this file](https://help.pythonanywhere.com/pages/EnvironmentVariables/).

Click the link. **Delete everything in the file** and put this in its place. Then replace **two placeholders**: \`YOUR-USERNAME\` and the key. Save the file with the button in the editor.

:::warn Do not leave the placeholder in
Replace \`paste-your-long-random-key-here\` with the 64 characters from step 5. With the placeholder, the app starts and looks fine, but everybody who has read this lesson knows your key. Your code cannot notice the difference. Only you can.
:::`,
      code: {
        lang: 'python',
        test: false,
        file: 'WSGI configuration file (on PythonAnywhere)',
        src: `import os
import sys

project_folder = "/home/YOUR-USERNAME/daily-quote"
if project_folder not in sys.path:
    sys.path.insert(0, project_folder)

os.environ["SECRET_KEY"] = "paste-your-long-random-key-here"

from app import app as application`,
        notes: {
          1: ['Imports `os`.', 'To set environment variables.'],
          2: ['Imports `sys`.', 'To tell Python where your project is.'],
          4: ['The full path of your project folder on the server: what `pwd` printed in step 3.', 'Replace `YOUR-USERNAME`. Capital and small letters matter.'],
          5: ['Is this folder missing from the list of places where Python looks for files?', 'The WSGI file is in another folder, so at first Python cannot see your project.'],
          6: ['Puts your folder at the front of that list.', `Now Python finds \`app.py\` and \`quotes.py\`. Without it, you get \`No module named 'app'\`.`],
          8: ['Sets the secret key for the web app.', 'Replace the text in quotes with the 64 characters from step 5. This line must be **above** the import, because `app.py` reads the key while it is imported.'],
          10: ['Imports your app and gives it the second name `application`.', `The host's WSGI server always looks for the name \`application\`. Your object is called \`app\`, so \`as\` connects the two.`]
        }
      }
    },
    {
      h: 'Deploy, part 3: switch it on',
      md: `### Step 9: HTTPS, reload, open

1. On the Web page, find the **Security** section and switch **Force HTTPS** to **Enabled**. From the next reload on, visitors who type \`http://\` are sent to \`https://\` ([official page](https://help.pythonanywhere.com/pages/ForcingHTTPS/)).
2. Click the big **Reload** button at the top of the Web page. "Reload" means: stop the app and start it again with the newest files and settings. **Nothing you change is live before you press it.** Wait until it has finished.
3. Open \`https://YOUR-USERNAME.pythonanywhere.com\`.

(The **Static files** section on the Web page can stay empty. Flask sends the files from your \`static\` folder itself.)

There it is. Send a heart. Then open the address on your phone, with Wi-Fi switched off. That request travels over the mobile network, through the internet, to a computer you have never seen, and your code answers it. **You have a web site.** Send the address to a friend.

If you see an error page instead, stay calm. Errors are clues, not failures. The next step finds the clue.

### Step 10: read the server's error log

There is no debug page on a public site, and that is on purpose. The visitor sees a short "Internal Server Error" or "something went wrong" page. The real message goes into a file that only you can read: the **[[error log|error log]]**.

On the Web page, find the **Log files** and open the **error log**. **The newest entry is at the bottom.** So scroll down, and then read the last line first, as with any traceback.

This is what a crash looks like. It was made on a normal computer, by emptying the list in \`quotes.py\`. The middle is shortened with \`...\`, and on the server you see the full path of \`app.py\`:

\`\`\`text
[2026-12-22 13:07:15,584] ERROR in app: Exception on / [GET]
Traceback (most recent call last):
  ...
  File "app.py", line 38, in home
    quote = QUOTES[today.toordinal() % len(QUOTES)]
                   ~~~~~~~~~~~~~~~~~~^~~~~~~~~~~~~
ZeroDivisionError: division by zero
\`\`\`

Read it in three steps: **what** (\`ZeroDivisionError\`), **where** (\`app.py\`, line 38), and **which visit** caused it (\`Exception on / [GET]\`). Then repair it **at home**, test it, and send the new version. Do not repair code directly on the server: your GitHub copy would no longer match, and the next update would cause trouble.

The page also links to a **server log** (messages from the host's server) and an **access log** (one line per visit). When an old error confuses you, look at the date.

### Step 11: keep it running

A free web app at PythonAnywhere runs for **one month**. To keep it, log in before the month is over and look on the Web page for the button that extends it. Put a monthly reminder in your calendar. If you forget, the site stops, but [the host says](https://blog.pythonanywhere.com/129/) that your files and settings are kept, and that you can log in and switch it on again. An account that nobody uses for six months [may be deleted](https://www.pythonanywhere.com/terms/).

### Step 12: take it down again

You decide how long your app is public. You can stop at different levels:

- **Remove the web app.** Look on the Web page for the option to delete the web app. The address stops working. Your files stay.
- **Remove the files.** In a Bash console, go to your home folder with \`cd ~\`, look with \`ls\`, and then type \`rm -rf daily-quote\`. **Careful:** \`rm -rf\` deletes the folder and everything in it, including the database, without asking and without a recycle bin. Your code is still on GitHub. The hearts are not. To remove the packages as well, type \`rmvirtualenv daily-quote-env\`.
- **Remove the account.** The [help page](https://help.pythonanywhere.com/pages/DeleteAccount/) explains how to ask for this.`
    },
    {
      h: 'A second path: Render, with your km-converter',
      md: `Your free PythonAnywhere account has one web app, and it is taken. So the \`km-converter\` from lesson [7.3](#/lesson/m7-3) goes to another host.

[Render](https://render.com/docs/your-first-deploy) works differently. You fill in **one form**, and after that every \`git push\` updates the site by itself. The price for that comfort: on the free plan, **files do not stay**. \`km-converter\` has no database, so it loses nothing. Daily Quote would start again with 0 hearts after every sleep.

### Prepare it at home

Two files change. \`requirements.txt\` gets one more line at the end, for the production server:

\`\`\`text
blinker==1.9.0
click==8.5.1
Flask==3.1.3
itsdangerous==2.2.0
Jinja2==3.1.6
MarkupSafe==3.0.4
Werkzeug==3.1.9
waitress==3.0.2
\`\`\`

(Keep your own version numbers in the other lines.) In **\`app.py\`**, only the last line changes. \`debug=True\` goes away, so that it can never travel to a server:

\`\`\`python
from flask import Flask, render_template, request

app = Flask(__name__)

MILES_PER_KM = 0.621371


@app.route("/")
def index():
    km_text = request.args.get("km", "").strip()
    result = None
    error = None
    if km_text:
        try:
            km = float(km_text)
        except ValueError:
            error = "Please type a number, for example 5 or 12.5."
        else:
            miles = km * MILES_PER_KM
            result = f"{km:g} km is {miles:.2f} miles."
    return render_template("index.html", km=km_text, result=result, error=error)


if __name__ == "__main__":
    app.run()
\`\`\`

There is no secret key here, because this app uses no session and no \`flash()\`. In the \`km-converter\` folder, with its virtual environment switched on, install the packages and try it:

\`\`\`terminal
(.venv) $ python -m pip install -r requirements.txt
(.venv) $ waitress-serve --host 127.0.0.1 --port 5100 app:app
INFO:waitress:Serving on http://127.0.0.1:5100
\`\`\`

Open \`http://127.0.0.1:5100\`, convert 5 km, and stop the server with **Ctrl+C**. Then send the change to GitHub:

\`\`\`terminal
(.venv) $ git add app.py requirements.txt
(.venv) $ git commit -m "Prepare for deployment with Waitress"
(.venv) $ git push
\`\`\`

### Fill in the form at Render

1. Sign up at [render.com](https://render.com/). The guide says that no payment is required. If you are asked for a card all the same and you do not want to give one, stop here. Your first site is already online.
2. Click **+ New**, then **Web Service**. Connect your GitHub account when the page offers it, pick the \`km-converter\` repository, and click **Connect**.
3. Fill in the form:

| Field | Value | Why |
|---|---|---|
| Language | \`Python 3\` | the tools for Python |
| Branch | \`main\` | the branch it copies |
| Build Command | \`pip install -r requirements.txt\` | runs once for each new version |
| Start Command | \`waitress-serve --host 0.0.0.0 --port $PORT app:app\` | starts your app |
| Compute | **Free** | check this one twice |

4. Click **Deploy** and watch the log. When the status is **Live**, open the address of your service. It ends in \`.onrender.com\`. HTTPS is already on.

**Two parts of the start command are new.** At home you used \`--host 127.0.0.1\`, which means "only this computer". On Render, the front door is **another** computer, so the app must listen on every network connection of its machine. That is what \`0.0.0.0\` means. \`$PORT\` is an environment variable that Render sets: the host chooses the door number, not you. ([Render's page about ports](https://render.com/docs/web-services#port-binding))

Render's own [Flask guide](https://render.com/docs/deploy-flask) uses Gunicorn, with \`gunicorn app:app\`. That works too, if you add \`gunicorn\` to \`requirements.txt\`. This lesson uses Waitress because you have already tested it at home.

### Afterwards

- **Errors** are on the service's [Logs](https://render.com/docs/logging) page.
- **The first visit after a quiet time** takes about a minute, because the app has to wake up.
- **An app with a secret key** needs one more step: add \`SECRET_KEY\` with a new key on the service's [Environment](https://render.com/docs/configure-environment-variables) page.
- **To take it down,** open the settings of the service and look for the option to delete it.`
    },
    {
      h: 'Where does your data live?',
      md: `Your code is in three places now: at home, on GitHub, and on the server. Your **data** is not. \`instance/\` is in \`.gitignore\`, so each computer has its **own** database file:

| Place | Code | Database |
|---|---|---|
| your computer | yes | \`instance/quotes.db\` with your test hearts |
| GitHub | yes | none |
| PythonAnywhere | yes | \`/home/YOUR-USERNAME/daily-quote/instance/quotes.db\` with the real hearts |

Three things follow from this:

- The public site starts with **0 hearts**, not with your test data. That is what you want.
- \`git pull\` brings new code and leaves the database alone.
- If you delete the server's file, the data is gone. For an app that matters, download a copy now and then. On PythonAnywhere, the **Files** page has a download button next to each file.

:::warn Changing a model is different from changing a page
\`db.create_all()\` makes tables that are missing. It never changes a table that exists (lesson [5.4](#/lesson/m5-4)). If you add a column at home and update the server, the server still has the old table, and you see \`no such column\` in the error log. At home, you delete the file and start again. On a server with real data, you need a [[migration]].
:::

### Hosts that forget

On some hosts, each start of your app gets a **fresh copy** of the disk. Everything the app wrote since the last start is gone. Render's free plan works like this. Nothing is broken, and there is no error message. The database is empty again, and that is all you see. So always ask a host one question first: **do files that my app writes survive a restart?**

### When SQLite is no longer enough

SQLite is a fine start for a small site with few visitors. PythonAnywhere itself [does not recommend it](https://help.pythonanywhere.com/pages/KindsOfDatabases/) for a serious production site. Move to a **database server** when one of these is true:

- your host does not keep files,
- many people save data at the same moment (SQLite lets only one of them write at a time),
- the data is important, and you need proper backups.

The usual choice is **[[PostgreSQL|postgresql]]**. The good news: your models stay almost the same, because SQLAlchemy speaks to both. What changes is \`SQLALCHEMY_DATABASE_URI\`. That is a topic for after this course.`
    },
    {
      h: 'HTTPS: what the lock means',
      md: `Lesson [4.6](#/lesson/m4-6) said that a POST body is not secret on its own, and lesson [6.2](#/lesson/m6-2) said the same about the login cookie. Here is the missing piece.

### Without HTTPS

A request does not jump from your browser to the server. It passes through many devices: the Wi-Fi in the café, the internet provider, and more. With plain \`http://\`, the request is **readable text**, like a postcard. Somebody on the same open Wi-Fi with a free program can read:

- the full address of every page you open,
- everything in a form, **including passwords**,
- the [[cookie|cookie]] that keeps you logged in. With a copy of it, they can be you.

They can even **change** the page on its way to you.

### With HTTPS

[[HTTPS|https]] is HTTP inside a sealed envelope. It does three jobs:

1. **Secret:** the content is [[encrypted|encryption]], which means scrambled so that only the browser and the server can read it.
2. **Unchanged:** if somebody changes one character on the way, the browser notices.
3. **The right server:** the server shows a **[[certificate|certificate]]** that proves it really belongs to the name in the address bar.

The person in the café still sees **that** you visit \`YOUR-USERNAME.pythonanywhere.com\`. They cannot see which page, or what you type.

### Who provides it?

The host. PythonAnywhere [supplies the certificate](https://help.pythonanywhere.com/pages/HTTPSSetup/) for addresses that end in \`.pythonanywhere.com\`, and Render [does the same](https://render.com/docs/tls) for \`.onrender.com\`. You wrote no code for it. The front door of the host handles HTTPS and passes the request on to your app.

At home, \`http://127.0.0.1:5100\` has no HTTPS, and that is fine: the request never leaves your computer.

### What the lock does not promise

Browsers show a lock or another small symbol next to the address. It means "your connection to **this name** is private". It does **not** mean "this site is honest". A thief can get a certificate for a site with a strange name too. So still read the name in the address bar.

It also does not repair your app. SQL injection, XSS, and missing permission checks (lesson [7.4](#/lesson/m7-4)) work over HTTPS exactly as well as without it.

### The cookie that waits for HTTPS

One mistake is still possible. If a visitor opens an \`http://\` address of your site one time, the browser would send the cookie as readable text. This line from lesson 7.4 forbids it:

\`\`\`python
app.config["SESSION_COOKIE_SECURE"] = not app.debug
\`\`\`

\`app.debug\` is \`False\` on the server, so \`not app.debug\` is \`True\`: the protection is on. When you develop with \`--debug\`, it is off. These are the real headers from two runs of Daily Quote, first with \`--debug\` and then with Waitress (the long middle is cut out):

\`\`\`text
Set-Cookie: session=eyJfZmxhc2hlcyI6W3si…; HttpOnly; Path=/; SameSite=Lax
Set-Cookie: session=eyJfZmxhc2hlcyI6W3si…; Secure; HttpOnly; Path=/; SameSite=Lax
\`\`\`

The one new word, \`Secure\`, tells the browser: "send this cookie only over HTTPS". Why not switch it on everywhere? At home there is no HTTPS, so some browsers would throw the cookie away, and your flash messages and logins would stop working while you develop.`
    },
    {
      h: 'Public means public',
      md: `Your address is not a secret, even if you tell nobody. Robots visit new sites all the time. Some work for search engines. Others look for weak spots, and you may find requests for pages you never made in your access log, answered with \`404\`. For Daily Quote that is harmless.

Keep these rules for every learning project you publish:

- **No private data.** No real names, addresses, health information, or photos of other people. Not yours either.
- **Think twice before you publish an app with accounts.** If people register on your blog from lesson 6.2, you are responsible for their data. People reuse passwords, whatever you tell them. Finish the checklist of lesson [7.4](#/lesson/m7-4) first, and tell your testers to use a made-up password.
- **Text boxes invite everybody.** If visitors can post text, somebody will post something you do not want on your page. That is why Daily Quote has only a button.
- **Everybody can press the button.** A script could send a thousand hearts. Here it does not matter. Ask yourself for each feature: what happens if somebody does this a thousand times?
- **Free is safest without a card.** With no card on file, the worst case is that your site pauses. Before you ever give a host your card, find its page about spending limits.
- **Take down what you no longer look after.** An old, forgotten app is the easiest one to break into.`
    },
    {
      h: 'The routine for every update',
      md: `The first deployment is long. After that, every update is the same short routine. Try it now: add one more sentence to the list in \`quotes.py\`, for example \`"You put this on the internet yourself.",\`, and send it to your public site.

The commands are in the next part. Type the first group **at home**, and the second group in the **Bash console at the host**. Then press **Reload** on the Web page.`
    }
  ],
  code: [
    {
      label: 'Windows (PowerShell)',
      lang: 'terminal',
      file: 'first at home, then at the host',
      src: `(.venv) PS C:\\Users\\sam\\daily-quote> python -m pytest
(.venv) PS C:\\Users\\sam\\daily-quote> git add quotes.py
(.venv) PS C:\\Users\\sam\\daily-quote> git commit -m "Add a quote about publishing"
(.venv) PS C:\\Users\\sam\\daily-quote> git push

$ cd ~/daily-quote
$ git pull
$ workon daily-quote-env
(daily-quote-env) $ pip install -r requirements.txt`,
      notes: {
        1: ['Runs your tests.', 'The last chance to find a mistake while nobody else can see it.'],
        2: ['Stages the file you changed.', 'To see which files changed, type `git status` first.'],
        3: ['Saves a snapshot with a short message.', '`-m` means "the message comes next". It tells the future you what changed.'],
        4: ['Sends the new commit to GitHub.', 'The host copies it from there.'],
        6: ['**From here on, type in the Bash console on PythonAnywhere.** This goes into the project folder.', '`~` is short for your home folder.'],
        7: ['Downloads the new commits and updates the files.', 'The database is not in Git, so it is not touched.'],
        8: ['Switches the virtual environment on.', 'Needed only if `requirements.txt` changed.'],
        9: ['Installs new or changed packages.', 'Needed only if `requirements.txt` changed. Otherwise pip tells you that everything is already there.']
      }
    },
    {
      label: 'macOS and Linux',
      lang: 'terminal',
      file: 'first at home, then at the host',
      src: `(.venv) $ python -m pytest
(.venv) $ git add quotes.py
(.venv) $ git commit -m "Add a quote about publishing"
(.venv) $ git push

$ cd ~/daily-quote
$ git pull
$ workon daily-quote-env
(daily-quote-env) $ pip install -r requirements.txt`,
      notes: {
        1: ['Runs your tests.', 'The last chance to find a mistake while nobody else can see it.'],
        2: ['Stages the file you changed.', 'To see which files changed, type `git status` first.'],
        3: ['Saves a snapshot with a short message.', '`-m` means "the message comes next". It tells the future you what changed.'],
        4: ['Sends the new commit to GitHub.', 'The host copies it from there.'],
        6: ['**From here on, type in the Bash console on PythonAnywhere.** This goes into the project folder.', '`~` is short for your home folder.'],
        7: ['Downloads the new commits and updates the files.', 'The database is not in Git, so it is not touched.'],
        8: ['Switches the virtual environment on.', 'Needed only if `requirements.txt` changed.'],
        9: ['Installs new or changed packages.', 'Needed only if `requirements.txt` changed. Otherwise pip tells you that everything is already there.']
      }
    }
  ],
  walkthrough: `You have changed one file, \`quotes.py\`, and sent it on its way. This is what happens, from your keyboard to your friend's screen:

1. \`python -m pytest\` checks the app at home. If a test fails, **stop here** and repair it. The public site still runs the old version, so nobody notices.
2. \`git add\`, \`git commit\`, and \`git push\` save the change and copy it to GitHub. The public site has **not** changed yet.
3. \`git pull\`, typed in the host's Bash console, copies the change from GitHub to the server's disk. The public site has **still** not changed: the running app read \`quotes.py\` when it started, and it does not look again.
4. You press **Reload**. The host stops the app and starts it again. The [[WSGI server|wsgi server]] reads the WSGI configuration file. That file sets \`SECRET_KEY\` and imports \`app\` from \`app.py\`.
5. While \`app.py\` is imported, it finds the key, connects to the database, and sees that the table is already there. The hearts are safe.
6. Your friend opens \`https://YOUR-USERNAME.pythonanywhere.com\`. The browser checks the certificate and sends \`GET /\` in its sealed envelope.
7. The host's front door opens the envelope and passes the request to the WSGI server. The WSGI server calls your Flask app.
8. Flask finds the route \`/\` and calls \`home()\`. The function picks today's quote, reads the number of hearts, and renders \`home.html\`.
9. The page goes back the same way: Flask, WSGI server, front door, envelope, browser. Your friend sees it a moment later.

Steps 6 to 9 are the request and response cycle from your first lesson about the web. Only the distance is new.

**On Render** (\`km-converter\`) the routine is shorter: after \`git push\`, steps 3 and 4 happen by themselves.

:::tip My change does not show up
Check in this order. **(1)** Did you \`git push\`? Look at the file on GitHub. **(2)** Did \`git pull\` say that \`quotes.py\` changed? **(3)** Did you press **Reload**? **(4)** Is your browser showing an old copy of the CSS? Try a [[hard refresh]].
:::

:::note A different day on the server
\`date.today()\` asks the **server's** clock. PythonAnywhere's clock shows [UTC](https://help.pythonanywhere.com/pages/SettingTheTimezone/), the world's standard time, wherever you live. So the quote may change in the middle of your afternoon. That is not a bug in your code. It is a good reminder that the code now runs somewhere else.
:::`,
  output: `In your terminal at home, the end of the test run:
============================== 2 passed in 0.37s ==============================

After git commit (your short id will be different):
[main a609b31] Add a quote about publishing
 1 file changed, 1 insertion(+)

In the Bash console at the host, the end of git pull:
Updating c388c2c..a609b31
Fast-forward
 quotes.py | 1 +
 1 file changed, 1 insertion(+)

In every browser in the world, after Reload:
the quote of the day, and the same number of hearts as before`,
  mistakes: [
    {
      title: 'The server does not know the secret key (RuntimeError)',
      md: 'The key you typed in the terminal at home lives **only in that terminal window**. The server has never heard of it. You see this error when the key is missing on the server, and also at home when you open a new terminal window. On PythonAnywhere there is one more cause: in the WSGI configuration file, the line `from app import app as application` stands **above** the line that sets the key. Python reads from top to bottom, so the key arrives too late.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import os

from flask import Flask

app = Flask(__name__)

secret_key = os.environ.get("SECRET_KEY")
if not secret_key:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
app.config["SECRET_KEY"] = secret_key


@app.route("/")
def home():
    return "Hello, internet!"`,
        requests: [
          {method: "GET", path: "/"}
        ]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 9, in <module>
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
RuntimeError: Set the SECRET_KEY environment variable before starting the app.`,
      fix: `This error is your own safety check doing its job. **At home:** set the variable again in this window (see "Try a production server at home first"). **On PythonAnywhere:** in the WSGI configuration file, put the \`os.environ["SECRET_KEY"] = ...\` line **above** the import, save, and press Reload. **On Render:** add \`SECRET_KEY\` on the service's Environment page. Do **not** "repair" it by writing a key into \`app.py\`: that file is public on GitHub.`
    },
    {
      title: 'A package is missing from requirements.txt (ModuleNotFoundError)',
      md: 'At home everything works, because you installed the package at some point. The server installs **only** what is in `requirements.txt`. Here, somebody forgot to list Flask-SQLAlchemy:',
      code: {
        lang: 'text',
        file: 'requirements.txt',
        src: `Flask==3.1.3
waitress==3.0.2`
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 5, in <module>
    from flask_sqlalchemy import SQLAlchemy
ModuleNotFoundError: No module named 'flask_sqlalchemy'`,
      fix: `Read the name in the last line, and add that package to \`requirements.txt\`. The import name and the package name can differ a little: you import \`flask_sqlalchemy\` and install \`Flask-SQLAlchemy\`. Then commit, push, and pull. On PythonAnywhere, also run \`workon daily-quote-env\` and \`pip install -r requirements.txt\` again, and press Reload. If the package **is** in the file, the web app is probably not using your virtual environment: check the Virtualenv section (step 7).

To find a missing package at home, make a fresh, empty virtual environment, install only from \`requirements.txt\`, and start the app there.`,
      fixed: {
        lang: 'text',
        file: 'requirements.txt',
        src: `Flask==3.1.3
Flask-SQLAlchemy==3.1.1
waitress==3.0.2`
      }
    },
    {
      title: 'A wrong name in app:app',
      md: `A WSGI server needs \`file:object\`. A small slip gives one of these real messages from Waitress:

| You typed | Last line of the message | Meaning |
|---|---|---|
| \`main:app\` | \`No module named 'main'\` | there is no file \`main.py\` in this folder |
| \`app:application\` | \`module 'app' has no attribute 'application'\` | \`app.py\` exists, but nothing in it has that name |
| \`app.py\` | \`module 'app' has no attribute 'py'\` | write \`app:app\`, without \`.py\` |
| \`app\` | the server **starts**, and every page gives a 500 error with \`TypeError: 'module' object is not callable\` in the terminal (new Python versions add a hint) | the part after the colon is missing |

Waitress prints its long help text first. **Scroll to the end.** The clue is in the last lines:`,
      code: {
        lang: 'terminal',
        src: '$ waitress-serve --host 127.0.0.1 --port 5100 app:application'
      },
      error: `There was an exception (AttributeError) importing your module.

It had these arguments: 
1. module 'app' has no attribute 'application'`,
      fix: `Look at your own project. The part before the colon is the file name without \`.py\`. The part after it is the variable in \`app = Flask(__name__)\`. For Daily Quote, both are \`app\`. Also check that your terminal is **inside** the project folder: from another folder, even \`app:app\` ends with \`No module named 'app'\`. In PythonAnywhere's WSGI file, the same slip reads \`ImportError: cannot import name 'application' from 'app'\` when you forget the \`as\` in \`from app import app as application\`.`,
      fixed: {
        lang: 'terminal',
        src: '$ waitress-serve --host 127.0.0.1 --port 5100 app:app'
      }
    },
    {
      title: 'Showing the development server to the world',
      md: 'The command below seems to work: visitors can open your site. But `0.0.0.0` lets everybody in, and the server behind it is the **development** server with the debugger switched on. That is the most dangerous mistake of this lesson. A stranger who causes one error sees parts of your code and gets a page that is built to run Python code.',
      code: {
        lang: 'terminal',
        src: '$ flask --app app run --debug --host 0.0.0.0'
      },
      error: 'WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.',
      fix: 'Use a WSGI server and no `--debug`. A close relative of this mistake is `app.run()` **without** the main guard. With `python app.py` you do not notice it. Try Waitress, and you do: the development server starts instead, and Waitress never opens its door. On PythonAnywhere, your app then tries to start a second server while the host imports it, and visitors get a [502 or 504 error](https://help.pythonanywhere.com/pages/Flask504And502Errors/). Keep `app.run()` under `if __name__ == "__main__":`.'
    },
    {
      title: 'The app listens at the wrong door (host or port)',
      md: `The host says that the start command ran, but the site does not answer. On Render, the deploy can fail with a message in the log, because Render finds no open port. The app is running, but it listens at the wrong door. \`127.0.0.1\` means "only this computer", and on a server, "this computer" is the server itself. The host's front door cannot get in.`,
      code: {
        lang: 'text',
        file: 'Start Command on Render',
        src: 'waitress-serve --host 127.0.0.1 --port 5100 app:app'
      },
      error: '(no Python error: the app is running, but the host cannot reach it)',
      fix: 'Where the host gives you a start command field, use `--host 0.0.0.0` and the port the host chooses, `$PORT`. At home, stay with `127.0.0.1`. On PythonAnywhere you never choose a host or a port, so this cannot happen there.',
      fixed: {
        lang: 'text',
        file: 'Start Command on Render',
        src: 'waitress-serve --host 0.0.0.0 --port $PORT app:app'
      }
    },
    {
      title: 'The page has lost its design (missing static files)',
      md: 'At home the page was blue and tidy. On the server it is black text on white. Two causes are common. **(1)** The file was never committed. Look for `static/style.css` on GitHub. **(2)** Capital letters. The file is called `Style.css`, but the page asks for `style.css`. Windows, and most Macs, treat these as the same name. **Linux does not**, and nearly all servers run Linux.',
      code: {
        lang: 'text',
        file: 'project folder',
        src: `daily-quote/
└── static/
    └── Style.css      <- the page asks for style.css`
      },
      error: '(no Python error: the page works without its design, and the address /static/style.css shows "Not Found")',
      fix: 'Open `https://YOUR-USERNAME.pythonanywhere.com/static/style.css` directly in the browser. If you see "Not Found", compare the names letter by letter. Use only small letters in file names, and this problem never comes back. If you see your CSS there, the browser is showing an old copy of the page: do a [[hard refresh]].'
    }
  ],
  exercise: {
    md: `A friend has written **Word Cards**, a tiny app that shows a new word at each visit. They want to put it on the internet today. It works, but it is not ready. Make it ready, in **\`app.py\`**:

1. **TODO 1.** The secret key is written in the code. Read it from the environment variable \`SECRET_KEY\` instead, and stop with a \`RuntimeError\` when it is missing.
2. **TODO 2.** The session cookie must travel only over HTTPS when debug mode is off, and must not be sent with a \`POST\` from another website.
3. **TODO 3.** The last line is dangerous on a server, for two reasons. Repair both.
4. **On paper:** which two lines belong in \`requirements.txt\` if your friend also wants to test with Waitress? And which **last line** does the WSGI configuration file on PythonAnywhere need?

Press **Run app** after each change. The app should keep counting your visits. (As before, the practice area's copy of \`words.py\` makes a key for you.)

**When you have done that, do it for real:** add a sentence of your own to \`quotes.py\`, and take it all the way from your keyboard to your public site.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, session

from words import WORDS

app = Flask(__name__)
# TODO 1: read the key from the environment, and stop when it is missing
app.config["SECRET_KEY"] = "my-secret"
# TODO 2: two cookie switches from lesson 7.4


@app.route("/")
def home():
    session["visits"] = session.get("visits", 0) + 1
    word = WORDS[session["visits"] % len(WORDS)]
    return f"<h1>{word}</h1><p>Your visits: {session['visits']}</p>"


# TODO 3: two problems in the next line
app.run(debug=True, host="0.0.0.0")`,
      files: {
        'words.py': `# Practice area only: there is no terminal here, so these lines make a random key.
# Do not copy them. Your own file starts at the list.
import os, secrets
os.environ.setdefault("SECRET_KEY", secrets.token_hex(32))

WORDS = ["compass", "lantern", "harbor", "pebble"]
`
      },
      requests: [
        {method: "GET", path: "/", expect: {status: 200, contains: "Your visits: 1"}},
        {method: "GET", path: "/", expect: {status: 200, contains: "Your visits: 2"}}
      ]
    },
    hints: [
      'TODO 1: copy the four lines from Daily Quote, from `secret_key = os.environ.get("SECRET_KEY")` to `app.config["SECRET_KEY"] = secret_key`. You also need `import os` as the first line.',
      'TODO 2 is two lines. Look for `SESSION_COOKIE_SAMESITE` and `SESSION_COOKIE_SECURE` in Daily Quote. The second one uses `not app.debug`.',
      'TODO 3: remove **both** arguments from `app.run(...)`, and put the call under `if __name__ == "__main__":`. Do not forget the indentation.',
      'On paper: a line in `requirements.txt` looks like `Flask==3.1.3`. For the WSGI file, ask yourself: what is the file called, and what is the object called? Is anything different from Daily Quote?'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `import os

from flask import Flask, session

from words import WORDS

app = Flask(__name__)
secret_key = os.environ.get("SECRET_KEY")
if not secret_key:
    raise RuntimeError("Set the SECRET_KEY environment variable before starting the app.")
app.config["SECRET_KEY"] = secret_key
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = not app.debug


@app.route("/")
def home():
    session["visits"] = session.get("visits", 0) + 1
    word = WORDS[session["visits"] % len(WORDS)]
    return f"<h1>{word}</h1><p>Your visits: {session['visits']}</p>"


if __name__ == "__main__":
    app.run()`,
      files: {
        'words.py': `# Practice area only: there is no terminal here, so these lines make a random key.
# Do not copy them. Your own file starts at the list.
import os, secrets
os.environ.setdefault("SECRET_KEY", secrets.token_hex(32))

WORDS = ["compass", "lantern", "harbor", "pebble"]
`
      },
      requests: [
        {method: "GET", path: "/", expect: {status: 200, contains: "Your visits: 1"}},
        {method: "GET", path: "/", expect: {status: 200, contains: "Your visits: 2"}}
      ]
    },
    solutionMd: `The app does the same as before. What changed is **who knows the key** and **how it starts**.

- The key is no longer in the code, so the code can be public. Without a key, the app refuses to start, and you find out at once.
- \`SESSION_COOKIE_SECURE\` is \`True\` on the server, and \`False\` when you develop with \`--debug\`. \`SameSite=Lax\` keeps the cookie away from forms on other websites.
- The last line had two problems. \`debug=True\` would show the debugger to strangers, and without the main guard the host would start a second server by accident. \`host="0.0.0.0"\` is gone too: at home, only you need to reach the app.

**On paper.** \`requirements.txt\` needs these two lines:

\`\`\`text
Flask==3.1.3
waitress==3.0.2
\`\`\`

The last line of the WSGI configuration file is the same as for Daily Quote, because the file is \`app.py\` and the object is \`app\`:

\`\`\`python
from app import app as application
\`\`\``
  },
  quiz: [
    {
      q: 'Your app works with `flask --app app run`. Why do you use a WSGI server such as Waitress on the internet?',
      answer: 2,
      options: [
        ['Because Flask apps must be rewritten before they can go online.', 'No. The same `app.py` runs on both. Both servers follow the WSGI agreement.'],
        ['Because the development server cannot show CSS.', 'It can. Your pages looked fine with it all through this course.'],
        ['Because the development server is made for building, not for real visitors: it is not designed to be secure, stable, or efficient.', 'Yes. A WSGI server is made to run for months and to serve many visitors. And it has no debugger that could show your code.'],
        ['Because a WSGI server repairs mistakes in your code.', 'No. A bug stays a bug. It only ends up in the error log instead of on a debug page.']
      ]
    },
    {
      q: 'The app runs at home. On the server, the error log ends with `RuntimeError: Set the SECRET_KEY environment variable before starting the app.` What do you do?',
      answer: 0,
      options: [
        [`Set \`SECRET_KEY\` on the server: in the WSGI configuration file above the import, or in the host's environment settings.`, 'Yes. An environment variable belongs to one computer. The one you set in your terminal at home never reaches the server.'],
        ['Write the key into `app.py`, commit, and push.', 'The error would go away, and your key would be public on GitHub. Anybody could then forge your session cookies.'],
        ['Delete the `if not secret_key:` check.', 'That switches off the alarm and leaves the fire. Sending a heart would then crash, because `flash()` needs a key.'],
        ['Add `SECRET_KEY` to `requirements.txt`.', 'That file lists packages to install. It cannot set variables.']
      ]
    },
    {
      q: 'A web page shows a lock (HTTPS) next to its address. What do you know for sure?',
      answer: 3,
      options: [
        ['The owner of the site is honest.', 'No. Anybody can get a certificate for a name they own, thieves included.'],
        ['The site has no security holes.', 'No. HTTPS protects the journey. SQL injection and XSS work over HTTPS as well.'],
        ['Nobody can see that you visit this site.', 'Not quite. Someone on the same network can usually still see the name of the site. They cannot see which page, or what you type.'],
        ['Your connection to the site with this name is private, and nobody changes the page on the way.', 'Yes. That is exactly the promise, and it is not more than that. So always read the name, too.']
      ]
    },
    {
      q: 'You put Daily Quote on a free Render service. The next morning, there are 0 hearts again. What happened?',
      answer: 1,
      options: [
        ['A visitor deleted the hearts.', 'The app has no route that removes hearts, so no visitor can do that.'],
        ['The app went to sleep, and its files, including `quotes.db`, were thrown away.', `Yes. Render's free services do not keep files after a sleep, a restart, or an update. Use a host that keeps files, or a database server.`],
        ['`db.create_all()` empties the table at every start.', 'No. It only creates tables that are missing. On your own computer, the hearts survive a restart.'],
        ['SQLite files are always deleted after a day.', 'No. A SQLite file stays as long as the disk it is on. The question is whether the **host** keeps the disk.']
      ]
    },
    {
      q: 'You changed `quotes.py`, pushed it to GitHub, and typed `git pull` on PythonAnywhere. The site still shows the old quotes. What is missing?',
      answer: 2,
      options: [
        ['You must delete the web app and create it again.', 'No. That is a lot of work for nothing. The setup from the first time stays.'],
        ['Visitors must clear their cookies.', 'Cookies have nothing to do with the quotes. The page is built on the server.'],
        ['You must press **Reload** on the Web page.', 'Yes. The running app read `quotes.py` when it started. Reload starts it again with the new files.'],
        ['You must run the app with `--debug` on the server.', 'Never on a public site. Auto-reload is comfortable at home, but debug mode shows your code to strangers.']
      ]
    }
  ],
  recap: [
    `**Deploying** means putting your app on a computer that is always on and has a public address. Between the visitor and your code stand the host's front door (**HTTPS**), a **WSGI server**, and then your Flask app.`,
    `**WSGI** is an agreement between web servers and Python apps. So Waitress, Gunicorn, or a host's own server can all run the same \`app.py\`. They need to know the file and the object: \`app:app\`.`,
    'Get ready at home: `requirements.txt`, no debug mode, `SECRET_KEY` from the environment, `app.run()` under the main guard, `.gitignore`, passing tests, and the code on GitHub. Then try Waitress on your own computer.',
    'On **PythonAnywhere**: clone, virtual environment, **Manual configuration**, WSGI file, Reload. For an update: `git push` at home, `git pull` at the host, **Reload**. When something breaks, read the **error log** from the bottom.',
    `Ask every host: **do files survive a restart?** On PythonAnywhere they do. On Render's free plan they do not. For bigger or more important data, move to a database server such as PostgreSQL.`,
    '**HTTPS** keeps the connection private and unchanged, and proves the name of the server. It does not prove that a site is honest, and it does not repair bugs. `SESSION_COOKIE_SECURE` keeps the session cookie off plain `http://`.',
    'Public means **everybody**. Publish no private data, know the limits of your free plan, extend it in time, and take down what you no longer look after.',
    '🎉 **Stop for a moment and look back.** At the start of this course you installed Python and printed one line in a terminal. Now you have a web site on the internet that you planned, wrote, tested, secured, and published. You can call yourself somebody who builds for the web, because you do.',
    'What comes next? [Module 8](#/lesson/m8-1) shows you two other Python web frameworks, FastAPI and Django, and helps you choose your next project.'
  ]
};
