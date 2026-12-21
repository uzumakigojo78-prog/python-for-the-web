/* Module 5, lesson 5: CRUD explained (a full Flask + Flask-SQLAlchemy app). */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m5-5'] = {
  id: 'm5-5',
  minutes: 55,
  goal: [
    'name the four [[CRUD|crud]] actions (create, read, update, delete) and match each one to a SQL statement, an HTTP method, and a Flask-SQLAlchemy call',
    'plan the routes of a full CRUD app: a list, a detail page, a create form, an edit form, and a delete button',
    'create a row: check the input, `db.session.add()`, `db.session.commit()`, `flash()`, and then redirect ([[Post/Redirect/Get|post/redirect/get]])',
    'show an edit form that is already filled in, and update a row by changing its attributes and committing',
    'delete a row only through a `POST` form, and explain why a delete link (a GET) is dangerous, using the idea of a [[safe method]]',
    'use [[db.get_or_404|get_or_404]] in every route that takes an id, so a missing row gives a 404 page'
  ],
  analogy: {
    icon: '🗂️',
    md: `Picture a small box of **index cards**, like the box for a recipe collection.

- **Create:** you write a new card, check that it has a title, and file it in the box. When you finish, someone hands you the freshly filed card and says, "Here it is, on the shelf." You look at the shelf, not at your pen. (That is the redirect.)
- **Read:** you flip through the box to see all the titles (the **list**), or you pull out one card to read it (the **detail** page).
- **Update:** you take **one** card out, correct it with an eraser, and put it back in the same place. You do not write a second card. The card you take out already has its old words on it, so you only change what is wrong. (That is the pre-filled edit form.)
- **Delete:** there is a **shredder** with a button on it. Pressing it destroys a card for good. You would never build one that shreds a card every time somebody walks past it. The button must need a **deliberate press**. (That is the rule "delete only with POST.")

Today you build all four actions for real, with a database behind them.`
  },
  explain: `In lesson [5.4](#/lesson/m5-4) you learned the tools: models, \`db.session\`, \`select\`, and \`get_or_404\`. In lesson [4.6](#/lesson/m4-6) and [4.7](#/lesson/m4-7) you learned forms, validation, redirects, and flash messages. This lesson puts the two halves together. Almost every web app is built from the same four actions, and you will use them in every project in Module 6.

### CRUD: the four things you do with data

**[[CRUD|crud]]** is the name for those four actions:

| Letter | Action | What the visitor does | SQL | SQLAlchemy |
|---|---|---|---|---|
| **C** | Create | fills in a form for a new item | \`INSERT\` | \`db.session.add(obj)\`, then \`commit()\` |
| **R** | Read | looks at a list, or at one item | \`SELECT\` | \`db.select(...)\`, \`db.get_or_404(...)\` |
| **U** | Update | corrects an item | \`UPDATE\` | change an attribute, then \`commit()\` |
| **D** | Delete | removes an item | \`DELETE\` | \`db.session.delete(obj)\`, then \`commit()\` |

A to-do list, a blog, a shop, and a photo site all follow this table. Only the nouns change.

### The pages and routes of a CRUD app

Plan the routes **before** you write code. This lesson's app keeps short **notes**. Each note has a title, some text, and a "pinned" switch. These are its pages:

| Page | Address | Methods | What it does |
|---|---|---|---|
| The list (**R**) | \`/\` | GET | shows every note, pinned notes first |
| One note (**R**) | \`/note/<id>\` | GET | shows one note, with Edit and Delete buttons |
| New note (**C**) | \`/add\` | GET and POST | GET shows an empty form. POST checks it and saves |
| Edit note (**U**) | \`/note/<id>/edit\` | GET and POST | GET shows the form filled in. POST checks it and saves |
| Delete (**D**) | \`/note/<id>/delete\` | **POST only** | removes the note, then redirects |

Two ideas are worth stopping on:

1. **One address for the form and for the result.** As in lesson 4.6, \`/add\` accepts both GET and POST. A GET means "show me the form", and a POST means "here is what I filled in."
2. **A browser form can only send GET or POST.** The \`method\` of an HTML form is \`get\` or \`post\`, and nothing else works. That is why *update* and *delete* are POST routes too. (APIs, which come later in the course in lesson [6.3](#/lesson/m6-3), can use other methods, but forms cannot.)

### The same pattern, four times

Every action that **changes** data follows the same short recipe. Learn it once:

1. **Find** the row (for update and delete): \`db.get_or_404(Note, note_id)\`.
2. **Check** the input (for create and update). If it is bad, show the form again with the error messages and the typed values, status \`200\`. Nothing is saved.
3. **Change** the data: add, set attributes, or delete.
4. **Commit.** Without it, nothing is saved.
5. **Flash** a short message, such as "Note saved."
6. **Redirect** to a page that uses GET, so refreshing cannot repeat the action.

Steps 5 and 6 are the post/redirect/get pattern from lesson 4.7. You will see all six steps in the code below.`,
  diagram: 'http-methods',
  sections: [
    {
      h: 'Create: a form, a check, a save, a redirect',
      md: `Creating a note takes one route that does two jobs. This is its shape, with the details left out:

\`\`\`python
@app.route("/add", methods=["GET", "POST"])
def add_note():
    if request.method == "POST":
        # read the fields, check them
        # if they are fine: save, flash, redirect
        # if they are not: fall through and show the form again
    return render_template("form.html", ...)
\`\`\`

The save itself is three lines you already know from lesson 5.4:

\`\`\`python
note = Note(title=title, body=body, pinned=pinned)
db.session.add(note)
db.session.commit()
\`\`\`

and then comes the part that is new in this lesson: **where to go next**.

\`\`\`python
flash("Note saved.", "success")
return redirect(url_for("show_note", note_id=note.id))
\`\`\`

After \`commit()\`, the database has given the new note its \`id\`, so \`note.id\` holds a number such as \`3\`. You can use it to send the visitor straight to the new note's own page. Without the redirect, a refresh would send the form again, and you would save the same note twice (lesson 4.7).

### A checkbox is different from a text box

The notes have a "pinned" switch, which is an HTML checkbox. A checkbox behaves differently from a text box:

- When it is **checked**, the browser sends \`pinned=on\` (the default value of a checkbox is the text \`on\`).
- When it is **not checked**, the browser sends **nothing at all**. There is no \`pinned\` field in the form data.

So you read it like this:

\`\`\`python
pinned = request.form.get("pinned") == "on"
\`\`\`

\`request.form.get("pinned")\` gives \`"on"\` or \`None\`. Comparing it with \`"on"\` turns that into \`True\` or \`False\`. (Reading it with square brackets, \`request.form["pinned"]\`, would answer \`400 Bad Request\` for every unchecked box, as in lesson 4.6.)`
    },
    {
      h: 'Read: the list and the detail page',
      md: `Reading is the part you already know from lesson 5.4. Two routes do it:

\`\`\`python
query = db.select(Note).order_by(Note.pinned.desc(), Note.id.desc())
notes = db.session.execute(query).scalars().all()
\`\`\`

\`order_by\` takes **two** sort keys. First, \`Note.pinned.desc()\` puts pinned notes (true, stored as 1) before the others. Then, among notes with the same pinned value, \`Note.id.desc()\` puts the newest first (the newest note has the highest id).

For a single note, every route that has an id in its address starts the same way:

\`\`\`python
note = db.get_or_404(Note, note_id)
\`\`\`

Use [[get_or_404|get_or_404]] in **every** route that takes an id: detail, edit, and delete. If the note does not exist, the visitor sees your 404 page. If you use \`db.session.get(Note, note_id)\` instead, a missing note gives \`None\`, and the rest of the route fails in a confusing way (see the mistakes section).

The 404 page itself is the \`@app.errorhandler(404)\` from lesson 4.7. It is useful here, because a note that was deleted in one browser tab can still be linked from another.`
    },
    {
      h: 'Update: the edit form is the create form with old values in it',
      md: `An edit page has to show the form **already filled in** with the note's current title, text, and pin. Then the visitor changes what is wrong and presses save. The route has the same two jobs as \`/add\`:

\`\`\`python
note = db.get_or_404(Note, note_id)
title = note.title
body = note.body
pinned = note.pinned
\`\`\`

These three variables start with the saved values. They go into the form, so the form opens filled in. If the visitor sends a POST, the same three variables are **replaced** by what they typed, and the form is shown again with that (when there are errors) so they do not lose their changes. This is the same trick as lesson 4.6: *the variables are what the form shows*.

When the input is fine, you update the row. A row you loaded from the database is a live object, so you change its attributes and commit:

\`\`\`python
note.title = title
note.body = body
note.pinned = pinned
db.session.commit()
\`\`\`

You do **not** call \`db.session.add(note)\`: the session already knows this object, because it loaded it. It notices the changes and sends one \`UPDATE\` when you commit.

:::warn Change the object only after the check passed
In the app below, \`note.title = title\` is written inside \`if not errors:\`. If you moved it above the check, a bad title would be put on the object before you decided to keep it, and the code gets harder to follow. Check first, change second.
:::

### One template for both forms

The "new note" form and the "edit note" form have the same boxes. Instead of writing two files that drift apart, the app has **one** \`form.html\`, and each route passes what differs: the heading, the form's \`action\`, the button text, and the starting values.

\`\`\`html
<form method="post" action="{{ action }}">
  <input type="text" id="title" name="title" value="{{ title }}">
  <textarea id="body" name="body" rows="6">{{ body }}</textarea>
  <input type="checkbox" name="pinned"{% if pinned %} checked{% endif %}>
  <button type="submit">{{ button }}</button>
</form>
\`\`\`

Each kind of box has its own way of showing a starting value:

- A **text box** uses the \`value\` attribute: \`value="{{ title }}"\`.
- A **textarea** has no \`value\` attribute. Its starting text goes **between** the tags: \`<textarea ...>{{ body }}</textarea>\`.
- A **checkbox** is shown ticked when the word \`checked\` is present, so the template writes it only when \`pinned\` is true.

Jinja2 escapes the values automatically (lesson 4.4), so a title such as \`Tom & "Jerry"\` is shown correctly inside the \`value\` attribute and cannot break the page.`
    },
    {
      h: 'Delete: only with POST, never with a link',
      md: `Deleting is the one action you cannot undo, so it needs the most care. The route accepts **only** POST:

\`\`\`python
@app.route("/note/<int:note_id>/delete", methods=["POST"])
def delete_note(note_id):
    note = db.get_or_404(Note, note_id)
    title = note.title
    db.session.delete(note)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))
\`\`\`

The page shows a small **form with one button**, not a link:

\`\`\`html
<form method="post" action="{{ url_for('delete_note', note_id=note.id) }}">
  <button type="submit">Delete this note</button>
</form>
\`\`\`

### Why not a link?

A link such as \`<a href="/note/3/delete">Delete</a>\` sends a **GET** request. GET is a **[[safe method|safe method]]**: by agreement, it only *reads* and changes nothing, so many things call GET addresses without a person deciding to:

- A browser may **prefetch** a link in the background to make it faster.
- A **search engine** or a link-preview tool follows every link it can find, to see what is behind it.
- Another website can put \`<img src="https://your-site/note/3/delete">\` in a page. The visitor's browser "loads the picture" and deletes the note.

If deleting were a GET, any of these would delete your data, with nobody pressing anything. A POST is not sent by those things on their own. (A hostile page can still send a POST with a hidden form. That attack is CSRF, from lesson 4.6, and it needs an extra defense.) **Anything that changes data belongs to POST.** (Security basics, lesson [7.4](#/lesson/m7-4), returns to protecting forms.)

### What the visitor sees if they try anyway

If someone types \`/note/3/delete\` into the address bar, the browser sends a GET, and Flask answers \`405 METHOD NOT ALLOWED\`. That is the correct reaction: the address exists, but it does not accept that method. Nothing is deleted.

Pressing the delete button twice, or pressing it in two tabs, sends two POSTs. The first one deletes the note. The second finds no note, and \`get_or_404\` answers \`404\`. Nothing breaks, and that is the other reason to use \`get_or_404\` here. (One exception: if you delete the newest note and then add another, SQLite can give the new note the same number, and the old button would delete it.)

### A detail in the code: save the title first

The flash message mentions the note's title, so the route stores it in a variable **before** deleting: \`title = note.title\`. The order stays clear: you read what you need, then you delete.

:::note Asking "Are you sure?"
Many apps ask for a confirmation before deleting. You can build that with a little JavaScript (lesson [3.4](#/lesson/m3-4)) or with a second page that shows the question and a Yes button. The rule stays the same either way: the delete itself is a POST. This lesson leaves the confirmation out to keep the code short.
:::`
    },
    {
      h: 'What the database sees',
      md: `With \`SQLALCHEMY_ECHO\` switched on (lesson 5.4), the terminal shows the SQL behind each action. This is the real output for one create, one update, and one delete (shortened, with the timestamps and timings removed):

\`\`\`text
INSERT INTO note (title, body, pinned) VALUES (?, ?, ?)
[generated in ...] ('Shopping', 'milk', 1)
COMMIT
...
SELECT note.id, note.title, note.body, note.pinned
FROM note
WHERE note.id = ?
[...] (1,)
UPDATE note SET title=?, body=?, pinned=? WHERE note.id = ?
[...] ('Shopping list', 'milk, eggs', 0, 1)
COMMIT
...
DELETE FROM note WHERE note.id = ?
[...] (1,)
COMMIT
\`\`\`

- **Create** is one \`INSERT\`. The \`1\` at the end of its values is \`pinned=True\`.
- **Update** begins with the \`SELECT\` that \`get_or_404\` runs to find the row, then one \`UPDATE\` with the new values and the id.
- **Delete** also begins with that \`SELECT\`, and ends with one \`DELETE ... WHERE note.id = ?\`. The \`WHERE\` is what makes it remove one row and not the whole table.`
    },
    {
      h: 'The project folder',
      md: `Here is the app of this lesson, a small notes app with five pages.

\`\`\`text
notes-app/
├── app.py                  <- model, check_note(), and the CRUD routes
├── templates/
│   ├── base.html           <- page frame, navigation, and the flash messages
│   ├── index.html          <- the list of notes (Read)
│   ├── note.html           <- one note, with Edit and Delete (Read)
│   ├── form.html           <- the form for creating AND editing
│   └── error.html          <- the 404 page
├── static/
│   └── style.css
└── instance/
    └── notes.db            <- created automatically
\`\`\`

Work through the pages in this order, and watch the **server log** after each step: add a note with an empty title (an error, no redirect), add a real one (a redirect to the note), edit it, pin it, delete it, and finally type \`/note/99\` in the address bar.`
    },
    {
      h: 'Running it on your own computer',
      md: `Start the app the usual way. The log shows what each action does to the browser's requests:

\`\`\`terminal
(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
127.0.0.1 - - [21/Dec/2026 11:02:05] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:10] "GET /add HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:25] "POST /add HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 11:02:25] "GET /note/1 HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:40] "POST /note/1/edit HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 11:02:40] "GET /note/1 HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:52] "POST /note/1/delete HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 11:02:52] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:03:03] "GET /note/1/delete HTTP/1.1" 405 -
\`\`\`

(The \`GET /static/style.css\` lines are left out here.)

- Every action that changes data (\`POST /add\`, \`POST /note/1/edit\`, \`POST /note/1/delete\`) answers \`302\`, and the **very next line** is the \`GET\` the browser makes after the redirect, with the same time.
- The last line is somebody typing the delete address by hand: a \`GET\` gets \`405\`, and the note is safe.
- Stop the app (Ctrl+C) and start it again: your notes are still there, in \`instance/notes.db\`.

If you have set the \`SECRET_KEY\` environment variable (lesson 4.7), the app uses it. If not, it uses the placeholder, which is fine for learning. Flash messages need the key.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///notes.db"

db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)
    body = db.Column(db.Text, nullable=False, default="")
    pinned = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()


def check_note(title, body):
    errors = []
    if not title:
        errors.append("Please enter a title.")
    elif len(title) > 80:
        errors.append("The title can have at most 80 characters.")
    if len(body) > 2000:
        errors.append("The note can have at most 2000 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Note).order_by(Note.pinned.desc(), Note.id.desc())
    notes = db.session.execute(query).scalars().all()
    return render_template("index.html", notes=notes)


@app.route("/note/<int:note_id>")
def show_note(note_id):
    note = db.get_or_404(Note, note_id)
    return render_template("note.html", note=note)


@app.route("/add", methods=["GET", "POST"])
def add_note():
    title = ""
    body = ""
    pinned = False
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        pinned = request.form.get("pinned") == "on"
        errors = check_note(title, body)

        if not errors:
            note = Note(title=title, body=body, pinned=pinned)
            db.session.add(note)
            db.session.commit()
            flash("Note saved.", "success")
            return redirect(url_for("show_note", note_id=note.id))

    return render_template("form.html", heading="New note", action=url_for("add_note"),
                           button="Save note", title=title, body=body, pinned=pinned, errors=errors)


@app.route("/note/<int:note_id>/edit", methods=["GET", "POST"])
def edit_note(note_id):
    note = db.get_or_404(Note, note_id)
    title = note.title
    body = note.body
    pinned = note.pinned
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        body = request.form.get("body", "").strip()
        pinned = request.form.get("pinned") == "on"
        errors = check_note(title, body)

        if not errors:
            note.title = title
            note.body = body
            note.pinned = pinned
            db.session.commit()
            flash("Note updated.", "success")
            return redirect(url_for("show_note", note_id=note.id))

    return render_template("form.html", heading="Edit note", action=url_for("edit_note", note_id=note.id),
                           button="Save changes", title=title, body=body, pinned=pinned, errors=errors)


@app.route("/note/<int:note_id>/delete", methods=["POST"])
def delete_note(note_id):
    note = db.get_or_404(Note, note_id)
    title = note.title
    db.session.delete(note)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The note may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Notes{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">Notes</a>
    <a href="{{ url_for('add_note') }}">New note</a>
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
<h1>My notes</h1>

{% if notes %}
<ul>
  {% for note in notes %}
  <li>
    <a href="{{ url_for('show_note', note_id=note.id) }}">{{ note.title }}</a>
    {% if note.pinned %}<span class="pin">pinned</span>{% endif %}
  </li>
  {% endfor %}
</ul>
{% else %}
<p>No notes yet. <a href="{{ url_for('add_note') }}">Write the first one.</a></p>
{% endif %}
{% endblock %}
`,
      'templates/note.html': `{% extends "base.html" %}
{% block title %}{{ note.title }}{% endblock %}
{% block content %}
<h1>{{ note.title }}</h1>
{% if note.pinned %}<p><span class="pin">pinned</span></p>{% endif %}

<p class="text">{{ note.body }}</p>

<p><a class="button" href="{{ url_for('edit_note', note_id=note.id) }}">Edit</a></p>

<form method="post" action="{{ url_for('delete_note', note_id=note.id) }}">
  <button type="submit" class="danger">Delete this note</button>
</form>

<p><a href="{{ url_for('index') }}">Back to all notes</a></p>
{% endblock %}
`,
      'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="body">Note</label>
  <textarea id="body" name="body" rows="6">{{ body }}</textarea>

  <label class="check">
    <input type="checkbox" name="pinned"{% if pinned %} checked{% endif %}>
    Pin this note to the top
  </label>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
      'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to all notes</a></p>
{% endblock %}
`,
      'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1e2a24;
  background: #f6fbf7;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #2e8b57;
}

nav a {
  margin-right: 1rem;
  color: #1f6b41;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #1f6b41;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

label.check {
  font-weight: 400;
}

input[type="text"],
textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}

button,
a.button {
  display: inline-block;
  margin-top: 0.8rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #2e8b57;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  text-decoration: none;
}

button.danger {
  background: #b3261e;
}

.text {
  white-space: pre-wrap;
}

.pin {
  padding: 0.1rem 0.5rem;
  font-size: 0.85rem;
  background: #ffe9a8;
  border-radius: 0.8rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #dff3e6;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e1eefb;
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
      { method: 'GET', path: '/', expect: { status: 200, contains: ['My notes', 'No notes yet'] } },
      { method: 'GET', path: '/add', expect: { status: 200, contains: ['New note', 'method="post"', 'Save note'] } },
      { method: 'POST', path: '/add', data: { title: '', body: 'milk' }, expect: { status: 200, contains: ['Please enter a title.', 'milk</textarea>'] } },
      { method: 'POST', path: '/add', data: { title: 'Shopping', body: 'milk', pinned: 'on' }, expect: { status: 302, location: '/note/1' } },
      { method: 'GET', path: '/note/1', expect: { status: 200, contains: ['Note saved.', 'class="flash success"', 'Shopping', 'milk', 'pinned'] } },
      { method: 'POST', path: '/add', data: { title: 'Ideas', body: 'a robot' }, expect: { status: 302, location: '/note/2' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Shopping', 'Ideas', 'class="pin"'] } },
      { method: 'GET', path: '/note/1/edit', expect: { status: 200, contains: ['Edit note', 'value="Shopping"', 'milk</textarea>', 'checked', 'Save changes'] } },
      { method: 'POST', path: '/note/1/edit', data: { title: '', body: 'milk' }, expect: { status: 200, contains: ['Please enter a title.'] } },
      { method: 'POST', path: '/note/1/edit', data: { title: 'Shopping list', body: 'milk, eggs' }, expect: { status: 302, location: '/note/1' } },
      { method: 'GET', path: '/note/1', expect: { status: 200, contains: ['Note updated.', 'Shopping list', 'milk, eggs'] } },
      { method: 'POST', path: '/note/2/delete', expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['class="flash info"', 'Ideas'] } },
      { method: 'POST', path: '/note/2/delete', expect: { status: 404 } },
      { method: 'GET', path: '/note/2/delete', expect: { status: 405 } },
      { method: 'GET', path: '/note/99', expect: { status: 404, contains: ['Page not found', 'Back to all notes'] } }
    ],
    notes: {
      1: ['Imports Python\'s `os` module.', 'Needed for `os.environ`, the environment variables (lesson 4.7).'],
      3: ['Imports the Flask tools: `flash`, `redirect`, `render_template`, `request`, and `url_for` are all used below.', 'A missing name here gives a `NameError` the first time its line runs.'],
      4: ['Imports the `SQLAlchemy` class.', 'We turn it into the `db` object.'],
      6: ['Creates the app.', 'Everything attaches to it.'],
      7: ['Sets the secret key from the environment, with a placeholder.', 'Flash messages travel in the session, which needs a key (lesson 4.7).'],
      8: ['Points the database at `notes.db` in the instance folder.', 'The setting has to exist before `SQLAlchemy(app)`.'],
      10: ['Creates the `db` object.', 'Models, queries and the session all hang off it.'],
      13: ['Declares the model `Note`, in the table `note`.', 'One object of this class is one row.'],
      14: ['The primary key.', 'The database numbers the notes 1, 2, 3, and the number goes into the URLs.'],
      15: ['The title: up to 80 characters, required.', '`nullable=False` is the last line of defense. The route checks first.'],
      16: ['The text of the note, of any length. It may be empty, but never `NULL`.', '`default=""` fills in an empty string when no value is given.'],
      17: ['The pin switch: true or false, starting at false.', 'The list shows pinned notes first.'],
      20: ['Opens an application context for start-up code.', 'Code outside a request needs one to use the database.'],
      21: ['Creates the `note` table if it is missing.', 'It runs every start and never touches existing data.'],
      24: ['A helper that checks a title and a body and returns a list of problems.', 'Create and update both need exactly the same rules, so the rules live in one place.'],
      25: ['Starts an empty list of error messages.', 'An empty list at the end means "no problems".'],
      26: ['The title is required.', 'An empty string counts as false.'],
      27: ['Adds a friendly message.', 'It says what to do.'],
      28: ['Otherwise, the title must not be too long.', '`elif` runs only when the title is present.'],
      29: ['Adds the message for that rule.', 'It matches the `String(80)` column.'],
      30: ['The body is optional, but not endless.', 'Both rules are checked, so the visitor sees every problem at once.'],
      31: ['Adds the message for the body rule.', 'The limit is our own rule. The database column itself has no limit.'],
      32: ['Returns the list.', 'The caller checks `if not errors`.'],
      35: ['Registers the list page, GET only.', 'This is the **R** (read) of CRUD, for many rows.'],
      36: ['Defines the view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
      37: ['Builds the question: all notes, pinned ones first, and newest first among those.', 'Two sort keys: `pinned.desc()` and then `id.desc()`.'],
      38: ['Runs the question and collects the `Note` objects in a list.', '`.all()` gives a real list, which `{% if notes %}` can test in the template.'],
      39: ['Renders the list page.', 'The template loops over `notes`.'],
      42: ['Registers the detail page.', 'The number in the address arrives as `note_id`.'],
      43: ['Defines the view function.', 'Its name is the endpoint for `url_for("show_note", ...)`.'],
      44: ['Finds the note, or answers a 404.', '`get_or_404` is the first line of every route that has an id.'],
      45: ['Renders one note.', 'This is the **R** of CRUD, for one row.'],
      48: ['Registers `/add` for GET and POST.', 'GET shows the empty form. POST receives it. This is the **C** (create).'],
      49: ['Defines the view function `add_note()`.', 'Its name is the endpoint for `url_for("add_note")`.'],
      50: ['The form starts with an empty title.', 'These variables are what the form displays.'],
      51: ['An empty body.', 'The same idea.'],
      52: ['The pin box starts unchecked.', 'A `False` shows an unticked checkbox.'],
      53: ['An empty list of errors.', 'A first visit (GET) has no errors to show.'],
      55: ['Runs the block only for a POST.', 'A GET skips straight to showing the empty form.'],
      56: ['Reads the title, with `""` as the default, and removes extra spaces.', 'The key matches `name="title"` in `form.html`.'],
      57: ['Reads the text of the note in the same way.', 'The key matches the `name="body"` of the textarea.'],
      58: ['Reads the checkbox: `"on"` when ticked, and nothing when not.', 'Comparing with `"on"` turns it into `True` or `False`. `.get()` makes a missing field `None`, not an error.'],
      59: ['Runs the checks and keeps the list of problems.', 'The rules are the same for create and edit.'],
      61: ['If there are no problems...', 'An empty list is false, so `not errors` means "all good".'],
      62: ['Makes a `Note` object from the typed values.', 'It is not saved yet.'],
      63: ['Puts it in the session.', 'Still nothing in the database.'],
      64: ['Commits: the `INSERT` runs, and the note gets its `id`.', 'Without this line, the note is thrown away at the end of the request.'],
      65: ['Stores a one-time success message.', 'The next page will show it once.'],
      66: ['Redirects to the new note\'s own page, using the id the database has now given it.', 'The browser then makes a GET, so a refresh cannot save the note twice. Write `return`, or the redirect is thrown away.'],
      68: ['If there were errors (or this was a GET), shows the form.', 'Status 200. For an error, nothing was saved and the visitor\'s input is kept.'],
      69: ['The rest of the values for the template.', '`url_for("add_note")` becomes the form\'s `action`, so the same template can serve the edit page too.'],
      72: ['Registers `/note/<id>/edit` for GET and POST.', 'This is the **U** (update). The same two jobs as `/add`.'],
      73: ['Defines the view function `edit_note(note_id)`.', 'The parameter matches the `<int:note_id>` in the route.'],
      74: ['Finds the note, or answers a 404.', 'Without this line, a missing note would crash the route.'],
      75: ['The form starts with the **saved** title...', 'That is what makes the form open pre-filled.'],
      76: ['...the saved body...', 'It goes into the textarea.'],
      77: ['...and the saved pin value.', 'It decides whether the checkbox is ticked.'],
      78: ['An empty list of errors.', 'There is nothing wrong on a first visit.'],
      80: ['Runs the block only for a POST.', 'A GET shows the pre-filled form.'],
      81: ['Replaces the title with what the visitor typed.', 'If the check fails, the form shows this text again, so no changes are lost.'],
      82: ['Replaces the body in the same way.', 'The same idea.'],
      83: ['Replaces the pin value.', 'An unchecked box means `False`.'],
      84: ['Checks the new values with the same helper.', 'One set of rules for create and update.'],
      86: ['If there are no problems...', 'Only now do we change the object.'],
      87: ['Sets the new title on the note.', 'The session notices that the object changed.'],
      88: ['Sets the new body.', 'No `db.session.add()` is needed for an object we loaded.'],
      89: ['Sets the new pin value.', 'Three assignments, one `UPDATE`.'],
      90: ['Commits: the `UPDATE` runs.', 'Without it, the old values stay in the database.'],
      91: ['Stores a one-time success message.', 'Different words, same pattern.'],
      92: ['Redirects to the note\'s page.', 'Post/Redirect/Get again.'],
      94: ['Shows the form, with a different heading, `action`, and button.', 'A GET lands here with the saved values. A POST with problems lands here with what the visitor typed.'],
      95: ['The values and the errors for the template.', 'The same `form.html` as the create page.'],
      98: ['Registers the delete route for **POST only**.', 'This is the **D** (delete). A GET to this address gets `405 METHOD NOT ALLOWED`.'],
      99: ['Defines the view function `delete_note(note_id)`.', 'The page has a form with a button that sends a POST here.'],
      100: ['Finds the note, or answers a 404.', 'A second press of the same button lands in the 404 branch.'],
      101: ['Saves the title in a variable.', 'The message below uses it, and reading it first keeps the order clear: read, then delete.'],
      102: ['Marks the note for removal.', 'The row is still there until the commit.'],
      103: ['Commits: the `DELETE` runs.', 'Without it, the note stays.'],
      104: ['Stores a one-time **info** message that names the deleted note.', 'An f-string with single quotes outside lets the text contain double quotes.'],
      105: ['Redirects to the list.', 'The note\'s own page no longer exists, so the list is the right place to go.'],
      108: ['Registers the 404 handler.', 'It runs for `get_or_404` failures and for addresses that match no route.'],
      109: ['Defines the handler. It receives the error object.', 'The argument is required, even though it is not used.'],
      110: ['Stores the message text.', 'It mentions the most likely reason in this app.'],
      111: ['Renders the error page and returns it with status `404`.', 'The `, 404` keeps the status honest (lesson 4.7).'],
      114: ['Runs only when you start the file with `python app.py`.', 'The usual guard.'],
      115: ['Starts the development server with debug mode on.', 'For your own computer only. The practice area skips this line.']
    }
  },
  walkthrough: `Press **Run app** and use the practice browser. This is the trace for the most important moment, a **good POST to \`/add\`**, followed by the edit and the delete.

**Create (\`POST /add\`):**

1. You type a title, some text, tick **Pin this note**, and press **Save note**. The browser sends \`POST /add\` with \`title=Shopping&body=milk&pinned=on\`.
2. Flask matches \`/add\` and, because \`POST\` is allowed, calls \`add_note()\`.
3. The function reads the three fields. \`pinned\` is \`"on"\`, so the comparison gives \`True\`.
4. \`check_note\` finds no problems, so \`errors\` stays empty.
5. A \`Note\` object is made, added to the session, and committed. SQLite runs \`INSERT INTO note ...\` and gives the note the \`id\` 1.
6. \`flash("Note saved.", "success")\` stores the message in the session. \`redirect(url_for("show_note", note_id=1))\` builds the response: \`302 FOUND\` with \`Location: /note/1\` and no page.
7. The practice log shows \`POST /add  form: {...}  →  302 FOUND\` and then \`(redirect: the browser now visits /note/1)\`. A real browser follows it on its own.
8. The browser sends \`GET /note/1\`. \`show_note(1)\` asks \`db.get_or_404\` for the note, finds it, and renders \`note.html\`. \`base.html\` shows the flash message once and removes it.

**Create with a problem:** if the title is empty, step 4 gives \`["Please enter a title."]\`. The \`if not errors:\` block is skipped, nothing is saved, and the function falls to the last line: the form is rendered again with status \`200\`, the error box, and what you typed.

**Update (\`GET\` then \`POST /note/1/edit\`):**

1. The GET finds the note and fills \`title\`, \`body\`, and \`pinned\` with the **saved** values. The form opens filled in.
2. You change the text and press **Save changes**. The POST arrives at the same address.
3. The three variables are replaced by what you sent, and \`check_note\` approves them.
4. The note object's attributes are set to the new values, and \`commit()\` runs one \`UPDATE note SET ... WHERE note.id = 1\`.
5. A flash message, a redirect to \`/note/1\`, and a GET that shows the changed note.

**Delete (\`POST /note/1/delete\`):** \`get_or_404\` finds the note, its title is saved in a variable, \`db.session.delete(note)\` marks it, \`commit()\` runs \`DELETE FROM note WHERE note.id = 1\`, and a redirect sends you to the list, which shows "Deleted "Shopping"." in blue. Press the delete button on a note that is already gone, and \`get_or_404\` answers \`404\`.

**A GET to the delete address:** Flask finds that \`/note/1/delete\` only allows \`POST\`, so it answers \`405 METHOD NOT ALLOWED\` before your function runs.`,
  output: `Practice browser, in order:

/ : "My notes" and "No notes yet. Write the first one."
POST /add with an empty title and the text "milk": the form again, with a red box "Please enter a title." and "milk" still in the text area
POST /add with title Shopping, text milk, and the pin ticked: the page /note/1 with a green note "Note saved." above "Shopping", "pinned", and "milk"
POST /add with title Ideas and text "a robot": the page /note/2
/ : both notes, Shopping first (it is pinned), then Ideas
/note/1/edit : the form with "Shopping" and "milk" filled in, and the pin ticked
Saving "Shopping list" with "milk, eggs": the page /note/1 with a green note "Note updated."
Delete note 2: the list, with a blue note "Deleted "Ideas"."
/note/99 : "Page not found" with a link back to all notes

Server log (practice area):
GET /  →  200 OK
POST /add  form: {"title":"","body":"milk"}  →  200 OK
POST /add  form: {"title":"Shopping","body":"milk","pinned":"on"}  →  302 FOUND
  (redirect: the browser now visits /note/1)
GET /note/1  →  200 OK
POST /note/1/edit  form: {"title":"Shopping list","body":"milk, eggs"}  →  302 FOUND
  (redirect: the browser now visits /note/1)
GET /note/1  →  200 OK
POST /note/2/delete  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /note/99  →  404 NOT FOUND`,
  mistakes: [
    {
      title: 'Deleting with a link (a GET) instead of a form (no error, but dangerous)',
      md: 'The delete route has no `methods=[...]`, so it accepts GET, and the page offers a plain link. It works: you click, and the note is gone. That is the problem: **anything that loads that address deletes the note**, such as a browser that prefetches links, a search engine that follows every link, or a link-preview tool. The log line below shows what happens when such a robot sends a GET.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from markupsafe import escape

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///links.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/")
def index():
    notes = db.session.execute(db.select(Note)).scalars().all()
    page = ""
    for note in notes:
        page += f'<a href="/delete/{note.id}">Delete {escape(note.title)}</a><br>'
    return page or "No notes"


@app.route("/delete/<int:note_id>")
def delete_note(note_id):
    note = db.get_or_404(Note, note_id)
    db.session.delete(note)
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Delete Shopping list' } },
          { method: 'GET', path: '/delete/1', expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'No notes' } }
        ]
      },
      error: `(no error: the log shows  GET /delete/1  →  302 FOUND  and the note is gone. Nobody pressed a button: a robot only loaded the address)`,
      fix: 'Make the route POST-only, and change the link into a form with a button: `methods=["POST"]` on the route, and `<form method="post" action="/delete/1"><button>Delete</button></form>` on the page. A GET to the address now gives `405 METHOD NOT ALLOWED`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from markupsafe import escape

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///links.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/")
def index():
    notes = db.session.execute(db.select(Note)).scalars().all()
    page = ""
    for note in notes:
        page += f'<form method="post" action="/delete/{note.id}"><button>Delete {escape(note.title)}</button></form>'
    return page or "No notes"


@app.route("/delete/<int:note_id>", methods=["POST"])
def delete_note(note_id):
    note = db.get_or_404(Note, note_id)
    db.session.delete(note)
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: ['method="post"', 'Delete Shopping list'] } },
          { method: 'GET', path: '/delete/1', expect: { status: 405 } },
          { method: 'POST', path: '/delete/1', expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'No notes' } }
        ]
      }
    },
    {
      title: 'Changing an attribute and forgetting the commit (the update never happens)',
      md: 'The route changes `note.title`, and then redirects. Everything looks right. But the new title was never committed, so at the end of the request it is thrown away, and the next page shows the old title.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy
from markupsafe import escape

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///rename.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/note/<int:note_id>")
def show_note(note_id):
    note = db.get_or_404(Note, note_id)
    return escape(note.title)


@app.route("/note/<int:note_id>/rename", methods=["POST"])
def rename_note(note_id):
    note = db.get_or_404(Note, note_id)
    note.title = request.form.get("title", note.title)
    return redirect(url_for("show_note", note_id=note.id))`,
        requests: [
          { method: 'POST', path: '/note/1/rename', data: { title: 'New name' }, expect: { status: 302, location: '/note/1' } },
          { method: 'GET', path: '/note/1', expect: { status: 200, contains: 'Shopping list' } }
        ]
      },
      error: `(no error: the log shows  POST /note/1/rename  →  302 FOUND  and  GET /note/1  →  200 OK, but the page still shows "Shopping list")`,
      fix: 'Add `db.session.commit()` after the change. Every create, update, and delete ends with a commit **before** the redirect. For an update you do not need `add`, but you always need `commit`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy
from markupsafe import escape

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///rename.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/note/<int:note_id>")
def show_note(note_id):
    note = db.get_or_404(Note, note_id)
    return escape(note.title)


@app.route("/note/<int:note_id>/rename", methods=["POST"])
def rename_note(note_id):
    note = db.get_or_404(Note, note_id)
    note.title = request.form.get("title", note.title)
    db.session.commit()
    return redirect(url_for("show_note", note_id=note.id))`,
        requests: [
          { method: 'POST', path: '/note/1/rename', data: { title: 'New name' }, expect: { status: 302, location: '/note/1' } },
          { method: 'GET', path: '/note/1', expect: { status: 200, contains: 'New name' } }
        ]
      }
    },
    {
      title: 'Using db.session.get() and deleting None (UnmappedInstanceError)',
      md: '`db.session.get(Note, note_id)` returns `None` when there is no such row. Passing `None` to `db.session.delete()` is not a row, and SQLAlchemy says so. The first press of the button works. A second press (a double click, or a second browser tab) finds no note, and the route crashes with a `500` error.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///trash.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/")
def index():
    return "Home"


@app.route("/note/<int:note_id>/delete", methods=["POST"])
def delete_note(note_id):
    note = db.session.get(Note, note_id)
    db.session.delete(note)
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'POST', path: '/note/1/delete', expect: { status: 302, location: '/' } },
          { method: 'POST', path: '/note/1/delete' }
        ]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 26, in delete_note
    db.session.delete(note)
  ...
sqlalchemy.orm.exc.UnmappedInstanceError: Class 'builtins.NoneType' is not mapped`,
      fix: 'Load the note with `db.get_or_404(Note, note_id)`. A missing note then ends the route with a clean `404` (and your 404 page), and the lines below it only run when the note exists. Read the error from the bottom: `NoneType` means "the thing you passed is `None`", which points to the lookup before it.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///trash.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/")
def index():
    return "Home"


@app.route("/note/<int:note_id>/delete", methods=["POST"])
def delete_note(note_id):
    note = db.get_or_404(Note, note_id)
    db.session.delete(note)
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'POST', path: '/note/1/delete', expect: { status: 302, location: '/' } },
          { method: 'POST', path: '/note/1/delete', expect: { status: 404 } }
        ]
      }
    },
    {
      title: 'A missing note shows a blank page with status 200 (None in a template)',
      md: 'The detail route uses `db.session.get()` and passes the result to the template without checking it. When the note does not exist, `note` is `None`. A Jinja2 template does not crash when it reads an attribute of `None`: it prints nothing. So the visitor sees an **empty page that claims to be fine**, and nothing in the log looks wrong.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template_string
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blank.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/note/<int:note_id>")
def show_note(note_id):
    note = db.session.get(Note, note_id)
    return render_template_string("<h1>{{ note.title }}</h1>", note=note)`,
        requests: [
          { method: 'GET', path: '/note/1', expect: { status: 200, contains: '<h1>Shopping list</h1>' } },
          { method: 'GET', path: '/note/99', expect: { status: 200, contains: '<h1></h1>' } }
        ]
      },
      error: `(no error: the log shows  GET /note/99  →  200 OK, and the page is an empty heading, with no title and no message)`,
      fix: 'Use `db.get_or_404(Note, note_id)`. A missing note then gives a real `404 NOT FOUND`, which tells the visitor, the browser, and search engines the truth. Whenever a page is blank and the log says `200`, ask whether a lookup returned `None`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template_string
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blank.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/note/<int:note_id>")
def show_note(note_id):
    note = db.get_or_404(Note, note_id)
    return render_template_string("<h1>{{ note.title }}</h1>", note=note)`,
        requests: [
          { method: 'GET', path: '/note/1', expect: { status: 200, contains: '<h1>Shopping list</h1>' } },
          { method: 'GET', path: '/note/99', expect: { status: 404 } }
        ]
      }
    },
    {
      title: 'An edit form without method="post" (nothing is saved)',
      md: 'A `<form>` with no `method` uses **GET**. Pressing save sends the typed values in the address (`?title=New+name`) to the edit route, which only handles a POST when it wants to save. A GET only shows the form again. There is no error and no message: the page seems to reload, and the title is unchanged.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, render_template_string, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///editform.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/note/<int:note_id>/edit", methods=["GET", "POST"])
def edit_note(note_id):
    note = db.get_or_404(Note, note_id)
    if request.method == "POST":
        note.title = request.form.get("title", "").strip() or note.title
        db.session.commit()
        return redirect(url_for("edit_note", note_id=note.id))
    return render_template_string(
        '<form action="/note/{{ note.id }}/edit">'
        '<input name="title" value="{{ note.title }}"><button>Save</button></form>',
        note=note)`,
        requests: [
          { method: 'GET', path: '/note/1/edit?title=New+name', expect: { status: 200, contains: 'value="Shopping list"' } }
        ]
      },
      error: `(no error: the log shows  GET /note/1/edit?title=New+name  →  200 OK  instead of  POST /note/1/edit  →  302 FOUND, and the form still shows "Shopping list")`,
      fix: 'Add `method="post"` to the form tag. A quick test: after pressing save, the log should show a `POST` line followed by a `302`. A `GET` with a question mark and your typed text in the address means the form is still using GET.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, render_template_string, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///editform.db"
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Note(title="Shopping list"))
    db.session.commit()


@app.route("/note/<int:note_id>/edit", methods=["GET", "POST"])
def edit_note(note_id):
    note = db.get_or_404(Note, note_id)
    if request.method == "POST":
        note.title = request.form.get("title", "").strip() or note.title
        db.session.commit()
        return redirect(url_for("edit_note", note_id=note.id))
    return render_template_string(
        '<form method="post" action="/note/{{ note.id }}/edit">'
        '<input name="title" value="{{ note.title }}"><button>Save</button></form>',
        note=note)`,
        requests: [
          { method: 'POST', path: '/note/1/edit', data: { title: 'New name' }, expect: { status: 302, location: '/note/1/edit' } },
          { method: 'GET', path: '/note/1/edit', expect: { status: 200, contains: 'value="New name"' } }
        ]
      }
    }
  ],
  project: {
    title: 'A bookmarks manager with folders',
    md: `Build a **bookmarks manager**: save links, sort them into folders, correct them, and delete them. It uses everything in this lesson, **and** the one-to-many relationship from lesson 5.4: every bookmark belongs to one folder, chosen from a drop-down list.

**Plan.**
1. Two models: \`Folder\` (name, unique) and \`Bookmark\` (title, address, and a foreign key to its folder). Three folders (Reading, Tools, Fun) are added on the first start.
2. \`GET /\` lists the folders, and under each folder its bookmarks, using the relationship \`folder.bookmarks\`.
3. \`/add\` (GET and POST) creates a bookmark. \`check_bookmark()\` validates the title, requires an address that starts with \`http://\` or \`https://\`, and checks that the chosen folder exists. On success it flashes and redirects to the list.
4. \`/bookmark/<id>/edit\` (GET and POST) shows the same form, filled in, and updates the bookmark. The drop-down shows the current folder as selected.
5. \`POST /bookmark/<id>/delete\` deletes a bookmark. Deleting needs a POST form, and the page shows one button per bookmark.

Why does the address have to start with \`http://\` or \`https://\`? A stored address ends up in an \`<a href="...">\`. An address such as \`javascript:...\` would run code when someone clicks it, so the app accepts only the two normal beginnings. (Security basics, lesson 7.4, explains more.)

\`\`\`text
bookmarks/
├── app.py
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── form.html
│   └── error.html
├── static/
│   └── style.css
└── instance/
    └── bookmarks.db        <- created automatically
\`\`\`

**Try this.** Press **Run app**. Add a bookmark with nothing filled in (three errors). Add \`Python docs\` with \`https://docs.python.org\` in **Reading**. Edit it and move it to **Tools**. Delete it. Then type \`/bookmark/99/edit\` in the address bar.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///bookmarks.db"

db = SQLAlchemy(app)


class Folder(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(40), nullable=False, unique=True)
    bookmarks = db.relationship("Bookmark", back_populates="folder")


class Bookmark(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    url = db.Column(db.String(300), nullable=False)
    folder_id = db.Column(db.Integer, db.ForeignKey("folder.id"), nullable=False)
    folder = db.relationship("Folder", back_populates="bookmarks")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Folder)).first() is None:
        db.session.add_all([Folder(name="Reading"), Folder(name="Tools"), Folder(name="Fun")])
        db.session.commit()


def all_folders():
    query = db.select(Folder).order_by(Folder.name)
    return db.session.execute(query).scalars().all()


def check_bookmark(title, url, folder_text):
    errors = []
    if not title:
        errors.append("Please enter a title.")
    elif len(title) > 100:
        errors.append("The title can have at most 100 characters.")
    if not url.startswith(("http://", "https://")):
        errors.append("The address must start with http:// or https://")
    elif len(url) > 300:
        errors.append("The address can have at most 300 characters.")

    folder = None
    for candidate in all_folders():
        if str(candidate.id) == folder_text:
            folder = candidate
    if folder is None:
        errors.append("Please choose a folder.")
    return errors, folder


@app.route("/")
def index():
    return render_template("index.html", folders=all_folders())


@app.route("/add", methods=["GET", "POST"])
def add_bookmark():
    title = ""
    url = ""
    folder_text = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        url = request.form.get("url", "").strip()
        folder_text = request.form.get("folder_id", "")
        errors, folder = check_bookmark(title, url, folder_text)

        if not errors:
            db.session.add(Bookmark(title=title, url=url, folder=folder))
            db.session.commit()
            flash("Bookmark saved.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="New bookmark", action=url_for("add_bookmark"),
                           button="Save bookmark", folders=all_folders(), title=title, url=url,
                           folder_text=folder_text, errors=errors)


@app.route("/bookmark/<int:bookmark_id>/edit", methods=["GET", "POST"])
def edit_bookmark(bookmark_id):
    bookmark = db.get_or_404(Bookmark, bookmark_id)
    title = bookmark.title
    url = bookmark.url
    folder_text = str(bookmark.folder_id)
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        url = request.form.get("url", "").strip()
        folder_text = request.form.get("folder_id", "")
        errors, folder = check_bookmark(title, url, folder_text)

        if not errors:
            bookmark.title = title
            bookmark.url = url
            bookmark.folder = folder
            db.session.commit()
            flash("Bookmark updated.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="Edit bookmark",
                           action=url_for("edit_bookmark", bookmark_id=bookmark.id),
                           button="Save changes", folders=all_folders(), title=title, url=url,
                           folder_text=folder_text, errors=errors)


@app.route("/bookmark/<int:bookmark_id>/delete", methods=["POST"])
def delete_bookmark(bookmark_id):
    bookmark = db.get_or_404(Bookmark, bookmark_id)
    title = bookmark.title
    db.session.delete(bookmark)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The bookmark may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Bookmarks{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">Bookmarks</a>
    <a href="{{ url_for('add_bookmark') }}">Add a bookmark</a>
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
<h1>My bookmarks</h1>

{% for folder in folders %}
<h2>{{ folder.name }}</h2>
<ul>
  {% for bookmark in folder.bookmarks %}
  <li>
    <a href="{{ bookmark.url }}">{{ bookmark.title }}</a>
    <a class="small" href="{{ url_for('edit_bookmark', bookmark_id=bookmark.id) }}">edit</a>
    <form class="inline" method="post" action="{{ url_for('delete_bookmark', bookmark_id=bookmark.id) }}">
      <button type="submit" class="small danger">delete</button>
    </form>
  </li>
  {% else %}
  <li>Nothing here yet.</li>
  {% endfor %}
</ul>
{% endfor %}
{% endblock %}
`,
        'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="url">Address</label>
  <input type="text" id="url" name="url" value="{{ url }}" placeholder="https://...">

  <label for="folder_id">Folder</label>
  <select id="folder_id" name="folder_id">
    <option value="">Choose a folder</option>
    {% for folder in folders %}
    <option value="{{ folder.id }}"{% if folder.id|string == folder_text %} selected{% endif %}>{{ folder.name }}</option>
    {% endfor %}
  </select>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
        'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to the bookmarks</a></p>
{% endblock %}
`,
        'static/style.css': `body {
  font-family: Georgia, serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #2a2233;
  background: #faf7ff;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #7c4dbd;
}

nav a {
  margin-right: 1rem;
  color: #5b2f9a;
  font-weight: 700;
  text-decoration: none;
}

h1,
h2 {
  color: #5b2f9a;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"],
select {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #7c4dbd;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.small {
  margin-top: 0;
  padding: 0.1rem 0.5rem;
  font-size: 0.85rem;
}

button.danger {
  background: #b3261e;
}

form.inline {
  display: inline;
}

.small {
  font-size: 0.85rem;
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
        { method: 'GET', path: '/', expect: { status: 200, contains: ['My bookmarks', 'Fun', 'Reading', 'Tools', 'Nothing here yet.'] } },
        { method: 'GET', path: '/add', expect: { status: 200, contains: ['New bookmark', 'Choose a folder', 'Reading'] } },
        { method: 'POST', path: '/add', data: { title: '', url: 'ftp://example.com', folder_id: '' }, expect: { status: 200, contains: ['Please enter a title.', 'must start with http', 'Please choose a folder.'] } },
        { method: 'POST', path: '/add', data: { title: 'Python docs', url: 'https://docs.python.org', folder_id: '1' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Bookmark saved.', 'class="flash success"', 'Python docs', 'https://docs.python.org'] } },
        { method: 'GET', path: '/bookmark/1/edit', expect: { status: 200, contains: ['Edit bookmark', 'value="Python docs"', 'value="1" selected', 'Save changes'] } },
        { method: 'POST', path: '/bookmark/1/edit', data: { title: 'Python documentation', url: 'https://docs.python.org/3/', folder_id: '2' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Bookmark updated.', 'Python documentation', 'https://docs.python.org/3/'] } },
        { method: 'POST', path: '/bookmark/1/delete', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['class="flash info"', 'Nothing here yet.'] } },
        { method: 'POST', path: '/bookmark/1/delete', expect: { status: 404 } },
        { method: 'GET', path: '/bookmark/1/delete', expect: { status: 405 } },
        { method: 'GET', path: '/bookmark/99/edit', expect: { status: 404, contains: ['Page not found', 'Back to the bookmarks'] } }
      ],
      notes: {
        1: ['Imports `os` for the environment variable.', 'Same pattern as the notes app.'],
        3: ['Imports the Flask tools this app uses.', 'One import line, one place to look when you see a `NameError`.'],
        4: ['Imports the `SQLAlchemy` class.', 'It becomes the `db` object.'],
        6: ['Creates the app.', 'Everything attaches to it.'],
        7: ['Sets the secret key from the environment, with a placeholder.', 'Flash messages need it.'],
        8: ['Points the database at `bookmarks.db` in the instance folder.', 'A separate file name from the notes app.'],
        10: ['Creates the `db` object.', 'Models, queries and the session hang off it.'],
        13: ['The model `Folder`, in the table `folder`.', 'One folder has many bookmarks.'],
        14: ['The primary key.', 'The drop-down sends this number.'],
        15: ['The folder name: required and unique.', 'Two folders with the same name would break `UNIQUE`.'],
        16: ['The relationship: `folder.bookmarks` is the list of its bookmarks.', 'The index page loops over it.'],
        19: ['The model `Bookmark`, in the table `bookmark`.', 'The "many" side of the relationship.'],
        20: ['The primary key.', 'It goes into the edit and delete URLs.'],
        21: ['The title: up to 100 characters, required.', 'The text of the link on the page.'],
        22: ['The address: up to 300 characters, required.', 'The route also checks that it starts with `http://` or `https://`.'],
        23: ['The foreign key: the `id` of a folder.', 'A real column. Every bookmark must have a folder.'],
        24: ['`bookmark.folder` is the folder object.', 'Matches `bookmarks` on `Folder`.'],
        27: ['Opens an application context for start-up code.', 'Needed outside a request.'],
        28: ['Creates the tables if they are missing.', 'Existing data is left alone.'],
        29: ['If there are no folders yet...', '`.first()` gives a row, or `None` for an empty table.'],
        30: ['...adds three folders in one go.', 'The first start only. Later starts skip it.'],
        31: ['Commits the folders.', 'Without it, the folders would be thrown away.'],
        34: ['A helper that returns all folders, sorted by name.', 'The list page and both forms need the same list.'],
        35: ['Builds the question.', 'Sorted A to Z, for the drop-down and the page.'],
        36: ['Runs it and returns a list of `Folder` objects.', '`scalars().all()` as in lesson 5.4.'],
        39: ['The checking helper. It returns two things: the list of problems and the chosen folder.', 'A function can return several values separated by commas (lesson 2.8).'],
        40: ['Starts an empty list of problems.', 'An empty list means all good.'],
        41: ['The title is required.', 'An empty string is false.'],
        42: ['Adds a friendly message.', 'It says what to do.'],
        43: ['The title must not be too long.', 'It matches the `String(100)` column.'],
        44: ['Adds the message for that rule.', 'The database would silently allow longer text in SQLite, so the app has to check.'],
        45: ['The address must start with one of two beginnings. `startswith` accepts a pair of choices.', 'Anything else, such as `javascript:...` or `ftp://...`, is refused.'],
        46: ['Adds the message for that rule.', 'It tells the visitor what a good address looks like.'],
        47: ['Otherwise, the address must not be too long.', '`elif`, so a bad start is reported first.'],
        48: ['Adds the message for that rule.', 'It matches the `String(300)` column.'],
        50: ['Starts with no folder chosen.', '`None` means "not found yet".'],
        51: ['Loops over the folders that really exist.', 'The visitor can send any text in `folder_id`, so we compare it with the real folders instead of trusting it.'],
        52: ['Compares each folder\'s id (turned into text) with what was sent.', 'Form data is always text.'],
        53: ['Remembers the folder that matches.', 'The loop could stop here, but it is short.'],
        54: ['If no folder matched...', 'The box was left on "Choose a folder", or the value was made up.'],
        55: ['...adds a problem.', 'No folder, no save.'],
        56: ['Returns both results.', 'The caller unpacks them: `errors, folder = ...`.'],
        59: ['Registers the list page.', 'GET only. This is the **R** of CRUD.'],
        60: ['Defines the view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
        61: ['Renders the page with the folders.', 'The template reaches each folder\'s bookmarks through `folder.bookmarks`.'],
        64: ['Registers `/add` for GET and POST.', 'The **C** of CRUD.'],
        65: ['Defines the view function `add_bookmark()`.', 'Its name is the endpoint for `url_for("add_bookmark")`.'],
        66: ['The form starts with an empty title...', 'These variables are what the form displays.'],
        67: ['...an empty address...', 'The same idea.'],
        68: ['...and no folder chosen.', 'Kept as text, because that is how the form sends it.'],
        69: ['An empty list of errors.', 'A first visit has none.'],
        71: ['Runs the block only for a POST.', 'A GET only shows the empty form.'],
        72: ['Reads the title.', 'The key matches `name="title"` in `form.html`.'],
        73: ['Reads the address.', 'The key matches `name="url"`.'],
        74: ['Reads the folder choice, as text.', 'The key matches `name="folder_id"` on the `<select>`.'],
        75: ['Checks all three and unpacks the two results.', '`errors` is a list, and `folder` is a `Folder` object or `None`.'],
        77: ['If there are no problems...', '`not errors` means "all good".'],
        78: ['Makes the bookmark and adds it to the session in one line.', '`folder=folder` links the objects, and SQLAlchemy fills `folder_id`.'],
        79: ['Commits.', 'The `INSERT` runs here.'],
        80: ['Stores a one-time success message.', 'The list page will show it.'],
        81: ['Redirects to the list.', 'Post/Redirect/Get: the page after a good POST is a GET.'],
        83: ['Shows the form (a GET, or a POST with problems).', 'Status 200. For problems, nothing was saved and the typed values come back.'],
        84: ['More values for the template.', 'The same `form.html` serves create and edit.'],
        85: ['The last values.', 'Passing `folders` fills the drop-down.'],
        88: ['Registers the edit route for GET and POST.', 'The **U** of CRUD.'],
        89: ['Defines the view function `edit_bookmark(bookmark_id)`.', 'The parameter matches the `<int:bookmark_id>`.'],
        90: ['Finds the bookmark, or answers a 404.', 'The first line of every route with an id.'],
        91: ['The form starts with the saved title...', 'That is what pre-fills the form.'],
        92: ['...the saved address...', 'Same idea.'],
        93: ['...and the saved folder id, as text.', 'The template compares it with each option to mark one as `selected`.'],
        94: ['An empty list of errors.', 'None on a first visit.'],
        96: ['Runs the block only for a POST.', 'A GET shows the pre-filled form.'],
        97: ['Replaces the title with what was typed.', 'The form shows this text again if there are problems.'],
        98: ['Replaces the address.', 'The same idea.'],
        99: ['Replaces the folder choice.', 'Still text.'],
        100: ['Checks the new values.', 'The same helper as the create route.'],
        102: ['If there are no problems...', 'Only now do we change the object.'],
        103: ['Sets the new title.', 'The session notices the change.'],
        104: ['Sets the new address.', 'No `add` is needed for a loaded object.'],
        105: ['Sets the new folder: an object, not a number.', 'This changes `folder_id` for you.'],
        106: ['Commits: one `UPDATE` runs.', 'Without it, nothing changes.'],
        107: ['Stores a success message.', 'Same pattern.'],
        108: ['Redirects to the list.', 'Post/Redirect/Get.'],
        110: ['Shows the form with the edit heading.', 'Status 200, with the saved values or the typed ones.'],
        111: ['The `action` is the edit address of this bookmark.', '`url_for` fills in the id.'],
        112: ['The button text, the folder list, and the values.', 'Same names as in the create route.'],
        113: ['The folder choice and the errors.', 'The last values for the template.'],
        116: ['Registers the delete route for **POST only**.', 'The **D** of CRUD. A GET gets `405`.'],
        117: ['Defines the view function `delete_bookmark(bookmark_id)`.', 'The page has one small form per bookmark.'],
        118: ['Finds the bookmark, or answers a 404.', 'A second press of the button ends here.'],
        119: ['Saves the title for the message.', 'Read first, then delete.'],
        120: ['Marks the bookmark for removal.', 'It stays until the commit.'],
        121: ['Commits: the `DELETE` runs.', 'One row, chosen by its id.'],
        122: ['Stores an **info** message with the title.', 'Single quotes outside, so the text can contain double quotes.'],
        123: ['Redirects to the list.', 'The deleted bookmark is no longer there.'],
        126: ['Registers the 404 handler.', 'It runs for `get_or_404` failures and unknown addresses.'],
        127: ['Defines the handler.', 'It receives the error object, even if unused.'],
        128: ['Stores the message text.', 'It names the likely cause.'],
        129: ['Returns the error page with status 404.', 'The `, 404` keeps the status honest.'],
        132: ['Runs only for `python app.py`.', 'The usual guard.'],
        133: ['Starts the development server with debug mode on.', 'For your own computer only.']
      }
    },
    output: `Practice browser:
/ : "My bookmarks" with three headings (Fun, Reading, Tools), each saying "Nothing here yet."
Add with everything empty: a red box with "Please enter a title.", "The address must start with http:// or https://", and "Please choose a folder."
Add "Python docs", https://docs.python.org, folder Reading: the list, with a green note "Bookmark saved." and the link under Reading
Edit it: the form is filled in, with Reading selected. Move it to Tools: a green note "Bookmark updated." and the link under Tools
Delete it: a blue note "Deleted "Python documentation"." and "Nothing here yet." again
/bookmark/99/edit : "Page not found" with a link back to the bookmarks

Server log:
GET /  →  200 OK
POST /add  form: {"title":"Python docs","url":"https://docs.python.org","folder_id":"1"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /bookmark/1/edit  form: {"title":"Python documentation","url":"https://docs.python.org/3/","folder_id":"2"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /bookmark/1/delete  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /bookmark/99/edit  →  404 NOT FOUND`
  },
  exercise: {
    md: `A library app already lists and adds books, but **editing and deleting are missing**. The templates are finished: each book has an **edit** link and a **delete** button. Complete **\`app.py\`** by following the three \`TODO\` comments.

1. **TODO 1.** In \`edit_book()\`, when the form is sent, read \`title\` and \`author\` (with \`.get(..., "")\` and \`.strip()\`). If either one is empty, flash \`"Please enter a title and an author."\` in the category \`"error"\` and redirect back to **this same edit page**.
2. **TODO 2.** Otherwise, set \`book.title\` and \`book.author\`, commit, flash \`"Book updated."\` in the category \`"success"\`, and redirect to the list. Remove the \`pass\` line.
3. **TODO 3.** In \`delete_book()\`, load the book with \`db.get_or_404\`, delete it, commit, flash \`"Book deleted."\` in the category \`"info"\`, and redirect to the list.

Press **Run app**. Edit a book (the page shows \`SUCCESS: Book updated.\`), try to save it with an empty title (\`ERROR: Please enter a title and an author.\`, and you stay on the edit page), delete a book (\`INFO: Book deleted.\`), and check that \`/book/99/edit\` gives a 404.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "dev-only-change-me"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///library.db"
db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    author = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien"),
        ])
        db.session.commit()


@app.route("/")
def index():
    query = db.select(Book).order_by(Book.title)
    books = db.session.execute(query).scalars().all()
    return render_template("index.html", books=books)


@app.route("/add", methods=["POST"])
def add_book():
    title = request.form.get("title", "").strip()
    author = request.form.get("author", "").strip()
    if not title or not author:
        flash("Please enter a title and an author.", "error")
        return redirect(url_for("index"))
    db.session.add(Book(title=title, author=author))
    db.session.commit()
    flash("Book added.", "success")
    return redirect(url_for("index"))


@app.route("/book/<int:book_id>/edit", methods=["GET", "POST"])
def edit_book(book_id):
    book = db.get_or_404(Book, book_id)
    if request.method == "POST":
        # TODO 1: read title and author. If one is empty, flash an error and redirect to this edit page
        # TODO 2: otherwise change the book, commit, flash "Book updated." and redirect to the list
        pass
    return render_template("edit.html", book=book)


@app.route("/book/<int:book_id>/delete", methods=["POST"])
def delete_book(book_id):
    # TODO 3: load the book (or 404), delete it, commit, flash "Book deleted." and redirect to the list
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Library{% endblock %}</title>
</head>
<body>
  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}">{{ category|upper }}: {{ text }}</p>
  {% endfor %}

  {% block content %}{% endblock %}
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Library</h1>

<ul>
  {% for book in books %}
  <li>
    {{ book.title }} by {{ book.author }}
    <a href="{{ url_for('edit_book', book_id=book.id) }}">edit</a>
    <form method="post" action="{{ url_for('delete_book', book_id=book.id) }}" style="display: inline">
      <button type="submit">delete</button>
    </form>
  </li>
  {% else %}
  <li>No books.</li>
  {% endfor %}
</ul>

<h2>Add a book</h2>
<form method="post" action="{{ url_for('add_book') }}">
  <label for="title">Title</label> <input type="text" id="title" name="title">
  <label for="author">Author</label> <input type="text" id="author" name="author">
  <button type="submit">Add</button>
</form>
{% endblock %}
`,
        'templates/edit.html': `{% extends "base.html" %}
{% block title %}Edit {{ book.title }}{% endblock %}
{% block content %}
<h1>Edit book</h1>

<form method="post" action="{{ url_for('edit_book', book_id=book.id) }}">
  <label for="title">Title</label> <input type="text" id="title" name="title" value="{{ book.title }}">
  <label for="author">Author</label> <input type="text" id="author" name="author" value="{{ book.author }}">
  <button type="submit">Save changes</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Library' } }
      ]
    },
    hints: [
      'TODO 1: inside `if request.method == "POST":`, write `title = request.form.get("title", "").strip()` and the same for `author`. Then `if not title or not author:`, and inside it `flash("Please enter a title and an author.", "error")` and `return redirect(url_for("edit_book", book_id=book.id))`.',
      'TODO 2: after the `if`, write `book.title = title`, `book.author = author`, `db.session.commit()`, `flash("Book updated.", "success")`, and `return redirect(url_for("index"))`. A loaded object needs no `db.session.add`. Delete the `pass` line.',
      'TODO 3: the same four steps as in the lesson: `book = db.get_or_404(Book, book_id)`, `db.session.delete(book)`, `db.session.commit()`, `flash("Book deleted.", "info")`. The `return redirect(url_for("index"))` line is already there.',
      'If saving does nothing, check for `db.session.commit()`: without it, the change is thrown away at the end of the request, and the page shows the old title.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "dev-only-change-me"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///library.db"
db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    author = db.Column(db.String(80), nullable=False)


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien"),
        ])
        db.session.commit()


@app.route("/")
def index():
    query = db.select(Book).order_by(Book.title)
    books = db.session.execute(query).scalars().all()
    return render_template("index.html", books=books)


@app.route("/add", methods=["POST"])
def add_book():
    title = request.form.get("title", "").strip()
    author = request.form.get("author", "").strip()
    if not title or not author:
        flash("Please enter a title and an author.", "error")
        return redirect(url_for("index"))
    db.session.add(Book(title=title, author=author))
    db.session.commit()
    flash("Book added.", "success")
    return redirect(url_for("index"))


@app.route("/book/<int:book_id>/edit", methods=["GET", "POST"])
def edit_book(book_id):
    book = db.get_or_404(Book, book_id)
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        author = request.form.get("author", "").strip()
        if not title or not author:
            flash("Please enter a title and an author.", "error")
            return redirect(url_for("edit_book", book_id=book.id))
        book.title = title
        book.author = author
        db.session.commit()
        flash("Book updated.", "success")
        return redirect(url_for("index"))
    return render_template("edit.html", book=book)


@app.route("/book/<int:book_id>/delete", methods=["POST"])
def delete_book(book_id):
    book = db.get_or_404(Book, book_id)
    db.session.delete(book)
    db.session.commit()
    flash("Book deleted.", "info")
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Library{% endblock %}</title>
</head>
<body>
  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}">{{ category|upper }}: {{ text }}</p>
  {% endfor %}

  {% block content %}{% endblock %}
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Library</h1>

<ul>
  {% for book in books %}
  <li>
    {{ book.title }} by {{ book.author }}
    <a href="{{ url_for('edit_book', book_id=book.id) }}">edit</a>
    <form method="post" action="{{ url_for('delete_book', book_id=book.id) }}" style="display: inline">
      <button type="submit">delete</button>
    </form>
  </li>
  {% else %}
  <li>No books.</li>
  {% endfor %}
</ul>

<h2>Add a book</h2>
<form method="post" action="{{ url_for('add_book') }}">
  <label for="title">Title</label> <input type="text" id="title" name="title">
  <label for="author">Author</label> <input type="text" id="author" name="author">
  <button type="submit">Add</button>
</form>
{% endblock %}
`,
        'templates/edit.html': `{% extends "base.html" %}
{% block title %}Edit {{ book.title }}{% endblock %}
{% block content %}
<h1>Edit book</h1>

<form method="post" action="{{ url_for('edit_book', book_id=book.id) }}">
  <label for="title">Title</label> <input type="text" id="title" name="title" value="{{ book.title }}">
  <label for="author">Author</label> <input type="text" id="author" name="author" value="{{ book.author }}">
  <button type="submit">Save changes</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Library', 'Frankenstein', 'The Hobbit'] } },
        { method: 'GET', path: '/book/1/edit', expect: { status: 200, contains: ['value="Frankenstein"', 'value="Mary Shelley"'] } },
        { method: 'POST', path: '/book/1/edit', data: { title: 'Frankenstein; or, The Modern Prometheus', author: 'Mary Shelley' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['SUCCESS: Book updated.', 'The Modern Prometheus'] } },
        { method: 'POST', path: '/book/1/edit', data: { title: '', author: 'Mary Shelley' }, expect: { status: 302, location: '/book/1/edit' } },
        { method: 'GET', path: '/book/1/edit', expect: { status: 200, contains: ['ERROR: Please enter a title and an author.', 'The Modern Prometheus'] } },
        { method: 'POST', path: '/book/2/delete', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: 'INFO: Book deleted.' } },
        { method: 'POST', path: '/book/2/delete', expect: { status: 404 } },
        { method: 'GET', path: '/book/2/delete', expect: { status: 405 } },
        { method: 'GET', path: '/book/99/edit', expect: { status: 404 } }
      ]
    },
    solutionMd: 'The two routes follow the six steps from the lesson. **Edit:** find the book (`get_or_404`, already at the top), read and check the input, and on a problem flash an error and redirect back to the edit page. On success, set the attributes on the object you loaded, **commit** (without it, nothing is saved), flash, and redirect, so the page the visitor ends on is a GET. **Delete:** find the book, `db.session.delete(book)`, **commit**, flash, redirect. The route accepts only POST, so the delete address typed into the address bar gives `405`, and a second press of the button gives a `404` because the book is already gone.',
    output: `Practice browser:
/book/1/edit : the form with "Frankenstein" and "Mary Shelley" filled in
Saving a new title: the list, with the line "SUCCESS: Book updated." and the new title
Saving an empty title: the edit page again, with the line "ERROR: Please enter a title and an author."
Delete a book: the list with the line "INFO: Book deleted."
/book/99/edit : a 404

Server log:
POST /book/1/edit  form: {"title":"Frankenstein; or, The Modern Prometheus","author":"Mary Shelley"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /book/1/edit  form: {"title":"","author":"Mary Shelley"}  →  302 FOUND
  (redirect: the browser now visits /book/1/edit)
GET /book/1/edit  →  200 OK
POST /book/2/delete  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /book/99/edit  →  404 NOT FOUND`
  },
  quiz: [
    {
      q: 'Which HTTP method should a "Delete" button use, and why?',
      answer: 2,
      options: [
        ['GET, because deleting is a kind of reading', 'No. GET is a safe method: it must never change data. Browsers, search engines, and link previews load GET addresses without anyone deciding to.'],
        ['DELETE, because the action is named delete', 'Browser forms cannot send a `DELETE` request: the `method` of a form is only `get` or `post`. APIs can use `DELETE`, but a form cannot.'],
        ['POST, because anything that changes data must not be a GET', 'Yes. A form with `method="post"` and a button keeps robots and prefetching from deleting anything. The route should list `methods=["POST"]`.'],
        ['Either one, because they do the same thing', 'They do not. A GET link can be triggered by prefetching, crawlers, and image tags on other websites. Those never send a POST.']
      ]
    },
    {
      q: 'In an edit route you load a note, set `note.title = "New"`, and redirect, but the old title is still shown on the next page. What is missing?',
      answer: 1,
      options: [
        ['`db.session.add(note)`', 'Not needed. The session already knows an object that was loaded from the database. It would not fix this on its own.'],
        ['`db.session.commit()`', 'Yes. The change only exists in the session until you commit. At the end of the request, uncommitted changes are thrown away, silently.'],
        ['`db.create_all()`', 'No. The tables already exist. That function only creates missing tables.'],
        ['A second redirect', 'The redirect is fine. The problem is that the change never reached the database.']
      ]
    },
    {
      q: 'A visitor submits the "new note" form correctly. What should the route return, and why?',
      answer: 0,
      options: [
        ['A redirect to another page (`return redirect(...)`), so the browser makes a GET and a refresh cannot save the note twice', 'Yes. This is the post/redirect/get pattern from lesson 4.7. The page the visitor ends on is the answer to a GET, so refreshing is harmless.'],
        ['The "New note" form again, with status 200, so they can add another', 'Showing the form again is right only when there are **errors**. After a successful save it would let a refresh send the same form twice.'],
        ['Nothing: the function can end without a `return`', 'A Flask view must return a response. Without a `return`, Flask raises an error.'],
        ['A 404 page, because the note did not exist before', 'A 404 means a page was not found. A successful save is not a 404.']
      ]
    },
    {
      q: 'How does the edit form open already filled in with the note\'s old title and text?',
      answer: 3,
      options: [
        ['Flask fills the form by itself, because it knows which note it belongs to', 'Flask does not guess. You pass the values to the template.'],
        ['The browser remembers what was typed last time', 'A browser may remember some form input, but you cannot count on it. The values must come from your database.'],
        ['The route runs a second `INSERT` with the old values', 'No. Editing never inserts a second row. It changes the row that already exists.'],
        ['The route starts the form variables from the saved note (`title = note.title`), and the template prints them with `value="{{ title }}"` and inside the textarea', 'Yes. The same variables hold the typed values after a failed POST, so the form always shows "what the variables say".']
      ]
    },
    {
      q: 'What is the difference between `db.session.get(Note, 5)` and `db.get_or_404(Note, 5)` when note 5 does not exist?',
      answer: 1,
      options: [
        ['There is none: both raise a `KeyError`', 'Neither raises a `KeyError`. `get` returns something quieter, and `get_or_404` stops the request on purpose.'],
        ['`get` returns `None`, and `get_or_404` stops the route and answers `404 NOT FOUND`', 'Yes. With `get` you must check for `None` yourself, or the next lines fail or print a blank page. `get_or_404` does that check for you, in one line.'],
        ['`get` answers `404`, and `get_or_404` returns `None`', 'It is the other way round.'],
        ['`get_or_404` creates note 5 if it does not exist', 'It never creates anything. It only looks, and gives up with a 404.']
      ]
    }
  ],
  recap: [
    '**CRUD** is Create, Read, Update, Delete: `INSERT`, `SELECT`, `UPDATE`, `DELETE` in SQL. In Flask-SQLAlchemy that is `add` + `commit`, `select` / `get_or_404`, changing attributes + `commit`, and `delete` + `commit`.',
    'Every route with an id starts with `note = db.get_or_404(Note, note_id)`. A missing row gives a clean `404` (and your 404 page), not `None` and a confusing failure.',
    'To **create**: show a form on GET. On POST, read the fields with `.get(..., "")`, check them, and on problems show the form again with the errors and the typed values. On success: add, **commit**, `flash`, **redirect**.',
    'To **update**: start the form variables from the saved row, so the form opens filled in (`value="{{ title }}"`, text between the `<textarea>` tags, `checked` for a ticked box). On a good POST, set the attributes, **commit**, flash, redirect. No `add` is needed for a loaded object.',
    'To **delete**: a route with `methods=["POST"]` and a form with one button, **never a link**. GET is a safe method, and robots, previews, and other sites load GET addresses. A GET to a delete address gives `405`, and pressing delete twice gives a `404`.',
    'After every successful change, redirect (post/redirect/get), so the visitor\'s page is a GET and a refresh repeats nothing. Without `commit()`, a change is silently thrown away at the end of the request.'
  ]
};
